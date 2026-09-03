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
    supabase
      .from("goal_contributions")
      .select("*")
      .order("contributed_at", { ascending: false })
      .limit(10),
  ]);

  return (
    <GoalsClient
      goals={goals || []}
      contributions={contributions || []}
    />
  );
}
