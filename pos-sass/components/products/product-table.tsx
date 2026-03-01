"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
import { Card, CardContent } from "@/components/ui/card"
import { Pencil, Trash2, ImageIcon } from "lucide-react"
import { toast } from "sonner"
import type { Product } from "@/lib/types"
import Link from "next/link"
import Image from "next/image"

interface ProductTableProps {
  products: Product[]
}

export function ProductTable({ products }: ProductTableProps) {
  const router = useRouter()
  const supabase = createClient()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [, startTransition] = useTransition()

  const productToDelete = products.find((p) => p.id === deleteId)

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)

    try {
      // Soft delete — set is_active = false
      const { error } = await supabase
        .from("products")
        .update({ is_active: false })
        .eq("id", deleteId)

      if (error) throw error
      toast.success("ลบสินค้าสำเร็จ")
      startTransition(() => {
        router.refresh()
      })
    } catch {
      toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่")
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>ยังไม่มีสินค้า</p>
        <Button asChild className="mt-4">
          <Link href="/products/new">เพิ่มสินค้าแรก</Link>
        </Button>
      </div>
    )
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">รูป</TableHead>
              <TableHead>ชื่อสินค้า</TableHead>
              <TableHead className="text-right">ต้นทุน</TableHead>
              <TableHead className="text-right">ราคาขาย</TableHead>
              <TableHead className="text-right">กำไร</TableHead>
              <TableHead className="text-right">สต๊อก</TableHead>
              <TableHead className="text-right">จัดการ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  {product.image_url ? (
                    <div className="w-10 h-10 relative rounded-lg overflow-hidden">
                      <Image src={product.image_url} alt={product.name} fill className="object-cover" sizes="40px" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <ImageIcon className="w-4 h-4 text-muted-foreground/40" />
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell className="text-right text-muted-foreground">
                  ฿{Number(product.cost).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-right">
                  ฿{Number(product.price).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-right">
                  {Number(product.cost) > 0 ? (
                    <span className={Number(product.price) - Number(product.cost) > 0 ? "text-emerald-600 font-medium" : "text-destructive font-medium"}>
                      {(((Number(product.price) - Number(product.cost)) / Number(product.price)) * 100).toFixed(1)}%
                    </span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <span className="flex items-center justify-end gap-2">
                    {product.stock}
                    {product.stock <= product.low_stock_threshold && (
                      <Badge variant="destructive" className="text-[10px]">
                        ใกล้หมด
                      </Badge>
                    )}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/products/${product.id}/edit`}>
                        <Pencil className="w-4 h-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteId(product.id)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {products.map((product) => (
          <Card key={product.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {product.image_url ? (
                    <div className="w-12 h-12 relative rounded-lg overflow-hidden shrink-0">
                      <Image src={product.image_url} alt={product.name} fill className="object-cover" sizes="48px" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <ImageIcon className="w-5 h-5 text-muted-foreground/40" />
                    </div>
                  )}
                  <div>
                  <p className="font-medium">{product.name}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-lg font-bold">
                      ฿{Number(product.price).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                    </p>
                    {Number(product.cost) > 0 && (
                      <span className="text-xs text-muted-foreground">
                        ต้นทุน ฿{Number(product.cost).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                        {" · "}
                        <span className={Number(product.price) - Number(product.cost) > 0 ? "text-emerald-600 font-medium" : "text-destructive font-medium"}>
                          กำไร {(((Number(product.price) - Number(product.cost)) / Number(product.price)) * 100).toFixed(1)}%
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-muted-foreground">
                      สต๊อก: {product.stock}
                    </span>
                    {product.stock <= product.low_stock_threshold && (
                      <Badge variant="destructive" className="text-[10px]">
                        ใกล้หมด
                      </Badge>
                    )}
                  </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" asChild>
                    <Link href={`/products/${product.id}/edit`}>
                      <Pencil className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeleteId(product.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ยืนยันการลบสินค้า</DialogTitle>
            <DialogDescription>
              คุณต้องการลบ &ldquo;{productToDelete?.name}&rdquo; หรือไม่?
              สินค้าจะถูกซ่อนจากรายการ แต่ข้อมูลการขายเดิมจะยังคงอยู่
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              ยกเลิก
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "กำลังลบ..." : "ลบสินค้า"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
