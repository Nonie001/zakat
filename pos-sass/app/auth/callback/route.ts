import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Whitelist ของ path ที่อนุญาตให้ redirect ไปได้
const ALLOWED_REDIRECT_PATHS = [
  "/pos",
  "/products",
  "/reports",
  "/settings",
  "/reset-password",
]

function isAllowedRedirect(path: string): boolean {
  // ต้องเริ่มต้นด้วย / (relative path เท่านั้น) และอยู่ใน whitelist
  if (!path.startsWith("/")) return false
  // ป้องกัน protocol-relative URL เช่น //evil.com
  if (path.startsWith("//")) return false
  return ALLOWED_REDIRECT_PATHS.some((allowed) => path.startsWith(allowed))
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const nextParam = searchParams.get("next") ?? "/reports"

  // Validate redirect path เพื่อป้องกัน open redirect attack
  const next = isAllowedRedirect(nextParam) ? nextParam : "/reports"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // redirect to login if something goes wrong
  return NextResponse.redirect(`${origin}/login`)
}
