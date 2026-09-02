import { createClient } from "@/lib/supabase/server";
import { ArchiveClient } from "./archive-client";

export default async function ArchivePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: archives }, { data: transactions }] = await Promise.all([
    supabase
      .from("monthly_archives")
      .select("*")
      .eq("user_id", user.id)
      .order("month", { ascending: false }),
    supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false }),
  ]);

  return (
    <ArchiveClient
      archives={archives || []}
      transactions={transactions || []}
    />
  );
}
