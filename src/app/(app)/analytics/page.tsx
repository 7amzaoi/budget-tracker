import { createClient } from "@/lib/supabase/server";
import { AnalyticsClient } from "./analytics-client";

export default async function AnalyticsPage() {
  const supabase = await createClient();

  // Auth enforced by middleware; RLS scopes queries to the current user.
  const currentMonth = new Date().toISOString().slice(0, 7);
  const startOfMonth = `${currentMonth}-01T00:00:00.000Z`;

  const [{ data: monthTransactions }, { data: allTransactions }] = await Promise.all([
    supabase
      .from("transactions")
      .select("*")
      .gte("date", startOfMonth)
      .order("date", { ascending: true }),
    supabase
      .from("transactions")
      .select("*")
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
