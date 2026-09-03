import { createClient } from "@/lib/supabase/server";
import { TransactionsClient } from "./transactions-client";

export default async function TransactionsPage() {
  const supabase = await createClient();

  // Auth enforced by middleware; RLS scopes queries to the current user.
  const [{ data: transactions }, { data: accounts }] = await Promise.all([
    supabase.from("transactions").select("*").order("date", { ascending: false }),
    supabase.from("accounts").select("*"),
  ]);

  return (
    <TransactionsClient
      transactions={transactions || []}
      accounts={accounts || []}
    />
  );
}
