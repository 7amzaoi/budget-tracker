import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Auth is already enforced by middleware; RLS scopes every query to this
  // user, so we skip the extra auth.getUser() network round-trip here.
  const currentMonth = new Date().toISOString().slice(0, 7);
  const startOfMonth = `${currentMonth}-01T00:00:00.000Z`;

  const [
    { data: transactions },
    { data: budgets },
    { data: goals },
    { data: accounts },
    { data: profile },
  ] = await Promise.all([
    supabase
      .from("transactions")
      .select("*")
      .gte("date", startOfMonth)
      .order("date", { ascending: false }),
    supabase
      .from("budgets")
      .select("*")
      .eq("month", currentMonth),
    supabase.from("goals").select("*"),
    supabase.from("accounts").select("*"),
    supabase.from("profiles").select("*").limit(1).maybeSingle(),
  ]);

  return (
    <DashboardClient
      userName={profile?.full_name || "User"}
      transactions={transactions || []}
      budgets={budgets || []}
      goals={goals || []}
      accounts={accounts || []}
    />
  );
}
