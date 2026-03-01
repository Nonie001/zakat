import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { Button } from "@/components/ui/button"
import { ProductTable } from "@/components/products/product-table"
import { Plus, FolderOpen } from "lucide-react"
import Link from "next/link"

export default async function ProductsPage() {
  const supabase = await createClient()
  const store = await getStoreForUser()

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", store!.id)
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold tracking-tight">สินค้า</h1>
        <div className="flex gap-2">
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/categories">
              <FolderOpen className="w-4 h-4 mr-2" />
              หมวดหมู่
            </Link>
          </Button>
          <Button asChild className="rounded-xl">
            <Link href="/products/new">
              <Plus className="w-4 h-4 mr-2" />
              เพิ่มสินค้า
            </Link>
          </Button>
        </div>
      </div>

      <ProductTable products={products ?? []} />
    </div>
  )
}
