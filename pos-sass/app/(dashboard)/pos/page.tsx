import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { PosClient } from "./pos-client"

export default async function PosPage() {
  const supabase = await createClient()
  const store = await getStoreForUser()

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", store!.id)
    .eq("is_active", true)
    .gt("stock", 0)
    .order("name", { ascending: true })

  return <PosClient storeId={store!.id} products={products ?? []} />
}
