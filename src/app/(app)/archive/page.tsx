import { createClient } from "@/lib/supabase/server";
import { ArchiveClient } from "./archive-client";

export default async function ArchivePage() {
  const supabase = await createClient();

  // Auth enforced by middleware; RLS scopes queries to the current user.
  const [{ data: archives }, { data: transactions }] = await Promise.all([
    supabase
      .from("monthly_archives")
      .select("*")
      .order("month", { ascending: false }),
    supabase
      .from("transactions")
      .select("*")
      .order("date", { ascending: false }),
  ]);

  return (
    <ArchiveClient
      archives={archives || []}
      transactions={transactions || []}
    />
  );
}
