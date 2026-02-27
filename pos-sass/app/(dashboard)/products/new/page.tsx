import { getStoreForUser } from "@/lib/supabase/queries"
import { ProductForm } from "@/components/products/product-form"

export default async function NewProductPage() {
  const store = await getStoreForUser()

  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold">เพิ่มสินค้าใหม่</h1>
      <ProductForm storeId={store!.id} />
    </div>
  )
}
