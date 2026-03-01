import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import BranchesClient from "./branches-client"

export default async function BranchesPage() {
  const supabase = await createClient()

  // ดึง user
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // ดึง store
  const { data: store } = await supabase
    .from("stores")
    .select("id")
    .eq("owner_id", user.id)
    .single()

  if (!store) {
    redirect("/login")
  }

  // ดึง branches
  const { data: branches } = await supabase
    .from("branches")
    .select("*")
    .eq("store_id", store.id)
    .order("is_main", { ascending: false })
    .order("created_at", { ascending: false })

  return (
    <BranchesClient
      storeId={store.id}
      initialBranches={branches || []}
    />
  )
}
