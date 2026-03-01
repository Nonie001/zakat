"use client"

import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useCartStore } from "@/lib/store/cart-store"
import { Search, ImageIcon } from "lucide-react"
import { useState, useMemo } from "react"
import Image from "next/image"
import type { Product, Category } from "@/lib/types"

interface ProductGridProps {
  products: Product[]
  categories?: Category[]
}

export function ProductGrid({ products, categories = [] }: ProductGridProps) {
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const addItem = useCartStore((s) => s.addItem)

  const filtered = useMemo(() => {
    let result = products
    
    // กรองตามหมวดหมู่
    if (selectedCategory) {
      result = result.filter((p) => p.category_id === selectedCategory)
    }
    
    // กรองตามการค้นหา
    if (search.trim()) {
      const term = search.toLowerCase()
      result = result.filter((p) => p.name.toLowerCase().includes(term))
    }
    
    return result
  }, [products, search, selectedCategory])

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="ค้นหาสินค้า..."
          className="pl-10 rounded-xl h-11 bg-muted/50 border-0 focus-visible:bg-background focus-visible:border"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* หมวดหมู่ */}
      {categories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <Badge
            variant={selectedCategory === null ? "default" : "outline"}
            className="cursor-pointer whitespace-nowrap px-3 py-1.5"
            onClick={() => setSelectedCategory(null)}
          >
            ทั้งหมด
          </Badge>
          {categories.map((cat) => (
            <Badge
              key={cat.id}
              variant={selectedCategory === cat.id ? "default" : "outline"}
              className="cursor-pointer whitespace-nowrap px-3 py-1.5"
              style={selectedCategory === cat.id ? { backgroundColor: cat.color } : { borderColor: cat.color, color: cat.color }}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </Badge>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground">ไม่พบสินค้า</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((product) => (
            <Card
              key={product.id}
              className={`cursor-pointer transition-all hover:shadow-md hover:border-primary/30 active:scale-[0.97] border-0 shadow-sm ${
                product.stock <= 0 ? "opacity-50 pointer-events-none" : ""
              }`}
              onClick={() =>
                addItem({
                  product_id: product.id,
                  name: product.name,
                  price: Number(product.price),
                  stock: product.stock,
                })
              }
            >
              <CardContent className="p-0">
                {product.image_url ? (
                  <div className="relative w-full aspect-square bg-muted rounded-t-xl overflow-hidden">
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  </div>
                ) : (
                  <div className="w-full aspect-square bg-muted/50 rounded-t-xl flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-muted-foreground/30" />
                  </div>
                )}
                <div className="p-3 md:p-4">
                <p className="font-medium text-sm truncate">{product.name}</p>
                <p className="text-lg font-bold mt-1.5 text-primary">
                  ฿{Number(product.price).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  เหลือ {product.stock}
                </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
