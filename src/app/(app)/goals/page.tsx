import { createClient } from "@/lib/supabase/server";
import { GoalsClient } from "./goals-client";

export default async function GoalsPage() {
  const supabase = await createClient();

  // Auth enforced by middleware; RLS scopes queries to the current user.
  const [{ data: goals }, { data: contributions }] = await Promise.all([
    supabase
      .from("goals")
      .select("*")
      .order("created_at", { ascending: true }),
    // No limit: the savings chart sums all contributions; the activity list
    // slices client-side (and expands on "View all").
    supabase
      .from("goal_contributions")
      .select("*")
      .order("contributed_at", { ascending: false }),
  ]);

  return (
    <GoalsClient
      goals={goals || []}
      contributions={contributions || []}
    />
  );
}
