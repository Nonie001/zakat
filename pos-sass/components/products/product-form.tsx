"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ImageUpload } from "@/components/ui/image-upload"
import { toast } from "sonner"
import type { Product, Category } from "@/lib/types"

const productSchema = z.object({
  name: z.string().min(1, "กรุณากรอกชื่อสินค้า"),
  price: z.number().min(0, "ราคาต้องไม่ต่ำกว่า 0"),
  cost: z.number().min(0, "ต้นทุนต้องไม่ต่ำกว่า 0"),
  stock: z.number().int().min(0, "สต๊อกต้องไม่ต่ำกว่า 0"),
  low_stock_threshold: z.number().int().min(0, "จำนวนเตือนต้องไม่ต่ำกว่า 0"),
})

interface ProductFormProps {
  storeId: string
  product?: Product // ถ้ามี = edit mode
  categories?: Category[]
}

export function ProductForm({ storeId, product, categories = [] }: ProductFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const isEditing = !!product
  const [, startTransition] = useTransition()

  const [loading, setLoading] = useState(false)
  const [name, setName] = useState(product?.name ?? "")
  const [price, setPrice] = useState(product?.price?.toString() ?? "")
  const [cost, setCost] = useState(product?.cost?.toString() ?? "0")
  const [stock, setStock] = useState(product?.stock?.toString() ?? "0")
  const [lowStockThreshold, setLowStockThreshold] = useState(product?.low_stock_threshold?.toString() ?? "5")
  const [imageUrl, setImageUrl] = useState<string | null>(product?.image_url ?? null)
  const [categoryId, setCategoryId] = useState<string>(product?.category_id ?? "")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const parsed = productSchema.safeParse({
      name: name.trim(),
      price: parseFloat(price),
      cost: parseFloat(cost),
      stock: parseInt(stock),
      low_stock_threshold: parseInt(lowStockThreshold),
    })

    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message)
      setLoading(false)
      return
    }

    try {
      if (isEditing) {
        const { error } = await supabase
          .from("products")
          .update({
            name: parsed.data.name,
            price: parsed.data.price,
            cost: parsed.data.cost,
            stock: parsed.data.stock,
            low_stock_threshold: parsed.data.low_stock_threshold,
            image_url: imageUrl,
            category_id: categoryId || null,
          })
          .eq("id", product.id)

        if (error) throw error
        toast.success("แก้ไขสินค้าสำเร็จ")
      } else {
        const { error } = await supabase.from("products").insert({
          store_id: storeId,
          name: parsed.data.name,
          price: parsed.data.price,
          cost: parsed.data.cost,
          stock: parsed.data.stock,
          low_stock_threshold: parsed.data.low_stock_threshold,
          image_url: imageUrl,
          category_id: categoryId || null,
        })

        if (error) throw error
        toast.success("เพิ่มสินค้าสำเร็จ")
      }

      router.push("/products")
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

  return (
    <Card className="max-w-lg mx-auto md:mx-0">
      <CardHeader>
        <CardTitle>{isEditing ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>รูปสินค้า</Label>
            <ImageUpload
              value={imageUrl}
              onChange={setImageUrl}
              folder="products"
              size="md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">ชื่อสินค้า</Label>
            <Input
              id="name"
              placeholder="เช่น น้ำดื่ม, ขนมปัง"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {categories.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="category">หมวดหมู่</Label>
              <select
                id="category"
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">-- ไม่ระบุหมวดหมู่ --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="price">ราคาขาย (บาท)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cost">ต้นทุน (บาท)</Label>
            <Input
              id="cost"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              required
            />
            {parseFloat(price) > 0 && parseFloat(cost) > 0 && (
              <p className="text-xs text-muted-foreground">
                กำไรต่อชิ้น:{" "}
                <span className={`font-semibold ${parseFloat(price) - parseFloat(cost) > 0 ? "text-emerald-600" : "text-destructive"}`}>
                  ฿{(parseFloat(price) - parseFloat(cost)).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                </span>
                {" "}({((parseFloat(price) - parseFloat(cost)) / parseFloat(price) * 100).toFixed(1)}%)
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="stock">จำนวนสต๊อก</Label>
            <Input
              id="stock"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lowStockThreshold">แจ้งเตือนเมื่อสต๊อกเหลือ (ชิ้น)</Label>
            <Input
              id="lowStockThreshold"
              type="number"
              min="0"
              step="1"
              placeholder="5"
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">ระบบจะแสดงคำเตือน "ใกล้หมด" เมื่อสต๊อกเหลือเท่ากับหรือน้อยกว่าจำนวนนี้</p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading} className="rounded-xl">
              {loading ? "กำลังบันทึก..." : isEditing ? "บันทึกการแก้ไข" : "เพิ่มสินค้า"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              onClick={() => router.push("/products")}
            >
              ยกเลิก
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
