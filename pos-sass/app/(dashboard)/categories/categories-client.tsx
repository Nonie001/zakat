"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { Plus, Edit, Trash2, FolderOpen } from "lucide-react"
import { CATEGORY_COLORS } from "@/lib/constants"
import type { Category } from "@/lib/types"

interface CategoriesClientProps {
  storeId: string
  categories: Category[]
}

export function CategoriesClient({ storeId, categories }: CategoriesClientProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(false)
  const [, startTransition] = useTransition()
  const router = useRouter()
  const supabase = createClient()

  // Form state
  const [name, setName] = useState("")
  const [color, setColor] = useState(CATEGORY_COLORS[0])

  const resetForm = () => {
    setName("")
    setColor(CATEGORY_COLORS[0])
    setEditingCategory(null)
  }

  const openDialog = (category?: Category) => {
    if (category) {
      setEditingCategory(category)
      setName(category.name)
      setColor(category.color)
    } else {
      resetForm()
    }
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("กรุณากรอกชื่อหมวดหมู่")
      return
    }

    setLoading(true)
    try {
      if (editingCategory) {
        const { error } = await supabase
          .from("categories")
          .update({
            name: name.trim(),
            color: color,
          })
          .eq("id", editingCategory.id)

        if (error) throw error
        toast.success("แก้ไขหมวดหมู่สำเร็จ")
      } else {
        const { error } = await supabase.from("categories").insert({
          store_id: storeId,
          name: name.trim(),
          color: color,
          sort_order: categories.length,
        })

        if (error) throw error
        toast.success("เพิ่มหมวดหมู่สำเร็จ")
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

  const handleDelete = async (category: Category) => {
    if (!confirm(`ต้องการลบหมวดหมู่ "${category.name}" หรือไม่?\n\nสินค้าในหมวดหมู่นี้จะไม่ถูกลบ แต่จะไม่มีหมวดหมู่`)) return

    const { error } = await supabase.from("categories").delete().eq("id", category.id)

    if (error) {
      toast.error("ไม่สามารถลบได้")
      return
    }

    toast.success("ลบหมวดหมู่สำเร็จ")
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold tracking-tight">หมวดหมู่สินค้า</h1>
        <Dialog open={dialogOpen} onOpenChange={(v) => { setDialogOpen(v); if (!v) resetForm() }}>
          <DialogTrigger asChild>
            <Button className="rounded-xl" onClick={() => openDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              เพิ่มหมวดหมู่
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle>{editingCategory ? "แก้ไขหมวดหมู่" : "เพิ่มหมวดหมู่ใหม่"}</DialogTitle>
              <DialogDescription>
                สร้างหมวดหมู่เพื่อจัดกลุ่มสินค้า กรองสินค้าได้ง่ายขึ้น
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">ชื่อหมวดหมู่ *</Label>
                <Input
                  id="name"
                  placeholder="เช่น เครื่องดื่ม, ขนม, อาหาร"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>สี</Label>
                <div className="flex gap-2 flex-wrap">
                  {CATEGORY_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`w-8 h-8 rounded-full transition-all ${
                        color === c ? "ring-2 ring-offset-2 ring-primary scale-110" : "hover:scale-105"
                      }`}
                      style={{ backgroundColor: c }}
                      onClick={() => setColor(c)}
                    />
                  ))}
                </div>
              </div>
              <div className="pt-2">
                <Label>ตัวอย่าง</Label>
                <div className="mt-2">
                  <Badge style={{ backgroundColor: color }} className="text-white">
                    {name || "ชื่อหมวดหมู่"}
                  </Badge>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">
                ยกเลิก
              </Button>
              <Button onClick={handleSubmit} disabled={loading} className="rounded-xl">
                {loading ? "กำลังบันทึก..." : editingCategory ? "บันทึก" : "เพิ่มหมวดหมู่"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* รายการหมวดหมู่ */}
      {categories.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <FolderOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">ยังไม่มีหมวดหมู่</p>
            <p className="text-sm text-muted-foreground mt-1">สร้างหมวดหมู่เพื่อจัดกลุ่มสินค้า</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Card key={category.id} className="group">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="font-medium">{category.name}</span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => openDialog(category)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => handleDelete(category)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
