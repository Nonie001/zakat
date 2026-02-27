import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

// ใช้ service role key เพื่ออัปเดต subscription โดยไม่ต้อง auth
function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // Omise webhook event
    const event = body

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
