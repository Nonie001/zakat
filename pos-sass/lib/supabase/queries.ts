import { cache } from "react"
import { createClient } from "./server"

/**
 * Cached getUser — deduplicate auth.getUser() calls within the same request.
 * ไม่ว่าจะเรียกกี่ครั้งใน middleware/layout/page ก็ query แค่ครั้งเดียว
 */
export const getAuthUser = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
})

/**
 * Cached store query — จะถูก deduplicate ภายใน request เดียวกัน
 * ไม่ว่าจะเรียกกี่ครั้งใน layout + page ก็ query แค่ครั้งเดียว
 */
export const getStoreForUser = cache(async () => {
  const supabase = await createClient()
  const user = await getAuthUser()

  if (!user) return null

  const { data: store } = await supabase
    .from("stores")
    .select("id, name, logo_url")
    .eq("owner_id", user.id)
    .single()

  return store
})

/**
 * Cached subscription query — deduplicate within the same request
 */
export const getSubscription = cache(async () => {
  const supabase = await createClient()
  const store = await getStoreForUser()

  if (!store) return null

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("store_id", store.id)
    .single()

  return subscription
})
