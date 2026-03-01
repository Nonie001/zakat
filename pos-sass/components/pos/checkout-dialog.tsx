"use client"

import { useState, useTransition, useRef } from "react"
import { useRouter } from "next/navigation"
import { useCartStore } from "@/lib/store/cart-store"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { 
  CheckCircle, Banknote, QrCode, ArrowRightLeft, CreditCard, 
  Percent, Minus, UserPlus, Printer, Search, X, Gift
} from "lucide-react"
import { PAYMENT_METHODS } from "@/lib/constants"
import type { Customer, PaymentMethod, DiscountType, Branch, Employee } from "@/lib/types"

interface CheckoutDialogProps {
  storeId: string
  customers?: Customer[]
  branches?: Branch[]
  currentBranchId?: string | null
  currentEmployeeId?: string | null
}

export function CheckoutDialog({ 
  storeId, 
  customers = [],
  branches = [],
  currentBranchId = null,
  currentEmployeeId = null,
}: CheckoutDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [, startTransition] = useTransition()
  const router = useRouter()
  const supabase = createClient()
  const receiptRef = useRef<HTMLDivElement>(null)

  // Cart state
  const items = useCartStore((s) => s.items)
  const getTotal = useCartStore((s) => s.getTotal)
  const getTotalItems = useCartStore((s) => s.getTotalItems)
  const clearCart = useCartStore((s) => s.clearCart)
  const subtotal = getTotal()

  // Checkout options
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash")
  const [discountAmount, setDiscountAmount] = useState("")
  const [discountType, setDiscountType] = useState<DiscountType>("fixed")
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [customerSearch, setCustomerSearch] = useState("")
  const [pointsToUse, setPointsToUse] = useState("")
  const [note, setNote] = useState("")
  const [showReceipt, setShowReceipt] = useState(false)

  // Calculate final total
  const discountValue = parseFloat(discountAmount) || 0
  const discount = discountType === "percent" 
    ? subtotal * (discountValue / 100) 
    : discountValue
  const pointsValue = parseInt(pointsToUse) || 0
  const finalTotal = Math.max(0, subtotal - discount - pointsValue)

  // Filter customers
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.phone?.includes(customerSearch)
  )

  const paymentIcons = {
    cash: Banknote,
    promptpay: QrCode,
    transfer: ArrowRightLeft,
    card: CreditCard,
  }

  const handleCheckout = async () => {
    if (items.length === 0) return
    setLoading(true)

    try {
      const payload = items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      }))

      const { error } = await supabase.rpc("create_sale", {
        p_store_id: storeId,
        p_items: payload,
        p_payment_method: paymentMethod,
        p_discount_amount: discountValue,
        p_discount_type: discountType,
        p_customer_id: selectedCustomer?.id ?? null,
        p_points_used: pointsValue,
        p_note: note || null,
        p_branch_id: currentBranchId,
        p_employee_id: currentEmployeeId,
      })

      if (error) throw error

      setShowReceipt(true)
      toast.success("บันทึกการขายสำเร็จ", {
        icon: <CheckCircle className="w-4 h-4" />,
      })
      startTransition(() => {
        router.refresh()
      })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "เกิดข้อผิดพลาด กรุณาลองใหม่"
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    if (receiptRef.current) {
      const printContent = receiptRef.current.innerHTML
      const printWindow = window.open("", "_blank", "width=300,height=600")
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>ใบเสร็จ</title>
              <style>
                body { font-family: 'Sarabun', sans-serif; font-size: 12px; padding: 10px; width: 280px; }
                .header { text-align: center; margin-bottom: 10px; }
                .line { border-top: 1px dashed #000; margin: 8px 0; }
                .row { display: flex; justify-content: space-between; margin: 4px 0; }
                .total { font-weight: bold; font-size: 14px; }
                .center { text-align: center; }
              </style>
            </head>
            <body>${printContent}</body>
          </html>
        `)
        printWindow.document.close()
        printWindow.print()
      }
    }
  }

  const closeAndReset = () => {
    setOpen(false)
    setShowReceipt(false)
    setDiscountAmount("")
    setDiscountType("fixed")
    setSelectedCustomer(null)
    setCustomerSearch("")
    setPointsToUse("")
    setNote("")
    if (showReceipt) clearCart()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) closeAndReset(); else setOpen(v) }}>
      <DialogTrigger asChild>
        <Button className="w-full h-12 text-base rounded-xl font-semibold" disabled={items.length === 0}>
          ยืนยันการขาย
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl max-w-md max-h-[90vh] overflow-y-auto">
        {!showReceipt ? (
          <>
            <DialogHeader>
              <DialogTitle>ยืนยันรายการขาย</DialogTitle>
              <DialogDescription>
                กรุณาตรวจสอบรายการและเลือกตัวเลือก
              </DialogDescription>
            </DialogHeader>

            {/* รายการสินค้า */}
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {items.map((item) => (
                <div
                  key={item.product_id}
                  className="flex justify-between text-sm py-1.5"
                >
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium">
                    ฿{(item.price * item.quantity).toLocaleString("th-TH", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              ))}
            </div>

            <Separator />

            {/* เลือกลูกค้า */}
            {customers.length > 0 && (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  ลูกค้า (ไม่บังคับ)
                </Label>
                {selectedCustomer ? (
                  <div className="flex items-center justify-between bg-muted p-2 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{selectedCustomer.name}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Gift className="w-3 h-3" />
                        {selectedCustomer.points} แต้ม
                      </p>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => { setSelectedCustomer(null); setPointsToUse("") }}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="ค้นหาชื่อ หรือ เบอร์โทร..."
                        className="pl-9"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                      />
                    </div>
                    {customerSearch && filteredCustomers.length > 0 && (
                      <div className="max-h-32 overflow-y-auto border rounded-lg">
                        {filteredCustomers.slice(0, 5).map((c) => (
                          <button
                            key={c.id}
                            className="w-full text-left px-3 py-2 hover:bg-muted text-sm"
                            onClick={() => { setSelectedCustomer(c); setCustomerSearch("") }}
                          >
                            <p className="font-medium">{c.name}</p>
                            <p className="text-xs text-muted-foreground">{c.phone} • {c.points} แต้ม</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ใช้แต้ม */}
            {selectedCustomer && selectedCustomer.points > 0 && (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Gift className="w-4 h-4" />
                  ใช้แต้ม (มี {selectedCustomer.points} แต้ม)
                </Label>
                <Input
                  type="number"
                  min="0"
                  max={Math.min(selectedCustomer.points, subtotal)}
                  placeholder="0"
                  value={pointsToUse}
                  onChange={(e) => setPointsToUse(e.target.value)}
                />
              </div>
            )}

            {/* ส่วนลด */}
            <div className="space-y-2">
              <Label>ส่วนลด</Label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                  />
                </div>
                <div className="flex border rounded-lg overflow-hidden">
                  <button
                    type="button"
                    className={`px-3 py-2 text-sm ${discountType === "fixed" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                    onClick={() => setDiscountType("fixed")}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    className={`px-3 py-2 text-sm ${discountType === "percent" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                    onClick={() => setDiscountType("percent")}
                  >
                    <Percent className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* วิธีชำระเงิน */}
            <div className="space-y-2">
              <Label>วิธีชำระเงิน</Label>
              <div className="grid grid-cols-4 gap-2">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = paymentIcons[method.value]
                  return (
                    <button
                      key={method.value}
                      type="button"
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${
                        paymentMethod === method.value 
                          ? "border-primary bg-primary/10 text-primary" 
                          : "hover:bg-muted"
                      }`}
                      onClick={() => setPaymentMethod(method.value)}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-[10px]">{method.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* หมายเหตุ */}
            <div className="space-y-2">
              <Label>หมายเหตุ (ไม่บังคับ)</Label>
              <Input
                placeholder="เช่น โต๊ะ 5, ส่งหลังร้าน..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <Separator />

            {/* สรุปยอด */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">ยอดรวม ({getTotalItems()} ชิ้น)</span>
                <span>฿{subtotal.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>ส่วนลด {discountType === "percent" ? `(${discountValue}%)` : ""}</span>
                  <span>-฿{discount.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              {pointsValue > 0 && (
                <div className="flex justify-between text-orange-600">
                  <span>ใช้แต้ม</span>
                  <span>-฿{pointsValue.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
                </div>
              )}
            </div>
            <div className="flex justify-between font-bold text-lg">
              <span>ยอดชำระ</span>
              <span className="text-primary">
                ฿{finalTotal.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
              </span>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={closeAndReset} className="rounded-xl">
                ยกเลิก
              </Button>
              <Button onClick={handleCheckout} disabled={loading} className="rounded-xl">
                {loading ? "กำลังบันทึก..." : "ยืนยัน"}
              </Button>
            </DialogFooter>
          </>
        ) : (
          /* ใบเสร็จ */
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                บันทึกการขายสำเร็จ
              </DialogTitle>
            </DialogHeader>

            <div ref={receiptRef} className="bg-muted/50 p-4 rounded-xl text-sm space-y-3">
              <div className="header">
                <p className="font-bold text-base">ใบเสร็จรับเงิน</p>
                <p className="text-xs text-muted-foreground">{new Date().toLocaleString("th-TH")}</p>
              </div>
              <div className="line border-t border-dashed border-border" />
              {items.map((item) => (
                <div key={item.product_id} className="row flex justify-between">
                  <span>{item.name} × {item.quantity}</span>
                  <span>฿{(item.price * item.quantity).toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
              <div className="line border-t border-dashed border-border" />
              <div className="row flex justify-between">
                <span>ยอดรวม</span>
                <span>฿{subtotal.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
              </div>
              {discount > 0 && (
                <div className="row flex justify-between text-green-600">
                  <span>ส่วนลด</span>
                  <span>-฿{discount.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              {pointsValue > 0 && (
                <div className="row flex justify-between text-orange-600">
                  <span>ใช้แต้ม</span>
                  <span>-฿{pointsValue.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div className="line border-t border-dashed border-border" />
              <div className="row flex justify-between total font-bold text-base">
                <span>ยอดชำระ</span>
                <span>฿{finalTotal.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="row flex justify-between text-muted-foreground">
                <span>ชำระโดย</span>
                <span>{PAYMENT_METHODS.find(m => m.value === paymentMethod)?.label}</span>
              </div>
              {selectedCustomer && (
                <div className="row flex justify-between text-muted-foreground">
                  <span>ลูกค้า</span>
                  <span>{selectedCustomer.name}</span>
                </div>
              )}
              <div className="line border-t border-dashed border-border" />
              <p className="center text-center text-xs text-muted-foreground">ขอบคุณที่ใช้บริการ</p>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" className="rounded-xl" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-2" />
                พิมพ์ใบเสร็จ
              </Button>
              <Button className="rounded-xl" onClick={closeAndReset}>
                เสร็จสิ้น
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
