"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PageTransition } from "@/components/motion/page-transition";
import { ToastProvider } from "@/components/ui/toast";
import { Sidebar } from "./sidebar";
import { MobileNav } from "./mobile-nav";
import { InstallPrompt } from "@/components/pwa/install-prompt";

interface AppShellProps {
  children: React.ReactNode;
  user: {
    id: string;
    full_name: string;
    email: string;
    avatar_url?: string | null;
  };
}

export function AppShell({ children, user }: AppShellProps) {
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <ToastProvider>
      <div className="flex min-h-screen">
        <Sidebar user={user} onSignOut={handleSignOut} />
        <main className="flex-1 overflow-x-clip pb-[calc(4rem+env(safe-area-inset-bottom))] lg:ms-[220px] lg:pb-0">
          <PageTransition>{children}</PageTransition>
        </main>
        <MobileNav onSignOut={handleSignOut} />
        <InstallPrompt />
      </div>
    </ToastProvider>
  );
}
