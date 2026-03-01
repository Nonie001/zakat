"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import {
  ClipboardList,
  Eye,
  XCircle,
  CheckCircle,
  Ban,
  AlertTriangle,
  Receipt,
  Package,
  Clock,
  RotateCcw,
} from "lucide-react"

interface SaleItem {
  id: string
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  unit_cost: number
  subtotal: number
}

interface Sale {
  id: string
  total_amount: number
  items_count: number
  status: string
  created_at: string
  cancelled_at: string | null
  sale_items: SaleItem[]
}

interface TransactionsClientProps {
  sales: Sale[]
  storeId: string
}

export function TransactionsClient({ sales, storeId }: TransactionsClientProps) {
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [refundOpen, setRefundOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [refunding, setRefunding] = useState(false)
  const [, startTransition] = useTransition()
  const router = useRouter()
  const supabase = createClient()

  const handleViewDetail = (sale: Sale) => {
    setSelectedSale(sale)
    setDetailOpen(true)
  }

  const handleCancelClick = (sale: Sale) => {
    setSelectedSale(sale)
    setCancelOpen(true)
  }

  const handleConfirmCancel = async () => {
    if (!selectedSale) return
    setCancelling(true)

    try {
      const { error } = await supabase.rpc("cancel_sale", {
        p_sale_id: selectedSale.id,
        p_store_id: storeId,
      })

      if (error) throw error

      toast.success("ยกเลิกรายการขายสำเร็จ", {
        description: "สต๊อกสินค้าถูกคืนเรียบร้อยแล้ว",
        icon: <CheckCircle className="w-4 h-4" />,
      })

      setCancelOpen(false)
      setDetailOpen(false)
      startTransition(() => {
        router.refresh()
      })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "เกิดข้อผิดพลาด กรุณาลองใหม่"
      toast.error(message)
    } finally {
      setCancelling(false)
    }
  }

  const handleRefundClick = (sale: Sale) => {
    setSelectedSale(sale)
    setRefundOpen(true)
  }

  const handleConfirmRefund = async () => {
    if (!selectedSale) return
    setRefunding(true)

    try {
      const { error } = await supabase.rpc("refund_sale", {
        p_sale_id: selectedSale.id,
      })

      if (error) throw error

      toast.success("คืนเงินสำเร็จ", {
        description: "สต๊อกสินค้าถูกคืนเรียบร้อยแล้ว",
        icon: <CheckCircle className="w-4 h-4" />,
      })

      setRefundOpen(false)
      setDetailOpen(false)
      startTransition(() => {
        router.refresh()
      })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "เกิดข้อผิดพลาด กรุณาลองใหม่"
      toast.error(message)
    } finally {
      setRefunding(false)
    }
  }

  const completedCount = sales.filter((s) => s.status === "completed").length
  const cancelledCount = sales.filter((s) => s.status === "cancelled" || s.status === "refunded").length
  const totalRevenue = sales
    .filter((s) => s.status === "completed")
    .reduce((sum, s) => sum + Number(s.total_amount), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold tracking-tight">
          รายการล่าสุด
        </h1>
        <Badge variant="outline" className="text-xs">
          {sales.length} รายการ
        </Badge>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
              สำเร็จ
            </CardTitle>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <CheckCircle className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg md:text-2xl font-bold">{completedCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              ฿{totalRevenue.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
              ยกเลิก
            </CardTitle>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-red-100 flex items-center justify-center">
              <XCircle className="w-3.5 h-3.5 md:w-4 md:h-4 text-red-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg md:text-2xl font-bold">{cancelledCount}</div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
              ทั้งหมด
            </CardTitle>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <Receipt className="w-3.5 h-3.5 md:w-4 md:h-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg md:text-2xl font-bold">{sales.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base md:text-lg flex items-center gap-2">
            <ClipboardList className="w-5 h-5" />
            รายการขายล่าสุด 50 รายการ
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sales.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">ยังไม่มีรายการขาย</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-40">วันที่ / เวลา</TableHead>
                    <TableHead className="text-right">จำนวนสินค้า</TableHead>
                    <TableHead className="text-right">ยอดรวม</TableHead>
                    <TableHead className="text-center">สถานะ</TableHead>
                    <TableHead className="text-center w-30">จัดการ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.map((sale) => (
                    <TableRow
                      key={sale.id}
                      className={sale.status === "cancelled" ? "opacity-60" : ""}
                    >
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          {new Date(sale.created_at).toLocaleString("th-TH", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {sale.items_count} ชิ้น
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        <span className={sale.status === "cancelled" ? "line-through text-muted-foreground" : ""}>
                          ฿{Number(sale.total_amount).toLocaleString("th-TH", {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        {sale.status === "completed" ? (
                          <Badge variant="default" className="bg-emerald-600 hover:bg-emerald-600 text-xs">
                            สำเร็จ
                          </Badge>
                        ) : sale.status === "refunded" ? (
                          <Badge variant="secondary" className="text-xs">
                            คืนเงิน
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="text-xs">
                            ยกเลิก
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => handleViewDetail(sale)}
                          >
                            <Eye className="w-4 h-4" />
                            <span className="sr-only">ดูรายละเอียด</span>
                          </Button>
                          {sale.status === "completed" && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-orange-600 hover:text-orange-600 hover:bg-orange-100"
                                onClick={() => handleRefundClick(sale)}
                                title="คืนเงิน"
                              >
                                <RotateCcw className="w-4 h-4" />
                                <span className="sr-only">คืนเงิน</span>
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={() => handleCancelClick(sale)}
                              >
                                <Ban className="w-4 h-4" />
                                <span className="sr-only">ยกเลิก</span>
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              รายละเอียดรายการขาย
            </DialogTitle>
            <DialogDescription>
              {selectedSale &&
                new Date(selectedSale.created_at).toLocaleString("th-TH", {
                  dateStyle: "long",
                  timeStyle: "medium",
                })}
            </DialogDescription>
          </DialogHeader>

          {selectedSale && (
            <div className="space-y-4">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">สถานะ</span>
                {selectedSale.status === "completed" ? (
                  <Badge variant="default" className="bg-emerald-600 hover:bg-emerald-600">
                    สำเร็จ
                  </Badge>
                ) : selectedSale.status === "refunded" ? (
                  <Badge variant="secondary">คืนเงินแล้ว</Badge>
                ) : (
                  <Badge variant="destructive">ยกเลิกแล้ว</Badge>
                )}
              </div>

              {selectedSale.cancelled_at && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">ยกเลิกเมื่อ</span>
                  <span className="text-sm">
                    {new Date(selectedSale.cancelled_at).toLocaleString("th-TH", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              )}

              <Separator />

              {/* Items */}
              <div>
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  รายการสินค้า ({selectedSale.sale_items.length} รายการ)
                </h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedSale.sale_items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50"
                    >
                      <div>
                        <p className="text-sm font-medium">{item.product_name}</p>
                        <p className="text-xs text-muted-foreground">
                          ฿{Number(item.unit_price).toLocaleString("th-TH", {
                            minimumFractionDigits: 2,
                          })}{" "}
                          × {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-semibold">
                        ฿{Number(item.subtotal).toLocaleString("th-TH", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Cost & Profit */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">ต้นทุนรวม</span>
                  <span>
                    ฿{selectedSale.sale_items
                      .reduce(
                        (sum, item) => sum + Number(item.unit_cost) * item.quantity,
                        0
                      )
                      .toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">กำไร</span>
                  <span className="text-emerald-600 font-medium">
                    ฿{(
                      Number(selectedSale.total_amount) -
                      selectedSale.sale_items.reduce(
                        (sum, item) => sum + Number(item.unit_cost) * item.quantity,
                        0
                      )
                    ).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-bold">
                  <span>ยอดรวม</span>
                  <span
                    className={
                      selectedSale.status === "cancelled"
                        ? "line-through text-muted-foreground"
                        : ""
                    }
                  >
                    ฿{Number(selectedSale.total_amount).toLocaleString("th-TH", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            {selectedSale?.status === "completed" && (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDetailOpen(false)
                    setTimeout(() => handleRefundClick(selectedSale), 150)
                  }}
                  className="gap-2 text-orange-600 border-orange-600 hover:bg-orange-50"
                >
                  <RotateCcw className="w-4 h-4" />
                  คืนเงิน
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setDetailOpen(false)
                    setTimeout(() => handleCancelClick(selectedSale), 150)
                  }}
                  className="gap-2"
                >
                  <Ban className="w-4 h-4" />
                  ยกเลิก
                </Button>
              </>
            )}
            <Button variant="outline" onClick={() => setDetailOpen(false)}>
              ปิด
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              ยืนยันยกเลิกรายการ
            </DialogTitle>
            <DialogDescription>
              เมื่อยกเลิกแล้ว สต๊อกสินค้าจะถูกคืนกลับอัตโนมัติ การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </DialogDescription>
          </DialogHeader>

          {selectedSale && (
            <div className="rounded-lg bg-muted/50 p-3 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">วันที่ขาย</span>
                <span>
                  {new Date(selectedSale.created_at).toLocaleString("th-TH", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">จำนวนสินค้า</span>
                <span>{selectedSale.items_count} ชิ้น</span>
              </div>
              <div className="flex justify-between text-sm font-medium">
                <span className="text-muted-foreground">ยอดรวม</span>
                <span>
                  ฿{Number(selectedSale.total_amount).toLocaleString("th-TH", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setCancelOpen(false)}
              disabled={cancelling}
            >
              ยกเลิก
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmCancel}
              disabled={cancelling}
              className="gap-2"
            >
              {cancelling ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  กำลังยกเลิก...
                </>
              ) : (
                <>
                  <Ban className="w-4 h-4" />
                  ยืนยันยกเลิก
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Refund Confirmation Dialog */}
      <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-orange-600">
              <RotateCcw className="w-5 h-5" />
              ยืนยันคืนเงิน
            </DialogTitle>
            <DialogDescription>
              ระบบจะคืนสต๊อกสินค้าและบันทึกสถานะเป็น "คืนเงิน" การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </DialogDescription>
          </DialogHeader>

          {selectedSale && (
            <div className="rounded-lg bg-muted/50 p-3 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">วันที่ขาย</span>
                <span>
                  {new Date(selectedSale.created_at).toLocaleString("th-TH", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">จำนวนสินค้า</span>
                <span>{selectedSale.items_count} ชิ้น</span>
              </div>
              <div className="flex justify-between text-sm font-medium">
                <span className="text-muted-foreground">ยอดคืนเงิน</span>
                <span className="text-orange-600">
                  ฿{Number(selectedSale.total_amount).toLocaleString("th-TH", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setRefundOpen(false)}
              disabled={refunding}
            >
              ยกเลิก
            </Button>
            <Button
              onClick={handleConfirmRefund}
              disabled={refunding}
              className="gap-2 bg-orange-600 hover:bg-orange-700"
            >
              {refunding ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  กำลังดำเนินการ...
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4" />
                  ยืนยันคืนเงิน
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
