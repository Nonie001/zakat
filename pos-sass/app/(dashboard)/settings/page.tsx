import { getAuthUser, getStoreForUser, getSubscription } from "@/lib/supabase/queries"
import { SettingsClient } from "./settings-client"
import { differenceInDays } from "date-fns"

export default async function SettingsPage() {
  const user = await getAuthUser()
  const store = await getStoreForUser()
  const subscription = await getSubscription()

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
