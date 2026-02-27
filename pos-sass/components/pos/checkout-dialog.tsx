"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useCartStore } from "@/lib/store/cart-store"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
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
import { CheckCircle } from "lucide-react"

interface CheckoutDialogProps {
  storeId: string
}

export function CheckoutDialog({ storeId }: CheckoutDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const items = useCartStore((s) => s.items)
  const getTotal = useCartStore((s) => s.getTotal)
  const getTotalItems = useCartStore((s) => s.getTotalItems)
  const clearCart = useCartStore((s) => s.clearCart)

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
      })

      if (error) throw error

      clearCart()
      setOpen(false)
      toast.success("บันทึกการขายสำเร็จ", {
        icon: <CheckCircle className="w-4 h-4" />,
      })
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "เกิดข้อผิดพลาด กรุณาลองใหม่"
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full h-12 text-base rounded-xl font-semibold" disabled={items.length === 0}>
          ยืนยันการขาย
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle>ยืนยันรายการขาย</DialogTitle>
          <DialogDescription>
            กรุณาตรวจสอบรายการก่อนยืนยัน
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 max-h-60 overflow-y-auto">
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

        <div className="flex justify-between font-bold text-lg">
          <span>ยอดรวม ({getTotalItems()} ชิ้น)</span>
          <span className="text-primary">
            ฿{getTotal().toLocaleString("th-TH", { minimumFractionDigits: 2 })}
          </span>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
            ยกเลิก
          </Button>
          <Button onClick={handleCheckout} disabled={loading} className="rounded-xl">
            {loading ? "กำลังบันทึก..." : "ยืนยัน"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
