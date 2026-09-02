import { createClient } from "@/lib/supabase/server";
import { DebtsClient } from "./debts-client";

export default async function DebtsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: debts }, { data: payments }] = await Promise.all([
    supabase
      .from("debts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("debt_payments")
      .select("*")
      .eq("user_id", user.id)
      .order("paid_at", { ascending: false })
      .limit(10),
  ]);

  return (
    <DebtsClient
      debts={debts || []}
      payments={payments || []}
    />
  );
}
