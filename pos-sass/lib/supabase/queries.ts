import { cache } from "react"
import { createClient } from "./server"

/**
 * Cached store query — จะถูก deduplicate ภายใน request เดียวกัน
 * ไม่ว่าจะเรียกกี่ครั้งใน layout + page ก็ query แค่ครั้งเดียว
 */
export const getStoreForUser = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: store } = await supabase
    .from("stores")
    .select("id, name, logo_url")
    .eq("owner_id", user.id)
    .single()

  return store
})
