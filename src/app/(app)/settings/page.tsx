import { createClient } from "@/lib/supabase/server";
import { SettingsClient } from "./settings-client";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: accounts } = await supabase
    .from("accounts")
    .select("*")
    .eq("user_id", user.id);

  const { data: notifPrefs } = await supabase
    .from("notification_preferences")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <SettingsClient
      user={{
        id: user.id,
        email: user.email || "",
        full_name: profile?.full_name || "",
        avatar_url: profile?.avatar_url || null,
        currency: profile?.currency || "USD",
        language: profile?.language || "en",
        theme: profile?.theme || "system",
        date_format: profile?.date_format || "MMM D, YYYY",
        time_format: profile?.time_format || "12h",
      }}
      notifPrefs={{
        email_notifications: notifPrefs?.email_notifications ?? true,
        budget_alerts: notifPrefs?.budget_alerts ?? true,
        spending_alerts: notifPrefs?.spending_alerts ?? true,
        goal_updates: notifPrefs?.goal_updates ?? true,
      }}
      accounts={accounts || []}
    />
  );
}
