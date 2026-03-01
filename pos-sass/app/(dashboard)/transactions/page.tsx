import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { TransactionsClient } from "./transactions-client"

export default async function TransactionsPage() {
  const supabase = await createClient()
  const store = await getStoreForUser()
  const storeId = store!.id

  // ดึงรายการขาย 50 รายการล่าสุด พร้อม sale_items
  const { data: sales } = await supabase
    .from("sales")
    .select(`
      id,
      total_amount,
      items_count,
      status,
      created_at,
      cancelled_at,
      sale_items (
        id,
        product_id,
        product_name,
        quantity,
        unit_price,
        unit_cost,
        subtotal
      )
    `)
    .eq("store_id", storeId)
    .order("created_at", { ascending: false })
    .limit(50)

  return (
    <TransactionsClient
      sales={sales ?? []}
      storeId={storeId}
    />
  )
}
