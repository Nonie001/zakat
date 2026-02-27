"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ImageUpload } from "@/components/ui/image-upload"
import { toast } from "sonner"
import type { Product } from "@/lib/types"

const productSchema = z.object({
  name: z.string().min(1, "กรุณากรอกชื่อสินค้า"),
  price: z.number().min(0, "ราคาต้องไม่ต่ำกว่า 0"),
  stock: z.number().int().min(0, "สต๊อกต้องไม่ต่ำกว่า 0"),
})

interface ProductFormProps {
  storeId: string
  product?: Product // ถ้ามี = edit mode
}

export function ProductForm({ storeId, product }: ProductFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const isEditing = !!product

  const [loading, setLoading] = useState(false)
  const [name, setName] = useState(product?.name ?? "")
  const [price, setPrice] = useState(product?.price?.toString() ?? "")
  const [stock, setStock] = useState(product?.stock?.toString() ?? "0")
  const [imageUrl, setImageUrl] = useState<string | null>(product?.image_url ?? null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const parsed = productSchema.safeParse({
      name: name.trim(),
      price: parseFloat(price),
      stock: parseInt(stock),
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
            stock: parsed.data.stock,
            image_url: imageUrl,
          })
          .eq("id", product.id)

        if (error) throw error
        toast.success("แก้ไขสินค้าสำเร็จ")
      } else {
        const { error } = await supabase.from("products").insert({
          store_id: storeId,
          name: parsed.data.name,
          price: parsed.data.price,
          stock: parsed.data.stock,
          image_url: imageUrl,
        })

        if (error) throw error
        toast.success("เพิ่มสินค้าสำเร็จ")
      }

      router.push("/products")
      router.refresh()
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

          <div className="space-y-2">
            <Label htmlFor="price">ราคา (บาท)</Label>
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
