"use client"

import { useState } from "react"
import { ProductGrid } from "@/components/pos/product-grid"
import { Cart } from "@/components/pos/cart"
import { CheckoutDialog } from "@/components/pos/checkout-dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useCartStore } from "@/lib/store/cart-store"
import { ShoppingCart, Building2, UserCog, LogOut, Key } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import type { Product, Category, Customer, Branch, Employee } from "@/lib/types"

interface PosClientProps {
  storeId: string
  products: Product[]
  categories?: Category[]
  customers?: Customer[]
  branches?: Branch[]
  employees?: Employee[]
}

export function PosClient({ 
  storeId, 
  products, 
  categories = [], 
  customers = [],
  branches = [],
  employees = [],
}: PosClientProps) {
  const supabase = createClient()
  const getTotalItems = useCartStore((s) => s.getTotalItems)
  const clearCart = useCartStore((s) => s.clearCart)
  const totalItems = getTotalItems()

  // Branch & Employee selection
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(
    branches.find(b => b.is_main) || branches[0] || null
  )
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [pinDialogOpen, setPinDialogOpen] = useState(false)
  const [pinCode, setPinCode] = useState("")
  const [pinLoading, setPinLoading] = useState(false)

  const handlePinLogin = async () => {
    if (!pinCode) {
      toast.error("กรุณากรอกรหัส PIN")
      return
    }

    setPinLoading(true)
    try {
      const { data, error } = await supabase.rpc("verify_employee_pin", {
        p_store_id: storeId,
        p_pin_code: pinCode,
      })

      if (error) throw error

      if (data && data.length > 0) {
        const emp = employees.find(e => e.id === data[0].id)
        if (emp) {
          setSelectedEmployee(emp)
          // ตั้งค่าสาขาตามพนักงาน (ถ้ามี)
          if (data[0].branch_id) {
            const branch = branches.find(b => b.id === data[0].branch_id)
            if (branch) setSelectedBranch(branch)
          }
          toast.success(`สวัสดี ${emp.name}`)
          setPinDialogOpen(false)
          setPinCode("")
        }
      } else {
        toast.error("รหัส PIN ไม่ถูกต้อง")
      }
    } catch (error) {
      console.error(error)
      toast.error("เกิดข้อผิดพลาด")
    } finally {
      setPinLoading(false)
    }
  }

  const handleLogout = () => {
    setSelectedEmployee(null)
    clearCart()
    toast.success("ออกจากระบบแล้ว")
  }

  return (
    <div className="space-y-4">
      {/* Branch & Employee Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-muted/50 rounded-xl">
        <div className="flex items-center gap-4">
          {/* Branch Selector */}
          {branches.length > 1 && (
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              <select
                value={selectedBranch?.id || ""}
                onChange={(e) => {
                  const branch = branches.find(b => b.id === e.target.value)
                  setSelectedBranch(branch || null)
                }}
                className="h-8 px-2 text-sm rounded-md border border-input bg-background"
              >
                {branches.map(branch => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name} {branch.is_main && "(หลัก)"}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Employee Info */}
          {selectedEmployee ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-sm">
                <UserCog className="w-4 h-4" />
                <span className="font-medium">{selectedEmployee.name}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-muted-foreground"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : employees.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPinDialogOpen(true)}
              className="gap-2"
            >
              <Key className="w-4 h-4" />
              เข้าสู่ระบบพนักงาน
            </Button>
          )}
        </div>

        <h1 className="text-lg md:text-xl font-bold tracking-tight">ขายสินค้า</h1>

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
              <CheckoutDialog 
                storeId={storeId} 
                customers={customers}
                branches={branches}
                currentBranchId={selectedBranch?.id}
                currentEmployeeId={selectedEmployee?.id}
              />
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
          <ProductGrid products={products} categories={categories} />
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
                <CheckoutDialog 
                  storeId={storeId} 
                  customers={customers}
                  branches={branches}
                  currentBranchId={selectedBranch?.id}
                  currentEmployeeId={selectedEmployee?.id}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* PIN Login Dialog */}
      <Dialog open={pinDialogOpen} onOpenChange={setPinDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="w-5 h-5" />
              เข้าสู่ระบบพนักงาน
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="password"
              placeholder="กรอกรหัส PIN"
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handlePinLogin()}
              maxLength={6}
              className="text-center text-2xl tracking-widest"
              autoFocus
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setPinDialogOpen(false)
                  setPinCode("")
                }}
              >
                ยกเลิก
              </Button>
              <Button
                className="flex-1"
                onClick={handlePinLogin}
                disabled={pinLoading}
              >
                {pinLoading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
