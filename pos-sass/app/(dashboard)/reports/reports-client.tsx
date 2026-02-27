"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Pie,
  PieChart,
  Cell,
} from "recharts"
import { TrendingUp, Receipt, Crown, CalendarDays } from "lucide-react"

interface ReportsClientProps {
  todaySales: number
  todayOrders: number
  monthSales: number
  monthOrders: number
  totalBills: number
  topProducts: {
    product_name: string
    total_quantity: number
    total_revenue: number
  }[]
  recentSales: {
    id: string
    total_amount: number
    items_count: number
    created_at: string
  }[]
  dailySalesChart: {
    date: string
    label: string
    sales: number
    orders: number
  }[]
}

const barChartConfig = {
  sales: {
    label: "ยอดขาย (฿)",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

const PIE_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export function ReportsClient({
  todaySales,
  todayOrders,
  monthSales,
  monthOrders,
  totalBills,
  topProducts,
  recentSales,
  dailySalesChart,
}: ReportsClientProps) {
  const pieChartConfig: ChartConfig = useMemo(
    () =>
      Object.fromEntries(
        topProducts.map((p, i) => [
          p.product_name,
          { label: p.product_name, color: PIE_COLORS[i % PIE_COLORS.length] },
        ])
      ),
    [topProducts]
  )

  const pieData = useMemo(
    () =>
      topProducts.map((p, i) => ({
        name: p.product_name,
        value: p.total_quantity,
        fill: PIE_COLORS[i % PIE_COLORS.length],
      })),
    [topProducts]
  )

  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold tracking-tight">รายงาน</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card className="shadow-sm">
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

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
              ยอดเดือนนี้
            </CardTitle>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <CalendarDays className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg md:text-2xl font-bold">
              ฿{monthSales.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {monthOrders} บิล
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
              บิลทั้งหมด
            </CardTitle>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <Receipt className="w-3.5 h-3.5 md:w-4 md:h-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg md:text-2xl font-bold">{totalBills}</div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
              สินค้าขายดีอันดับ 1
            </CardTitle>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-purple-100 flex items-center justify-center">
              <Crown className="w-3.5 h-3.5 md:w-4 md:h-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold truncate">
              {topProducts[0]?.product_name ?? "-"}
            </div>
            {topProducts[0] && (
              <p className="text-xs text-muted-foreground mt-1">
                ขายแล้ว {topProducts[0].total_quantity} ชิ้น
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-4 md:gap-6">
        {/* Bar Chart — ยอดขาย 7 วัน */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base md:text-lg">ยอดขาย 7 วันล่าสุด</CardTitle>
            <CardDescription>ยอดขายรายวัน (บาท)</CardDescription>
          </CardHeader>
          <CardContent>
            {dailySalesChart.every((d) => d.sales === 0) ? (
              <p className="text-muted-foreground text-sm text-center py-12">
                ยังไม่มีข้อมูลยอดขาย
              </p>
            ) : (
              <ChartContainer config={barChartConfig} className="h-65 w-full">
                <BarChart data={dailySalesChart} accessibilityLayer>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(v) =>
                      v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`
                    }
                    width={45}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) =>
                          `฿${Number(value).toLocaleString("th-TH", { minimumFractionDigits: 2 })}`
                        }
                      />
                    }
                  />
                  <Bar
                    dataKey="sales"
                    fill="var(--chart-1)"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Pie Chart — สินค้าขายดี */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base md:text-lg">สัดส่วนสินค้าขายดี</CardTitle>
            <CardDescription>Top 5 ตามจำนวนที่ขายได้</CardDescription>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-12">
                ยังไม่มีข้อมูล
              </p>
            ) : (
              <div className="flex flex-col items-center">
                <ChartContainer config={pieChartConfig} className="h-55 w-full">
                  <PieChart accessibilityLayer>
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value, name) =>
                            `${name}: ${value} ชิ้น`
                          }
                        />
                      }
                    />
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      strokeWidth={2}
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                {/* Legend */}
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-2">
                  {topProducts.map((p, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                      />
                      <span className="text-muted-foreground truncate max-w-25">
                        {p.product_name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tables Row */}
      <div className="grid md:grid-cols-2 gap-4 md:gap-6">
        {/* สินค้าขายดี */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base md:text-lg">สินค้าขายดี Top 5</CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                ยังไม่มีข้อมูล
              </p>
            ) : (
              <div className="overflow-x-auto -mx-6 px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>สินค้า</TableHead>
                    <TableHead className="text-right">จำนวน</TableHead>
                    <TableHead className="text-right">รายได้</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts.map((product, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">
                        {product.product_name}
                      </TableCell>
                      <TableCell className="text-right">
                        {product.total_quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        ฿{product.total_revenue.toLocaleString("th-TH", {
                          minimumFractionDigits: 2,
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* รายการขายล่าสุด */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base md:text-lg">รายการขายล่าสุด</CardTitle>
          </CardHeader>
          <CardContent>
            {recentSales.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                ยังไม่มีข้อมูล
              </p>
            ) : (
              <div className="overflow-x-auto -mx-6 px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>วันที่</TableHead>
                    <TableHead className="text-right">รายการ</TableHead>
                    <TableHead className="text-right">ยอดรวม</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentSales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell className="text-sm">
                        {new Date(sale.created_at).toLocaleString("th-TH", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        {sale.items_count}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        ฿{Number(sale.total_amount).toLocaleString("th-TH", {
                          minimumFractionDigits: 2,
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
