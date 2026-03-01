import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { CustomersClient } from "./customers-client"

export default async function CustomersPage() {
  const supabase = await createClient()
  const store = await getStoreForUser()

  const { data: customers } = await supabase
    .from("customers")
    .select("*")
    .eq("store_id", store!.id)
    .order("created_at", { ascending: false })

  return <CustomersClient storeId={store!.id} customers={customers ?? []} />
}
