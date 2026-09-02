import { createClient } from "@/lib/supabase/server";
import { AnalyticsClient } from "./analytics-client";

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const currentMonth = new Date().toISOString().slice(0, 7);
  const startOfMonth = `${currentMonth}-01T00:00:00.000Z`;

  // Fetch current month transactions and all transactions for historical data
  const [{ data: monthTransactions }, { data: allTransactions }] = await Promise.all([
    supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", startOfMonth)
      .order("date", { ascending: true }),
    supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: true }),
  ]);

  return (
    <AnalyticsClient
      monthTransactions={monthTransactions || []}
      allTransactions={allTransactions || []}
      currentMonth={currentMonth}
    />
  );
}
