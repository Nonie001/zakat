"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"
import { Plus, Search, Users, Gift, Wallet, Edit, Trash2 } from "lucide-react"
import type { Customer } from "@/lib/types"

interface CustomersClientProps {
  storeId: string
  customers: Customer[]
}

export function CustomersClient({ storeId, customers }: CustomersClientProps) {
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(false)
  const [, startTransition] = useTransition()
  const router = useRouter()
  const supabase = createClient()

  // Form state
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
  )

  const totalCustomers = customers.length
  const totalPoints = customers.reduce((sum, c) => sum + c.points, 0)
  const totalSpent = customers.reduce((sum, c) => sum + Number(c.total_spent), 0)

  const resetForm = () => {
    setName("")
    setPhone("")
    setEmail("")
    setEditingCustomer(null)
  }

  const openDialog = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer)
      setName(customer.name)
      setPhone(customer.phone ?? "")
      setEmail(customer.email ?? "")
    } else {
      resetForm()
    }
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("กรุณากรอกชื่อลูกค้า")
      return
    }

    setLoading(true)
    try {
      if (editingCustomer) {
        const { error } = await supabase
          .from("customers")
          .update({
            name: name.trim(),
            phone: phone.trim() || null,
            email: email.trim() || null,
          })
          .eq("id", editingCustomer.id)

        if (error) throw error
        toast.success("แก้ไขข้อมูลลูกค้าสำเร็จ")
      } else {
        const { error } = await supabase.from("customers").insert({
          store_id: storeId,
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
        })

        if (error) throw error
        toast.success("เพิ่มลูกค้าสำเร็จ")
      }

      setDialogOpen(false)
      resetForm()
      startTransition(() => {
        router.refresh()
      })
    } catch (error) {
      toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (customer: Customer) => {
    if (!confirm(`ต้องการลบลูกค้า "${customer.name}" หรือไม่?`)) return

    const { error } = await supabase.from("customers").delete().eq("id", customer.id)

    if (error) {
      toast.error("ไม่สามารถลบได้")
      return
    }

    toast.success("ลบลูกค้าสำเร็จ")
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold tracking-tight">ลูกค้า</h1>
        <Dialog open={dialogOpen} onOpenChange={(v) => { setDialogOpen(v); if (!v) resetForm() }}>
          <DialogTrigger asChild>
            <Button className="rounded-xl" onClick={() => openDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              เพิ่มลูกค้า
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle>{editingCustomer ? "แก้ไขลูกค้า" : "เพิ่มลูกค้าใหม่"}</DialogTitle>
              <DialogDescription>
                กรอกข้อมูลลูกค้าเพื่อเก็บประวัติและสะสมแต้ม
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">ชื่อลูกค้า *</Label>
                <Input
                  id="name"
                  placeholder="เช่น คุณสมชาย"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">เบอร์โทร</Label>
                <Input
                  id="phone"
                  placeholder="08x-xxx-xxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">อีเมล</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">
                ยกเลิก
              </Button>
              <Button onClick={handleSubmit} disabled={loading} className="rounded-xl">
                {loading ? "กำลังบันทึก..." : editingCustomer ? "บันทึก" : "เพิ่มลูกค้า"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* สรุปข้อมูล */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ลูกค้าทั้งหมด</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers}</div>
            <p className="text-xs text-muted-foreground">คน</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">แต้มสะสมรวม</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPoints.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">แต้ม</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ยอดซื้อรวม</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">฿{totalSpent.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">บาท</p>
          </CardContent>
        </Card>
      </div>

      {/* ค้นหา */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="ค้นหาชื่อ, เบอร์โทร, อีเมล..."
          className="pl-10 rounded-xl"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ตารางลูกค้า */}
      <Card>
        <CardContent className="p-0">
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-16">
              <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">
                {customers.length === 0 ? "ยังไม่มีลูกค้า" : "ไม่พบลูกค้าที่ค้นหา"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ชื่อ</TableHead>
                  <TableHead>เบอร์โทร</TableHead>
                  <TableHead className="text-right">แต้ม</TableHead>
                  <TableHead className="text-right">ยอดซื้อรวม</TableHead>
                  <TableHead className="text-right">เข้าร้าน</TableHead>
                  <TableHead className="w-20"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>{customer.phone || "-"}</TableCell>
                    <TableCell className="text-right">
                      <span className="inline-flex items-center gap-1 text-orange-600">
                        <Gift className="w-3 h-3" />
                        {customer.points.toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      ฿{Number(customer.total_spent).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">{customer.visit_count} ครั้ง</TableCell>
                    <TableCell>
                      <div className="flex gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openDialog(customer)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(customer)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
