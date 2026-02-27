import { createServerClient } from "@supabase/ssr"
import { type NextRequest, NextResponse } from "next/server"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // ถ้าไม่ได้ login และไม่ได้อยู่หน้า login/callback → redirect ไป login
  const isAuthPage =
    request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/auth")

  if (!user && !isAuthPage && request.nextUrl.pathname !== "/") {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  // ถ้า login แล้วแต่อยู่หน้า login → redirect ไป dashboard
  if (user && isAuthPage) {
    const url = request.nextUrl.clone()
    url.pathname = "/dashboard"
    return NextResponse.redirect(url)
  }

  // เช็ค subscription สำหรับหน้าที่ต้อง active subscription
  const protectedPaths = ["/pos"]
  const isProtectedPath = protectedPaths.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  )

  if (user && isProtectedPath) {
    // ดึง store ของ user
    const { data: store } = await supabase
      .from("stores")
      .select("id")
      .eq("owner_id", user.id)
      .single()

    if (store) {
      const { data: subscription } = await supabase
        .from("subscriptions")
        .select("status, trial_ends_at, current_period_end")
        .eq("store_id", store.id)
        .single()

      if (subscription) {
        const now = new Date()
        const isTrialValid =
          subscription.status === "trialing" &&
          new Date(subscription.trial_ends_at) > now
        const isActive = subscription.status === "active"

        if (!isTrialValid && !isActive) {
          const url = request.nextUrl.clone()
          url.pathname = "/settings"
          url.searchParams.set("subscription", "expired")
          return NextResponse.redirect(url)
        }
      }
    }
  }

  return supabaseResponse
}
