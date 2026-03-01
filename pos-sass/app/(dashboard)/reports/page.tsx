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

  // รวม query ที่ซ้ำซ้อน — ลดจาก 9 เหลือ 6 roundtrips
  const [
    todaySalesResult,
    monthSalesResult,
    totalBillsResult,
    monthSaleItemsResult,
    recentSalesResult,
    last7DaysSalesResult,
    lowStockResult,
  ] = await Promise.all([
    // ยอดขายวันนี้ (เฉพาะ completed)
    supabase
      .from("sales")
      .select("total_amount")
      .eq("store_id", storeId)
      .eq("status", "completed")
      .gte("created_at", todayStart)
      .lte("created_at", todayEnd),
    // ยอดขายเดือนนี้ (เฉพาะ completed)
    supabase
      .from("sales")
      .select("total_amount")
      .eq("store_id", storeId)
      .eq("status", "completed")
      .gte("created_at", monthStart),
    // จำนวนบิลทั้งหมด (เฉพาะ completed)
    supabase
      .from("sales")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId)
      .eq("status", "completed"),
    // sale_items เดือนนี้ — ใช้คำนวณ topProducts + ต้นทุน + กำไร รวมใน query เดียว (เฉพาะ completed)
    supabase
      .from("sale_items")
      .select("product_name, quantity, unit_price, unit_cost, subtotal, sales!inner(store_id, created_at, status)")
      .eq("sales.store_id", storeId)
      .eq("sales.status", "completed")
      .gte("sales.created_at", monthStart),
    // รายการขายล่าสุด 10 รายการ (เฉพาะ completed)
    supabase
      .from("sales")
      .select("id, total_amount, items_count, created_at")
      .eq("store_id", storeId)
      .eq("status", "completed")
      .order("created_at", { ascending: false })
      .limit(10),
    // ยอดขาย 7 วันล่าสุด (สำหรับกราฟ) (เฉพาะ completed)
    supabase
      .from("sales")
      .select("total_amount, created_at")
      .eq("store_id", storeId)
      .eq("status", "completed")
      .gte("created_at", sevenDaysAgo)
      .lte("created_at", todayEnd)
      .order("created_at", { ascending: true }),
    // สินค้าสต๊อกต่ำ
    supabase
      .from("products")
      .select("id, name, stock, low_stock_threshold")
      .eq("store_id", storeId)
      .eq("is_active", true)
      .filter("stock", "lte", "low_stock_threshold")
      .order("stock", { ascending: true })
      .limit(10),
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

  // คำนวณต้นทุนและกำไรจาก query เดียว (monthSaleItems)
  const allItems = monthSaleItemsResult.data ?? []

  // แยก items วันนี้จาก allItems
  const todayItems = allItems.filter((item) => {
    const saleData = item.sales as unknown as { created_at: string }
    const itemDate = new Date(saleData.created_at)
    return itemDate >= new Date(todayStart) && itemDate <= new Date(todayEnd)
  })

  const todayCost = todayItems.reduce(
    (sum, item) => sum + Number(item.unit_cost) * item.quantity, 0
  )
  const todayProfit = todaySales - todayCost

  const monthCost = allItems.reduce(
    (sum, item) => sum + Number(item.unit_cost) * item.quantity, 0
  )
  const monthProfit = monthSales - monthCost

  // สินค้าขายดี — aggregate จาก allItems (เดือนนี้)
  const topProductsMap = new Map<
    string,
    { product_name: string; total_quantity: number; total_revenue: number; total_cost: number }
  >()
  for (const item of allItems) {
    const itemCost = Number(item.unit_cost) * item.quantity
    const existing = topProductsMap.get(item.product_name)
    if (existing) {
      existing.total_quantity += item.quantity
      existing.total_revenue += Number(item.subtotal)
      existing.total_cost += itemCost
    } else {
      topProductsMap.set(item.product_name, {
        product_name: item.product_name,
        total_quantity: item.quantity,
        total_revenue: Number(item.subtotal),
        total_cost: itemCost,
      })
    }
  }
  const topProducts = Array.from(topProductsMap.values())
    .sort((a, b) => b.total_quantity - a.total_quantity)
    .slice(0, 5)

  const recentSales = recentSalesResult.data ?? []

  // สร้างข้อมูลกราฟ 7 วัน
  const dailySalesMap = new Map<string, { sales: number; orders: number; cost: number }>()
  for (let i = 6; i >= 0; i--) {
    const d = subDays(today, i)
    const key = format(d, "yyyy-MM-dd")
    dailySalesMap.set(key, { sales: 0, orders: 0, cost: 0 })
  }
  for (const sale of last7DaysSalesResult.data ?? []) {
    const key = format(new Date(sale.created_at), "yyyy-MM-dd")
    const existing = dailySalesMap.get(key)
    if (existing) {
      existing.sales += Number(sale.total_amount)
      existing.orders += 1
    }
  }
  // เพิ่มต้นทุนรายวัน (จาก allItems ที่มีอยู่แล้ว — ไม่ต้อง query เพิ่ม)
  for (const item of allItems) {
    const saleData = item.sales as unknown as { created_at: string }
    const key = format(new Date(saleData.created_at), "yyyy-MM-dd")
    const existing = dailySalesMap.get(key)
    if (existing) {
      existing.cost += Number(item.unit_cost) * item.quantity
    }
  }
  const dailySalesChart = Array.from(dailySalesMap.entries()).map(
    ([date, data]) => ({
      date,
      label: format(new Date(date), "EEE", { locale: th }),
      sales: Math.round(data.sales * 100) / 100,
      profit: Math.round((data.sales - data.cost) * 100) / 100,
      orders: data.orders,
    })
  )

  const lowStockProducts = lowStockResult.data ?? []

  return (
    <ReportsClient
      todaySales={todaySales}
      todayOrders={todayOrders}
      todayProfit={todayProfit}
      monthSales={monthSales}
      monthOrders={monthOrders}
      monthProfit={monthProfit}
      totalBills={totalBills}
      topProducts={topProducts}
      recentSales={recentSales}
      dailySalesChart={dailySalesChart}
      lowStockProducts={lowStockProducts}
    />
  )
}
