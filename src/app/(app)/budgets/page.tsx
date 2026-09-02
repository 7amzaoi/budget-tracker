import { createClient } from "@/lib/supabase/server";
import { BudgetsClient } from "./budgets-client";

export default async function BudgetsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const currentMonth = new Date().toISOString().slice(0, 7);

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
