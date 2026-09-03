import { createClient } from "@/lib/supabase/server";
import { DebtsClient } from "./debts-client";

export default async function DebtsPage() {
  const supabase = await createClient();

  // Auth enforced by middleware; RLS scopes queries to the current user.
  const [{ data: debts }, { data: payments }] = await Promise.all([
    supabase
      .from("debts")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase
      .from("debt_payments")
      .select("*")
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
