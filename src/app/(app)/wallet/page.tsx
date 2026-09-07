import { createClient } from "@/lib/supabase/server";
import { WalletClient } from "./wallet-client";

export default async function WalletPage() {
  const supabase = await createClient();

  // Auth enforced by middleware; RLS scopes queries to the current user.
  const currentMonth = new Date().toISOString().slice(0, 7);

  const [{ data: accounts }, { data: transactions }] = await Promise.all([
    supabase
      .from("accounts")
      .select("*")
      .order("created_at", { ascending: true }),
    // Full month — totals sum all of these; the client slices the recent list.
    supabase
      .from("transactions")
      .select("*")
      .gte("date", `${currentMonth}-01T00:00:00.000Z`)
      .order("date", { ascending: false }),
  ]);

  return (
    <WalletClient
      accounts={accounts || []}
      transactions={transactions || []}
    />
  );
}
