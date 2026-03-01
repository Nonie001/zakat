import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import EmployeesClient from "./employees-client"

export default async function EmployeesPage() {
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

  // ดึง employees พร้อม branch
  const { data: employees } = await supabase
    .from("employees")
    .select("*, branch:branches(*)")
    .eq("store_id", store.id)
    .order("created_at", { ascending: false })

  // ดึง branches
  const { data: branches } = await supabase
    .from("branches")
    .select("*")
    .eq("store_id", store.id)
    .eq("is_active", true)
    .order("is_main", { ascending: false })

  return (
    <EmployeesClient
      storeId={store.id}
      initialEmployees={employees || []}
      branches={branches || []}
    />
  )
}
