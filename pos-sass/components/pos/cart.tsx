"use client"

import { useCartStore } from "@/lib/store/cart-store"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Minus, Plus, Trash2 } from "lucide-react"

export function Cart() {
  const items = useCartStore((s) => s.items)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem = useCartStore((s) => s.removeItem)
  const getTotal = useCartStore((s) => s.getTotal)
  const getTotalItems = useCartStore((s) => s.getTotalItems)

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-8">
        <p className="text-sm">ตะกร้าว่าง</p>
        <p className="text-xs mt-1">กดเลือกสินค้าเพื่อเพิ่ม</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-2">
        {items.map((item) => (
          <div key={item.product_id} className="flex items-start sm:items-center gap-2 py-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{item.name}</p>
              <p className="text-xs text-muted-foreground">
                ฿{item.price.toLocaleString("th-TH", { minimumFractionDigits: 2 })} × {item.quantity}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
              >
                <Minus className="w-3 h-3" />
              </Button>
              <span className="w-8 text-center text-sm font-medium">
                {item.quantity}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                disabled={item.quantity >= item.stock}
              >
                <Plus className="w-3 h-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => removeItem(item.product_id)}
              >
                <Trash2 className="w-3 h-3 text-destructive" />
              </Button>
            </div>

            <p className="text-sm font-semibold w-16 sm:w-20 text-right shrink-0">
              ฿{(item.price * item.quantity).toLocaleString("th-TH", {
                minimumFractionDigits: 2,
              })}
            </p>
          </div>
        ))}
      </div>

      <Separator className="my-3" />

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">
            จำนวน {getTotalItems()} ชิ้น
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="font-medium">ยอดรวม</span>
          <span className="text-lg md:text-xl font-bold">
            ฿{getTotal().toLocaleString("th-TH", { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>
    </div>
  )
}
