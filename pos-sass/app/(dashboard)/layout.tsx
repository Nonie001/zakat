import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { MobileNav } from "@/components/layout/mobile-nav"
import { differenceInDays } from "date-fns"
import { Toaster } from "@/components/ui/sonner"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // ดึงข้อมูลร้าน (cached — ไม่ query ซ้ำกับ page)
  const store = await getStoreForUser()

  if (!store) {
    redirect("/login")
  }

  // ดึง subscription
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("status, trial_ends_at, current_period_end")
    .eq("store_id", store.id)
    .single()

  const subscriptionStatus = subscription?.status || "expired"
  const trialDaysLeft =
    subscription?.status === "trialing" && subscription?.trial_ends_at
      ? Math.max(0, differenceInDays(new Date(subscription.trial_ends_at), new Date()))
      : undefined

  return (
    <div className="min-h-screen bg-background">
      <Sidebar storeName={store.name} storeLogo={store.logo_url} />

      <div className="md:pl-60 flex flex-col min-h-screen">
        <Header
          userEmail={user.email || ""}
          subscriptionStatus={subscriptionStatus}
          trialDaysLeft={trialDaysLeft}
          storeName={store.name}
          storeLogo={store.logo_url}
        />

        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
          {/* แจ้งเตือน subscription ใกล้หมด */}
          {subscriptionStatus === "trialing" &&
            trialDaysLeft !== undefined &&
            trialDaysLeft <= 7 && (
              <div className="mb-4 p-3 bg-primary/5 border border-primary/20 rounded-xl text-sm text-primary">
                ⚠️ แพ็กเกจทดลองใช้ของคุณจะหมดอายุในอีก {trialDaysLeft} วัน
                กรุณาสมัครแพ็กเกจเพื่อใช้งานต่อ
              </div>
            )}

          {subscriptionStatus === "expired" && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
              ⚠️ แพ็กเกจของคุณหมดอายุแล้ว กรุณาสมัครแพ็กเกจเพื่อใช้งานระบบขาย
            </div>
          )}

          {children}
        </main>
      </div>

      <MobileNav />
      <Toaster position="top-center" richColors />
    </div>
  )
}
