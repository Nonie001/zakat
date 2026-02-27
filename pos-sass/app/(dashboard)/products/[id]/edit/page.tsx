import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { ProductForm } from "@/components/products/product-form"
import { notFound } from "next/navigation"

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const store = await getStoreForUser()

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("store_id", store!.id)
    .single()

  if (!product) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold">แก้ไขสินค้า</h1>
      <ProductForm storeId={store!.id} product={product} />
    </div>
  )
}
