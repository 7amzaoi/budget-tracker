"use client";

import { useState } from "react";
import { Search, Bell, Plus, ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useT } from "@/lib/i18n/locale-context";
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
  const [txnOpen, setTxnOpen] = useState(false);
  const [txnDirection, setTxnDirection] = useState<"income" | "expense">("expense");

  const openTxn = (direction: "income" | "expense") => {
    setTxnDirection(direction);
    setTxnOpen(true);
  };

  const initials = user?.full_name
    ? user.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--bg-card)]/80 backdrop-blur-sm px-6">
      {/* Left: Title */}
      <div className="flex-1 min-w-0">
        {title && (
          <div>
            <h1 className="text-[22px] font-bold text-[var(--text-primary)] leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
            )}
          </div>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <button className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-1.5 text-sm text-[var(--text-muted)] hover:border-[var(--text-muted)] transition-colors min-w-[200px]">
          <Search className="h-4 w-4" />
          <span>{t("common.search")}</span>
          <kbd className="ms-auto hidden sm:inline-flex h-5 items-center gap-0.5 rounded border border-[var(--border)] bg-[var(--secondary)] px-1.5 text-[10px] font-medium text-[var(--text-muted)]">
            <span className="text-xs">⌘</span>K
          </kbd>
        </button>

        {/* Custom actions */}
        {actions}

        {/* Language toggle */}
        <LanguageToggle />

        {/* Notifications */}
        <button className="relative rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--secondary)] transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute -top-0.5 -end-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--expense)] text-[9px] font-bold text-white">
            3
          </span>
        </button>

        {/* User Avatar */}
        <Avatar className="h-8 w-8 cursor-pointer">
          <AvatarImage src={user?.avatar_url || undefined} />
          <AvatarFallback className="bg-[var(--primary)] text-white text-xs font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>

        {/* Add Transaction */}
        {showAddTransaction && (
          <DropdownMenu>
            <DropdownMenuTrigger className="press inline-flex items-center bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white rounded-lg gap-1.5 text-sm font-medium h-9 px-4 cursor-pointer">
                <Plus className="h-4 w-4" />
                {t("common.addTransaction")}
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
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
