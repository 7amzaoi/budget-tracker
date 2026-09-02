import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  // Fetch all dashboard data in parallel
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
      .eq("user_id", user.id)
      .gte("date", startOfMonth)
      .order("date", { ascending: false }),
    supabase
      .from("budgets")
      .select("*")
      .eq("user_id", user.id)
      .eq("month", currentMonth),
    supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id),
    supabase
      .from("accounts")
      .select("*")
      .eq("user_id", user.id),
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single(),
  ]);

  return (
    <DashboardClient
      userName={profile?.full_name || "User"}
      transactions={transactions || []}
      budgets={budgets || []}
      goals={goals || []}
      accounts={accounts || []}
      userId={user.id}
    />
  );
}
