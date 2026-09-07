import type { createClient } from "@/lib/supabase/client";

type BrowserClient = ReturnType<typeof createClient>;

/** Signed effect a transaction has on an account balance. */
export const signedAmount = (direction: "income" | "expense", amount: number) =>
  direction === "income" ? amount : -amount;

/**
 * Add `delta` to an account's balance (read-modify-write).
 * ponytail: no atomic increment — single-user app, races are ignored.
 * Move to a Postgres RPC (`balance = balance + delta`) if that ever changes.
 */
export async function adjustAccountBalance(
  supabase: BrowserClient,
  accountId: string | null | undefined,
  delta: number
) {
  if (!accountId || delta === 0) return;
  const { data } = await supabase.from("accounts").select("balance").eq("id", accountId).single();
  if (!data) return;
  await supabase.from("accounts").update({ balance: Number(data.balance) + delta }).eq("id", accountId);
}
