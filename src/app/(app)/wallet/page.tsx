import { createClient } from "@/lib/supabase/server";
import { WalletClient } from "./wallet-client";

export default async function WalletPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const currentMonth = new Date().toISOString().slice(0, 7);

  const [{ data: accounts }, { data: transactions }] = await Promise.all([
    supabase
      .from("accounts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", `${currentMonth}-01T00:00:00.000Z`)
      .order("date", { ascending: false })
      .limit(20),
  ]);

  return (
    <WalletClient
      accounts={accounts || []}
      transactions={transactions || []}
    />
  );
}
