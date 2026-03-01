import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { ProductForm } from "@/components/products/product-form"

export default async function NewProductPage() {
  const supabase = await createClient()
  const store = await getStoreForUser()

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("store_id", store!.id)
    .order("sort_order", { ascending: true })

  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold">เพิ่มสินค้าใหม่</h1>
      <ProductForm storeId={store!.id} categories={categories ?? []} />
    </div>
  )
}
