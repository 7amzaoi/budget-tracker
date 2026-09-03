import { createClient } from "@/lib/supabase/server";
import { BudgetsClient } from "./budgets-client";

export default async function BudgetsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { month } = await searchParams;
  const currentMonth = /^\d{4}-\d{2}$/.test(month || "") ? month! : new Date().toISOString().slice(0, 7);

  // Exclusive upper bound = first day of the next month
  const [y, m] = currentMonth.split("-").map(Number);
  const next = new Date(y, m, 1); // m is 1-based, so this is the next month
  const nextMonth = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`;

  const [{ data: budgets }, { data: transactions }] = await Promise.all([
    supabase
      .from("budgets")
      .select("*")
      .eq("user_id", user.id)
      .eq("month", currentMonth),
    supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .eq("direction", "expense")
      .gte("date", `${currentMonth}-01T00:00:00.000Z`)
      .lt("date", `${nextMonth}-01T00:00:00.000Z`)
      .order("amount", { ascending: false }),
  ]);

  return (
    <BudgetsClient
      budgets={budgets || []}
      transactions={transactions || []}
      currentMonth={currentMonth}
    />
  );
}
