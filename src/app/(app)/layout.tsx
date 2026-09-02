import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/app-shell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const userData = {
    id: user.id,
    full_name: profile?.full_name || user.user_metadata?.full_name || "User",
    email: user.email || "",
    avatar_url: profile?.avatar_url || user.user_metadata?.avatar_url || null,
  };

  return <AppShell user={userData}>{children}</AppShell>;
}
