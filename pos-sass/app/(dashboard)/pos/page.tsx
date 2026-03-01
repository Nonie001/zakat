import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getStoreForUser, getSubscription } from "@/lib/supabase/queries"
import { PosClient } from "./pos-client"

export default async function PosPage() {
  const supabase = await createClient()
  const store = await getStoreForUser()

  // เช็ค subscription (cached — ไม่ query ซ้ำกับ layout)
  const subscription = await getSubscription()
  if (subscription) {
    const now = new Date()
    const isTrialValid =
      subscription.status === "trialing" &&
      new Date(subscription.trial_ends_at) > now
    const isActive = subscription.status === "active"

    if (!isTrialValid && !isActive) {
      redirect("/settings?subscription=expired")
    }
  }

  // โหลด products, categories, customers, branches, employees พร้อมกัน
  const [productsResult, categoriesResult, customersResult, branchesResult, employeesResult] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .eq("store_id", store!.id)
      .eq("is_active", true)
      .gt("stock", 0)
      .order("name", { ascending: true }),
    supabase
      .from("categories")
      .select("*")
      .eq("store_id", store!.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("customers")
      .select("*")
      .eq("store_id", store!.id)
      .order("name", { ascending: true }),
    supabase
      .from("branches")
      .select("*")
      .eq("store_id", store!.id)
      .eq("is_active", true)
      .order("is_main", { ascending: false }),
    supabase
      .from("employees")
      .select("*, branch:branches(*)")
      .eq("store_id", store!.id)
      .eq("is_active", true)
      .order("name", { ascending: true }),
  ])

  return (
    <PosClient 
      storeId={store!.id} 
      products={productsResult.data ?? []} 
      categories={categoriesResult.data ?? []}
      customers={customersResult.data ?? []}
      branches={branchesResult.data ?? []}
      employees={employeesResult.data ?? []}
    />
  )
}
