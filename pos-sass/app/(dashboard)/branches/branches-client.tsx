"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Branch } from "@/lib/types"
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
  Building2,
  MapPin,
  Phone,
  Star,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

interface BranchesClientProps {
  storeId: string
  initialBranches: Branch[]
}

export default function BranchesClient({
  storeId,
  initialBranches,
}: BranchesClientProps) {
  const supabase = createClient()
  const [branches, setBranches] = useState<Branch[]>(initialBranches)
  const [searchTerm, setSearchTerm] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
    is_main: false,
    is_active: true,
  })

  const filteredBranches = branches.filter(
    (branch) =>
      branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      branch.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      branch.phone?.includes(searchTerm)
  )

  const openCreateDialog = () => {
    setSelectedBranch(null)
    setFormData({
      name: "",
      address: "",
      phone: "",
      is_main: false,
      is_active: true,
    })
    setDialogOpen(true)
  }

  const openEditDialog = (branch: Branch) => {
    setSelectedBranch(branch)
    setFormData({
      name: branch.name,
      address: branch.address || "",
      phone: branch.phone || "",
      is_main: branch.is_main,
      is_active: branch.is_active,
    })
    setDialogOpen(true)
  }

  const openDeleteDialog = (branch: Branch) => {
    setSelectedBranch(branch)
    setDeleteDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      toast.error("กรุณากรอกชื่อสาขา")
      return
    }

    setIsLoading(true)
    try {
      const data = {
        store_id: storeId,
        name: formData.name.trim(),
        address: formData.address.trim() || null,
        phone: formData.phone.trim() || null,
        is_main: formData.is_main,
        is_active: formData.is_active,
      }

      // ถ้าตั้งเป็นสาขาหลัก ต้องยกเลิกสาขาหลักเดิม
      if (data.is_main) {
        await supabase
          .from("branches")
          .update({ is_main: false })
          .eq("store_id", storeId)
          .eq("is_main", true)
      }

      if (selectedBranch) {
        // Update
        const { error } = await supabase
          .from("branches")
          .update(data)
          .eq("id", selectedBranch.id)

        if (error) throw error

        setBranches((prev) =>
          prev.map((b) => {
            if (b.id === selectedBranch.id) {
              return { ...b, ...data }
            }
            // Reset is_main for others if this one became main
            if (data.is_main && b.is_main && b.id !== selectedBranch.id) {
              return { ...b, is_main: false }
            }
            return b
          })
        )
        toast.success("อัปเดตสาขาแล้ว")
      } else {
        // Create
        const { data: newBranch, error } = await supabase
          .from("branches")
          .insert(data)
          .select()
          .single()

        if (error) throw error

        setBranches((prev) => {
          // Reset is_main if new branch is main
          if (data.is_main) {
            return [...prev.map((b) => ({ ...b, is_main: false })), newBranch]
          }
          return [...prev, newBranch]
        })
        toast.success("เพิ่มสาขาแล้ว")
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
    if (!selectedBranch) return

    // ไม่ให้ลบสาขาหลัก
    if (selectedBranch.is_main) {
      toast.error("ไม่สามารถลบสาขาหลักได้")
      setDeleteDialogOpen(false)
      return
    }

    setIsLoading(true)
    try {
      const { error } = await supabase
        .from("branches")
        .delete()
        .eq("id", selectedBranch.id)

      if (error) throw error

      setBranches((prev) => prev.filter((b) => b.id !== selectedBranch.id))
      toast.success("ลบสาขาแล้ว")
      setDeleteDialogOpen(false)
    } catch (error) {
      console.error(error)
      toast.error("เกิดข้อผิดพลาด")
    } finally {
      setIsLoading(false)
    }
  }

  const toggleActive = async (branch: Branch) => {
    try {
      const { error } = await supabase
        .from("branches")
        .update({ is_active: !branch.is_active })
        .eq("id", branch.id)

      if (error) throw error

      setBranches((prev) =>
        prev.map((b) => (b.id === branch.id ? { ...b, is_active: !b.is_active } : b))
      )
      toast.success(branch.is_active ? "ปิดสาขาแล้ว" : "เปิดสาขาแล้ว")
    } catch (error) {
      console.error(error)
      toast.error("เกิดข้อผิดพลาด")
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">สาขา</h1>
          <p className="text-muted-foreground">
            จัดการสาขา {branches.length} แห่ง
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-2" />
          เพิ่มสาขา
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="ค้นหาชื่อสาขา, ที่อยู่, เบอร์โทร..."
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
              <TableHead>ชื่อสาขา</TableHead>
              <TableHead>ที่อยู่</TableHead>
              <TableHead>เบอร์โทร</TableHead>
              <TableHead className="text-center">สถานะ</TableHead>
              <TableHead className="w-25"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBranches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  {searchTerm ? "ไม่พบสาขา" : "ยังไม่มีสาขา"}
                </TableCell>
              </TableRow>
            ) : (
              filteredBranches.map((branch) => (
                <TableRow key={branch.id} className={!branch.is_active ? "opacity-50" : ""}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{branch.name}</span>
                      {branch.is_main && (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                          <Star className="w-3 h-3" />
                          หลัก
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {branch.address ? (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {branch.address}
                      </div>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    {branch.phone ? (
                      <div className="flex items-center gap-1 text-sm">
                        <Phone className="w-3 h-3" />
                        {branch.phone}
                      </div>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleActive(branch)}
                      className={branch.is_active ? "text-green-600" : "text-red-600"}
                    >
                      {branch.is_active ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-1" />
                          เปิด
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 mr-1" />
                          ปิด
                        </>
                      )}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(branch)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      {!branch.is_main && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openDeleteDialog(branch)}
                          className="text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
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
              {selectedBranch ? "แก้ไขสาขา" : "เพิ่มสาขาใหม่"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>ชื่อสาขา *</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="เช่น สาขาเซ็นทรัล"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>ที่อยู่</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <textarea
                  placeholder="ที่อยู่สาขา"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full min-h-20 pl-10 pr-3 py-2 rounded-md border border-input bg-background resize-none"
                />
              </div>
            </div>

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

            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                <span>ตั้งเป็นสาขาหลัก</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_main}
                  onChange={(e) => setFormData({ ...formData, is_main: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                ยกเลิก
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "กำลังบันทึก..." : selectedBranch ? "บันทึก" : "เพิ่มสาขา"}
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
            ต้องการลบสาขา <strong>{selectedBranch?.name}</strong> ใช่หรือไม่?<br />
            พนักงานในสาขานี้จะถูกย้ายออก
          </p>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              ยกเลิก
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isLoading}>
              {isLoading ? "กำลังลบ..." : "ลบสาขา"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
