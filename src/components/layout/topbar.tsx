"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Bell, Plus, ChevronDown, Settings as SettingsIcon, LogOut } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useT } from "@/lib/i18n/locale-context";
import { createClient } from "@/lib/supabase/client";
import { LanguageToggle } from "@/components/shared/language-toggle";
import { TransactionDialog } from "@/components/transactions/transaction-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TopBarProps {
  title?: string;
  subtitle?: string;
  user?: {
    full_name: string;
    avatar_url?: string | null;
  };
  showAddTransaction?: boolean;
  actions?: React.ReactNode;
}

export function TopBar({
  title,
  subtitle,
  user,
  showAddTransaction = true,
  actions,
}: TopBarProps) {
  const t = useT();
  const router = useRouter();
  const [txnOpen, setTxnOpen] = useState(false);
  const [txnDirection, setTxnDirection] = useState<"income" | "expense">("expense");

  const openTxn = (direction: "income" | "expense") => {
    setTxnDirection(direction);
    setTxnOpen(true);
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  // Cmd/Ctrl+K jumps to the transactions search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        router.push("/transactions");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const initials = user?.full_name
    ? user.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-card)] px-4 md:px-6">
      {/* Left: Title */}
      <div className="flex-1 min-w-0">
        {title && (
          <div className="min-w-0">
            <h1 className="truncate text-lg md:text-[22px] font-bold text-[var(--text-primary)] leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="hidden sm:block truncate text-sm text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
            )}
          </div>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5 md:gap-3 shrink-0">
        {/* Search */}
        <Link
          href="/transactions"
          className="hidden md:flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-1.5 text-sm text-[var(--text-muted)] hover:border-[var(--text-muted)] transition-colors min-w-[200px]"
        >
          <Search className="h-4 w-4" />
          <span>{t("common.search")}</span>
          <kbd className="ms-auto hidden sm:inline-flex h-5 items-center gap-0.5 rounded border border-[var(--border)] bg-[var(--secondary)] px-1.5 text-[10px] font-medium text-[var(--text-muted)]">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Link>

        {/* Custom actions */}
        {actions}

        {/* Language toggle (desktop; on mobile it lives in Settings) */}
        <div className="hidden md:block">
          <LanguageToggle />
        </div>

        {/* Notifications (desktop; mobile uses the bottom-nav More sheet) */}
        <DropdownMenu>
          <DropdownMenuTrigger className="relative hidden md:inline-flex rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--secondary)] transition-colors cursor-pointer">
            <Bell className="h-5 w-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[240px]">
            <div className="px-2 py-1.5 text-sm font-semibold text-[var(--text-primary)]">{t("notif.title")}</div>
            <div className="px-2 py-4 text-center text-xs text-[var(--text-muted)]">{t("notif.empty")}</div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Avatar (desktop; mobile uses the bottom-nav More sheet) */}
        <DropdownMenu>
          <DropdownMenuTrigger className="hidden md:block cursor-pointer rounded-full outline-none">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.avatar_url || undefined} />
              <AvatarFallback className="bg-[var(--primary)] text-white text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[180px]">
            {user?.full_name && (
              <div className="px-2 py-1.5 text-sm font-medium text-[var(--text-primary)] truncate">{user.full_name}</div>
            )}
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <SettingsIcon className="h-4 w-4" />
              {t("menu.settings")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSignOut} variant="destructive">
              <LogOut className="h-4 w-4" />
              {t("menu.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Add Transaction */}
        {showAddTransaction && (
          <DropdownMenu>
            <DropdownMenuTrigger className="press inline-flex items-center bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white rounded-lg gap-1.5 text-sm font-medium h-9 px-3 md:px-4 cursor-pointer">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">{t("common.addTransaction")}</span>
                <ChevronDown className="hidden sm:inline h-3.5 w-3.5 opacity-70" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => openTxn("income")}>{t("common.addIncome")}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => openTxn("expense")}>{t("common.addExpense")}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {showAddTransaction && (
        <TransactionDialog
          open={txnOpen}
          onClose={() => setTxnOpen(false)}
          defaultDirection={txnDirection}
        />
      )}
    </header>
  );
}
