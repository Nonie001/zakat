import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import crypto from "crypto"

// ใช้ service role key เพื่ออัปเดต subscription โดยไม่ต้อง auth
function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

// ตรวจสอบ Omise Webhook Signature
function verifyOmiseSignature(
  payload: string,
  signatureHeader: string | null
): boolean {
  const signingKey = process.env.OMISE_WEBHOOK_SIGNING_KEY
  if (!signingKey) {
    console.warn("OMISE_WEBHOOK_SIGNING_KEY is not set — skipping signature verification")
    return true // ถ้ายังไม่ได้ตั้ง key ให้ผ่านไปก่อน (dev mode)
  }

  if (!signatureHeader) return false

  const expectedSignature = crypto
    .createHmac("sha256", signingKey)
    .update(payload)
    .digest("hex")

  // Timing-safe comparison เพื่อป้องกัน timing attack
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signatureHeader),
      Buffer.from(expectedSignature)
    )
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text()

    // Verify webhook signature
    const signature = request.headers.get("x-omise-signature") ||
      request.headers.get("x-webhook-signature")

    if (!verifyOmiseSignature(rawBody, signature)) {
      console.error("Omise webhook: Invalid signature")
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
    }

    const event = JSON.parse(rawBody)

    if (!event || !event.key) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()

    switch (event.key) {
      // จ่ายเงินสำเร็จ
      case "charge.complete": {
        const charge = event.data
        if (charge.status === "successful" && charge.metadata?.store_id) {
          await supabase
            .from("subscriptions")
            .update({
              status: "active",
              current_period_end: new Date(
                Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 วัน
              ).toISOString(),
            })
            .eq("store_id", charge.metadata.store_id)
        }
        break
      }

      // Subscription หมดอายุ / charge ล้มเหลว
      case "charge.failed":
      case "subscription.expiring": {
        const data = event.data
        if (data.metadata?.store_id) {
          await supabase
            .from("subscriptions")
            .update({ status: "expired" })
            .eq("store_id", data.metadata.store_id)
        }
        break
      }

      // Subscription ถูกยกเลิก
      case "subscription.destroyed": {
        const data = event.data
        if (data.metadata?.store_id) {
          await supabase
            .from("subscriptions")
            .update({ status: "cancelled" })
            .eq("store_id", data.metadata.store_id)
        }
        break
      }

      default:
        // ignore other events
        break
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Omise webhook error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
