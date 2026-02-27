import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { startOfDay, endOfDay, startOfMonth, subDays, format } from "date-fns"
import { th } from "date-fns/locale"
import { ReportsClient } from "./reports-client"

export default async function ReportsPage() {
  const supabase = await createClient()
  const store = await getStoreForUser()

  const storeId = store!.id
  const today = new Date()
  const todayStart = startOfDay(today).toISOString()
  const todayEnd = endOfDay(today).toISOString()
  const monthStart = startOfMonth(today).toISOString()
  const sevenDaysAgo = startOfDay(subDays(today, 6)).toISOString()

  const [
    todaySalesResult,
    monthSalesResult,
    totalBillsResult,
    topProductsResult,
    recentSalesResult,
    last7DaysSalesResult,
  ] = await Promise.all([
    // ยอดขายวันนี้
    supabase
      .from("sales")
      .select("total_amount")
      .eq("store_id", storeId)
      .gte("created_at", todayStart)
      .lte("created_at", todayEnd),
    // ยอดขายเดือนนี้
    supabase
      .from("sales")
      .select("total_amount")
      .eq("store_id", storeId)
      .gte("created_at", monthStart),
    // จำนวนบิลทั้งหมด
    supabase
      .from("sales")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId),
    // สินค้าขายดี (filter by store through sales join)
    supabase
      .from("sale_items")
      .select("product_name, quantity, subtotal, sales!inner(store_id)")
      .eq("sales.store_id", storeId),
    // รายการขายล่าสุด 20 รายการ
    supabase
      .from("sales")
      .select("id, total_amount, items_count, created_at")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false })
      .limit(20),
    // ยอดขาย 7 วันล่าสุด (สำหรับกราฟ)
    supabase
      .from("sales")
      .select("total_amount, created_at")
      .eq("store_id", storeId)
      .gte("created_at", sevenDaysAgo)
      .lte("created_at", todayEnd)
      .order("created_at", { ascending: true }),
  ])

  const todaySales =
    todaySalesResult.data?.reduce(
      (sum, s) => sum + Number(s.total_amount),
      0
    ) ?? 0
  const todayOrders = todaySalesResult.data?.length ?? 0

  const monthSales =
    monthSalesResult.data?.reduce(
      (sum, s) => sum + Number(s.total_amount),
      0
    ) ?? 0
  const monthOrders = monthSalesResult.data?.length ?? 0

  const totalBills = totalBillsResult.count ?? 0

  // สินค้าขายดี — aggregate
  const topProductsMap = new Map<
    string,
    { product_name: string; total_quantity: number; total_revenue: number }
  >()
  for (const item of topProductsResult.data ?? []) {
    const existing = topProductsMap.get(item.product_name)
    if (existing) {
      existing.total_quantity += item.quantity
      existing.total_revenue += Number(item.subtotal)
    } else {
      topProductsMap.set(item.product_name, {
        product_name: item.product_name,
        total_quantity: item.quantity,
        total_revenue: Number(item.subtotal),
      })
    }
  }
  const topProducts = Array.from(topProductsMap.values())
    .sort((a, b) => b.total_quantity - a.total_quantity)
    .slice(0, 5)

  const recentSales = recentSalesResult.data ?? []

  // สร้างข้อมูลกราฟ 7 วัน
  const dailySalesMap = new Map<string, { sales: number; orders: number }>()
  for (let i = 6; i >= 0; i--) {
    const d = subDays(today, i)
    const key = format(d, "yyyy-MM-dd")
    dailySalesMap.set(key, { sales: 0, orders: 0 })
  }
  for (const sale of last7DaysSalesResult.data ?? []) {
    const key = format(new Date(sale.created_at), "yyyy-MM-dd")
    const existing = dailySalesMap.get(key)
    if (existing) {
      existing.sales += Number(sale.total_amount)
      existing.orders += 1
    }
  }
  const dailySalesChart = Array.from(dailySalesMap.entries()).map(
    ([date, data]) => ({
      date,
      label: format(new Date(date), "EEE", { locale: th }),
      sales: Math.round(data.sales * 100) / 100,
      orders: data.orders,
    })
  )

  return (
    <ReportsClient
      todaySales={todaySales}
      todayOrders={todayOrders}
      monthSales={monthSales}
      monthOrders={monthOrders}
      totalBills={totalBills}
      topProducts={topProducts}
      recentSales={recentSales}
      dailySalesChart={dailySalesChart}
    />
  )
}
