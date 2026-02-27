"use client"

import { ProductGrid } from "@/components/pos/product-grid"
import { Cart } from "@/components/pos/cart"
import { CheckoutDialog } from "@/components/pos/checkout-dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useCartStore } from "@/lib/store/cart-store"
import { ShoppingCart } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { Product } from "@/lib/types"

interface PosClientProps {
  storeId: string
  products: Product[]
}

export function PosClient({ storeId, products }: PosClientProps) {
  const getTotalItems = useCartStore((s) => s.getTotalItems)
  const clearCart = useCartStore((s) => s.clearCart)
  const totalItems = getTotalItems()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold tracking-tight">ขายสินค้า</h1>

        {/* Mobile: Cart button */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="md:hidden relative rounded-xl">
              <ShoppingCart className="w-4 h-4 mr-2" />
              ตะกร้า
              {totalItems > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-[10px] rounded-full">
                  {totalItems}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-md flex flex-col">
            <SheetHeader>
              <SheetTitle>ตะกร้าสินค้า</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto mt-4">
              <Cart />
            </div>
            <div className="space-y-2 pt-4">
              <CheckoutDialog storeId={storeId} />
              {totalItems > 0 && (
                <Button
                  variant="outline"
                  className="w-full rounded-xl"
                  onClick={clearCart}
                >
                  ล้างตะกร้า
                </Button>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex flex-col md:flex-row gap-4 md:gap-6">
        {/* Product grid */}
        <div className="flex-1">
          <ProductGrid products={products} />
        </div>

        {/* Desktop: Cart sidebar */}
        <div className="hidden md:block w-80 shrink-0">
          <Card className="sticky top-20 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-primary" />
                  ตะกร้าสินค้า
                </span>
                {totalItems > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs text-muted-foreground"
                    onClick={clearCart}
                  >
                    ล้างตะกร้า
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Cart />
              <div className="mt-4">
                <CheckoutDialog storeId={storeId} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
