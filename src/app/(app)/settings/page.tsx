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

  return (
    <SettingsClient
      user={{
        id: user.id,
        email: user.email || "",
        full_name: profile?.full_name || "",
        avatar_url: profile?.avatar_url || null,
        currency: profile?.currency || "USD",
      }}
      accounts={accounts || []}
    />
  );
}
