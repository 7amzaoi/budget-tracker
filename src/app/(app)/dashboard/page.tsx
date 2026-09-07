import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Auth is already enforced by middleware; RLS scopes every query to this
  // user, so we skip the extra auth.getUser() network round-trip here.
  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);
  // Fetch from the start of last month so the client can compute MoM deltas.
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();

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
      .gte("date", prevStart)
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
      currentMonth={currentMonth}
    />
  );
}
