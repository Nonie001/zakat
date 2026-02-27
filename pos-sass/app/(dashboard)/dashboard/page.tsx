import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, TrendingUp, AlertTriangle } from "lucide-react"
import { LOW_STOCK_THRESHOLD } from "@/lib/constants"
import { startOfDay, startOfMonth, endOfDay } from "date-fns"

export default async function DashboardPage() {
  const supabase = await createClient()
  const store = await getStoreForUser()

  const storeId = store!.id
  const today = new Date()
  const todayStart = startOfDay(today).toISOString()
  const todayEnd = endOfDay(today).toISOString()
  const monthStart = startOfMonth(today).toISOString()

  // ดึงข้อมูลสถิติ (parallel)
  const [
    todaySalesResult,
    monthSalesResult,
    totalProductsResult,
    lowStockResult,
    recentSalesResult,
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
    // จำนวนสินค้าทั้งหมด
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId)
      .eq("is_active", true),
    // สินค้าใกล้หมด
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId)
      .eq("is_active", true)
      .lte("stock", LOW_STOCK_THRESHOLD),
    // รายการขายล่าสุด
    supabase
      .from("sales")
      .select("id, total_amount, items_count, created_at")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  const todaySales = todaySalesResult.data?.reduce(
    (sum, s) => sum + Number(s.total_amount),
    0
  ) ?? 0
  const todayOrders = todaySalesResult.data?.length ?? 0

  const monthSales = monthSalesResult.data?.reduce(
    (sum, s) => sum + Number(s.total_amount),
    0
  ) ?? 0

  const totalProducts = totalProductsResult.count ?? 0
  const lowStockCount = lowStockResult.count ?? 0
  const recentSales = recentSalesResult.data ?? []

  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold tracking-tight">แดชบอร์ด</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card className="border-0 shadow-sm bg-linear-to-br from-primary/5 to-primary/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
              ยอดขายวันนี้
            </CardTitle>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg md:text-2xl font-bold">
              ฿{todaySales.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {todayOrders} บิล
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-linear-to-br from-emerald-50 to-emerald-100/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
              ยอดเดือนนี้
            </CardTitle>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <ShoppingCart className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg md:text-2xl font-bold">
              ฿{monthSales.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-linear-to-br from-blue-50 to-blue-100/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
              สินค้าทั้งหมด
            </CardTitle>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <Package className="w-3.5 h-3.5 md:w-4 md:h-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg md:text-2xl font-bold">{totalProducts}</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-linear-to-br from-red-50 to-red-100/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
              สินค้าใกล้หมด
            </CardTitle>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-3.5 h-3.5 md:w-4 md:h-4 text-red-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg md:text-2xl font-bold text-destructive">
              {lowStockCount}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sales */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base md:text-lg">รายการขายล่าสุด</CardTitle>
        </CardHeader>
        <CardContent>
          {recentSales.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              ยังไม่มีรายการขาย
            </p>
          ) : (
            <div className="space-y-3">
              {recentSales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {sale.items_count} รายการ
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(sale.created_at).toLocaleString("th-TH", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <span className="font-semibold">
                    ฿{Number(sale.total_amount).toLocaleString("th-TH", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
