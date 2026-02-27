import { createClient } from "@/lib/supabase/server"
import { getStoreForUser } from "@/lib/supabase/queries"
import { SettingsClient } from "./settings-client"
import { differenceInDays } from "date-fns"

export default async function SettingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const store = await getStoreForUser()

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("store_id", store!.id)
    .single()

  const trialDaysLeft =
    subscription?.status === "trialing" && subscription?.trial_ends_at
      ? Math.max(
          0,
          differenceInDays(new Date(subscription.trial_ends_at), new Date())
        )
      : undefined

  return (
    <SettingsClient
      store={store!}
      subscription={subscription}
      trialDaysLeft={trialDaysLeft}
      userEmail={user!.email || ""}
    />
  )
}
