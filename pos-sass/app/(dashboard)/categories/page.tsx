import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { CategoriesClient } from "./categories-client"

export default async function CategoriesPage() {
  const supabase = await createClient()
  const store = await getStoreForUser()

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("store_id", store!.id)
    .order("sort_order", { ascending: true })

  return <CategoriesClient storeId={store!.id} categories={categories ?? []} />
}
