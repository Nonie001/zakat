"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Employee, Branch, EmployeeRole } from "@/lib/types"
import { EMPLOYEE_ROLES } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  UserCog,
  Phone,
  Mail,
  Key,
  Building2,
  BadgeDollarSign,
  Receipt,
} from "lucide-react"
import { toast } from "sonner"

interface EmployeesClientProps {
  storeId: string
  initialEmployees: Employee[]
  branches: Branch[]
}

export default function EmployeesClient({
  storeId,
  initialEmployees,
  branches,
}: EmployeesClientProps) {
  const supabase = createClient()
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees)
  const [searchTerm, setSearchTerm] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    pin_code: "",
    role: "cashier" as EmployeeRole,
    branch_id: "",
  })

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.phone?.includes(searchTerm) ||
      emp.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const openCreateDialog = () => {
    setSelectedEmployee(null)
    setFormData({
      name: "",
      phone: "",
      email: "",
      pin_code: "",
      role: "cashier",
      branch_id: branches.find((b) => b.is_main)?.id || branches[0]?.id || "",
    })
    setDialogOpen(true)
  }

  const openEditDialog = (employee: Employee) => {
    setSelectedEmployee(employee)
    setFormData({
      name: employee.name,
      phone: employee.phone || "",
      email: employee.email || "",
      pin_code: employee.pin_code || "",
      role: employee.role,
      branch_id: employee.branch_id || "",
    })
    setDialogOpen(true)
  }

  const openDeleteDialog = (employee: Employee) => {
    setSelectedEmployee(employee)
    setDeleteDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      toast.error("กรุณากรอกชื่อพนักงาน")
      return
    }

    setIsLoading(true)
    try {
      const data = {
        store_id: storeId,
        name: formData.name.trim(),
        phone: formData.phone.trim() || null,
        email: formData.email.trim() || null,
        pin_code: formData.pin_code.trim() || null,
        role: formData.role,
        branch_id: formData.branch_id || null,
      }

      if (selectedEmployee) {
        // Update
        const { error } = await supabase
          .from("employees")
          .update(data)
          .eq("id", selectedEmployee.id)

        if (error) throw error

        setEmployees((prev) =>
          prev.map((emp) =>
            emp.id === selectedEmployee.id
              ? { ...emp, ...data, branch: branches.find((b) => b.id === data.branch_id) }
              : emp
          )
        )
        toast.success("อัปเดตพนักงานแล้ว")
      } else {
        // Create
        const { data: newEmployee, error } = await supabase
          .from("employees")
          .insert(data)
          .select("*, branch:branches(*)")
          .single()

        if (error) throw error

        setEmployees((prev) => [...prev, newEmployee])
        toast.success("เพิ่มพนักงานแล้ว")
      }

      setDialogOpen(false)
    } catch (error) {
      console.error(error)
      toast.error("เกิดข้อผิดพลาด")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedEmployee) return

    setIsLoading(true)
    try {
      const { error } = await supabase
        .from("employees")
        .delete()
        .eq("id", selectedEmployee.id)

      if (error) throw error

      setEmployees((prev) => prev.filter((emp) => emp.id !== selectedEmployee.id))
      toast.success("ลบพนักงานแล้ว")
      setDeleteDialogOpen(false)
    } catch (error) {
      console.error(error)
      toast.error("เกิดข้อผิดพลาด")
    } finally {
      setIsLoading(false)
    }
  }

  const getRoleBadge = (role: EmployeeRole) => {
    const roleInfo = EMPLOYEE_ROLES.find((r) => r.value === role)
    const colors = {
      manager: "bg-purple-100 text-purple-800",
      cashier: "bg-blue-100 text-blue-800",
      inventory: "bg-green-100 text-green-800",
    }
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[role]}`}>
        {roleInfo?.label || role}
      </span>
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">พนักงาน</h1>
          <p className="text-muted-foreground">
            จัดการพนักงาน {employees.length} คน
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-2" />
          เพิ่มพนักงาน
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="ค้นหาชื่อ, เบอร์โทร, อีเมล..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ชื่อ</TableHead>
              <TableHead>ตำแหน่ง</TableHead>
              <TableHead>สาขา</TableHead>
              <TableHead className="text-right">ยอดขาย</TableHead>
              <TableHead className="text-right">บิล</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  {searchTerm ? "ไม่พบพนักงาน" : "ยังไม่มีพนักงาน"}
                </TableCell>
              </TableRow>
            ) : (
              filteredEmployees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{employee.name}</p>
                      {employee.phone && (
                        <p className="text-sm text-muted-foreground">{employee.phone}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{getRoleBadge(employee.role)}</TableCell>
                  <TableCell>
                    <span className="text-sm">
                      {employee.branch?.name || "-"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(employee.total_sales)}
                  </TableCell>
                  <TableCell className="text-right">
                    {employee.sales_count.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(employee)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(employee)}
                        className="text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedEmployee ? "แก้ไขพนักงาน" : "เพิ่มพนักงานใหม่"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>ชื่อพนักงาน *</Label>
              <div className="relative">
                <UserCog className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="ชื่อ-นามสกุล"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>เบอร์โทร</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="0812345678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>อีเมล</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>รหัส PIN (สำหรับเข้า POS)</Label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="4-6 หลัก"
                  value={formData.pin_code}
                  onChange={(e) => setFormData({ ...formData, pin_code: e.target.value })}
                  className="pl-10"
                  maxLength={6}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                ใช้สำหรับ login เข้าหน้าขาย
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>ตำแหน่ง</Label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as EmployeeRole })}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background"
                >
                  {EMPLOYEE_ROLES.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>สาขา</Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <select
                    value={formData.branch_id}
                    onChange={(e) => setFormData({ ...formData, branch_id: e.target.value })}
                    className="w-full h-10 pl-10 pr-3 rounded-md border border-input bg-background"
                  >
                    <option value="">ไม่ระบุ</option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name} {branch.is_main && "(หลัก)"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Show stats for existing employee */}
            {selectedEmployee && (
              <div className="grid grid-cols-2 gap-4 p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <BadgeDollarSign className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">ยอดขายรวม</p>
                    <p className="font-medium">{formatCurrency(selectedEmployee.total_sales)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">จำนวนบิล</p>
                    <p className="font-medium">{selectedEmployee.sales_count.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                ยกเลิก
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "กำลังบันทึก..." : selectedEmployee ? "บันทึก" : "เพิ่มพนักงาน"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ยืนยันการลบ</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            ต้องการลบพนักงาน <strong>{selectedEmployee?.name}</strong> ใช่หรือไม่?<br />
            ข้อมูลยอดขายจะถูกลบไปด้วย
          </p>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              ยกเลิก
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isLoading}>
              {isLoading ? "กำลังลบ..." : "ลบพนักงาน"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
