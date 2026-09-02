import { createClient } from "@/lib/supabase/server";
import { TransactionsClient } from "./transactions-client";

export default async function TransactionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: transactions }, { data: accounts }] = await Promise.all([
    supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false }),
    supabase
      .from("accounts")
      .select("*")
      .eq("user_id", user.id),
  ]);

  return (
    <TransactionsClient
      transactions={transactions || []}
      accounts={accounts || []}
      userId={user.id}
    />
  );
}
