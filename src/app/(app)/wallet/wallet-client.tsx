"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus, MoreVertical, Eye, EyeOff, ArrowUpRight, ArrowDownRight,
  Wallet, CreditCard, Landmark, Banknote, PiggyBank, TrendingUp,
  ArrowRight, Send, ArrowDownCircle, ArrowUpCircle,
  RefreshCw, Pencil, Trash2,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { TopBar } from "@/components/layout/topbar";
import { AnimatedCounter } from "@/components/motion/animated-counter";
import { StaggerGrid } from "@/components/motion/card-reveal";
import { AccountDialog } from "@/components/wallet/account-dialog";
import { TransactionDialog } from "@/components/transactions/transaction-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import { useOptimisticList } from "@/lib/use-optimistic-list";
import { useLocale } from "@/lib/i18n/locale-context";
import type { TranslationKey } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import type { Database } from "@/lib/supabase/types";

type Account = Database["public"]["Tables"]["accounts"]["Row"];
type Transaction = Database["public"]["Tables"]["transactions"]["Row"];

interface WalletClientProps {
  accounts: Account[];
  transactions: Transaction[];
}

const accountIcons: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement> & { strokeWidth?: number }>> = {
  checking: Landmark,
  savings: PiggyBank,
  credit_card: CreditCard,
  cash: Banknote,
  investment: TrendingUp,
};

const accountColors: Record<string, string> = {
  checking: "#3B82F6",
  savings: "#00B894",
  credit_card: "#E74C3C",
  cash: "#F59E0B",
  investment: "#6C5CE7",
};

const accountTypeKeys: Record<string, TranslationKey> = {
  checking: "wallet.typeChecking",
  savings: "wallet.typeSavings",
  credit_card: "wallet.typeCreditCard",
  cash: "wallet.typeCash",
  investment: "wallet.typeInvestment",
};

export function WalletClient({ accounts, transactions }: WalletClientProps) {
  const { t, locale } = useLocale();
  const toast = useToast();
  const supabase = createClient();
  const { items: accountItems, upsert, remove } = useOptimisticList(accounts);
  const [addOpen, setAddOpen] = useState(false);
  const [editAccount, setEditAccount] = useState<Account | null>(null);
  const [deleteAccount, setDeleteAccount] = useState<Account | null>(null);
  const [showBalance, setShowBalance] = useState(true);
  const [txnOpen, setTxnOpen] = useState(false);
  const [txnDirection, setTxnDirection] = useState<"income" | "expense">("expense");

  const openTxn = (direction: "income" | "expense") => {
    setTxnDirection(direction);
    setTxnOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteAccount) return;
    const target = deleteAccount;
    remove(target.id); // optimistic
    const { error } = await supabase.from("accounts").delete().eq("id", target.id);
    if (error) {
      upsert(target); // rollback
      toast(t("form.error"), "error");
      return;
    }
    toast(t("form.deleted"));
  };

  const totalBalance = accountItems.reduce((s, a) => s + Number(a.balance), 0);
  const monthIncome = transactions.filter((t) => t.direction === "income").reduce((s, t) => s + Number(t.amount), 0);
  const monthExpenses = transactions.filter((t) => t.direction === "expense").reduce((s, t) => s + Number(t.amount), 0);

  // Balance distribution donut
  const balanceData = useMemo(() => {
    return accountItems
      .filter((a) => Number(a.balance) > 0)
      .map((a) => ({
        name: a.name,
        value: Number(a.balance),
        color: accountColors[a.type] || "#9CA3AF",
      }));
  }, [accountItems]);

  // Recent transactions
  const recentTxns = transactions.slice(0, 8);

  // Quick actions
  const quickActions: { key: string; label: string; icon: typeof Send; color: string }[] = [
    { key: "send", label: t("wallet.sendMoney"), icon: Send, color: "#6C5CE7" },
    { key: "receive", label: t("wallet.receive"), icon: ArrowDownCircle, color: "#00B894" },
    { key: "transfer", label: t("wallet.transfer"), icon: RefreshCw, color: "#3B82F6" },
    { key: "pay", label: t("wallet.payBills"), icon: CreditCard, color: "#F59E0B" },
  ];

  return (
    <div className="min-h-screen">
      <TopBar
        title={t("wallet.title")}
        subtitle={t("wallet.subtitle")}
        showAddTransaction={false}
        actions={
          <button
            onClick={() => setAddOpen(true)}
            className="press flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-4 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            {t("wallet.addAccountBtn")}
          </button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Total Balance Card */}
        <div className="rounded-2xl bg-gradient-to-r from-[var(--primary)] to-[#8B7CF7] p-6 text-white" style={{ boxShadow: "0 8px 32px rgba(108,92,231,0.25)" }}>
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm text-white/70">{t("wallet.totalBalance")}</p>
            <button
              onClick={() => setShowBalance((v) => !v)}
              className="text-white/60 hover:text-white/90 transition-colors"
              aria-label="Toggle balance visibility"
            >
              {showBalance ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-4xl font-bold tracking-tight">
            {showBalance ? <>$<AnimatedCounter value={totalBalance} /></> : "••••••"}
          </p>
          <div className="flex items-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                <ArrowDownRight className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-white/60">{t("wallet.income")}</p>
                <p className="text-sm font-semibold">${monthIncome.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                <ArrowUpRight className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-white/60">{t("wallet.expenses")}</p>
                <p className="text-sm font-semibold">${monthExpenses.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <button
              key={action.key}
              onClick={() => openTxn(action.key === "receive" ? "income" : "expense")}
              className="press flex flex-col items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 hover:border-[var(--primary)]/30 hover:shadow-sm transition-all"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ backgroundColor: action.color + "15" }}
              >
                <action.icon className="h-5 w-5" style={{ color: action.color }} strokeWidth={1.75} />
              </div>
              <span className="text-xs font-medium text-[var(--text-primary)]">{action.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          {/* Main Content */}
          <div className="space-y-6">
            {/* Account Cards */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("wallet.yourAccounts")}</h2>
                <button className="text-sm font-medium text-[var(--primary)] hover:underline flex items-center gap-1">
                  {t("wallet.manage")} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </button>
              </div>
              <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {accountItems.map((account) => {
                  const IconComp = accountIcons[account.type] || Wallet;
                  const color = accountColors[account.type] || "#9CA3AF";
                  const balance = Number(account.balance);

                  return (
                    <div
                      key={account.id}
                      className="card-interactive rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 hover:border-[var(--primary)]/30 group"
                      style={{ boxShadow: "var(--shadow-card)" }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-11 w-11 items-center justify-center rounded-xl"
                            style={{ backgroundColor: color + "15" }}
                          >
                            <IconComp className="h-5 w-5" style={{ color }} strokeWidth={1.75} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[var(--text-primary)]">{account.name}</p>
                            <p className="text-xs text-[var(--text-muted)]">
                              {account.institution} {account.last4 ? `•••• ${account.last4}` : ""}
                            </p>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                            <MoreVertical className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditAccount(account)}>
                              <Pencil className="h-4 w-4" />
                              {t("form.edit")}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDeleteAccount(account)} variant="destructive">
                              <Trash2 className="h-4 w-4" />
                              {t("form.delete")}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="flex items-end justify-between">
                        <div>
                          <p className="text-xs text-[var(--text-muted)] mb-0.5">{t("wallet.balance")}</p>
                          <p className={cn(
                            "text-xl font-bold tabular-nums",
                            account.type === "credit_card" ? "text-[var(--expense)]" : "text-[var(--text-primary)]"
                          )}>
                            {account.type === "credit_card" ? "-" : ""}${Math.abs(balance).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                        <span className={cn(
                          "text-xs font-medium rounded-full px-2.5 py-0.5",
                          account.is_connected
                            ? "bg-[var(--income-bg)] text-[var(--income)]"
                            : "bg-[var(--secondary)] text-[var(--text-muted)]"
                        )}>
                          {account.is_connected ? t("wallet.connected") : t("wallet.manual")}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* Add Account Card */}
                <button
                  onClick={() => setAddOpen(true)}
                  className="rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--bg-card)]/50 p-5 flex flex-col items-center justify-center gap-2 min-h-[140px] hover:border-[var(--primary)]/40 hover:bg-[var(--accent)] transition-all"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]">
                    <Plus className="h-5 w-5 text-[var(--primary)]" />
                  </div>
                  <span className="text-sm font-medium text-[var(--primary)]">{t("wallet.addNewAccount")}</span>
                </button>
              </StaggerGrid>
            </div>

            {/* Recent Transactions */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("wallet.recentTransactions")}</h3>
                <Link href="/transactions" className="text-sm font-medium text-[var(--primary)] hover:underline flex items-center gap-1">
                  {t("wallet.viewAll")} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
              </div>
              <div className="space-y-3">
                {recentTxns.map((txn) => {
                  const isIncome = txn.direction === "income";
                  const account = accountItems.find((a) => a.id === txn.account_id);
                  return (
                    <div key={txn.id} className="flex items-center gap-3 py-1">
                      <div className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-full shrink-0",
                        isIncome ? "bg-[var(--income)]/10" : "bg-[var(--expense)]/10"
                      )}>
                        {isIncome
                          ? <ArrowDownCircle className="h-4 w-4 text-[var(--income)]" />
                          : <ArrowUpCircle className="h-4 w-4 text-[var(--expense)]" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--text-primary)] truncate">{txn.merchant}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {account?.name || ""} · {new Date(txn.date).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "short", day: "numeric" })}
                        </p>
                      </div>
                      <span className={cn(
                        "text-sm font-semibold tabular-nums",
                        isIncome ? "text-[var(--income)]" : "text-[var(--text-primary)]"
                      )}>
                        {isIncome ? "+" : "-"}${Number(txn.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  );
                })}
                {recentTxns.length === 0 && (
                  <p className="text-sm text-[var(--text-muted)] text-center py-6">{t("wallet.noTxns")}</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Balance Distribution */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("wallet.balanceDistribution")}</h3>
              {balanceData.length > 0 ? (
                <>
                  <div className="flex justify-center">
                    <div className="relative">
                      <ResponsiveContainer width={160} height={160}>
                        <PieChart>
                          <Pie data={balanceData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" strokeWidth={0}>
                            {balanceData.map((entry, i) => (
                              <Cell key={i} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-sm font-bold text-[var(--text-primary)]">{accountItems.length}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">{t("wallet.accountsCount")}</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2.5 mt-4">
                    {balanceData.map((item) => (
                      <div key={item.name} className="flex items-center gap-2 text-xs">
                        <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-[var(--text-secondary)] flex-1">{item.name}</span>
                        <span className="font-medium text-[var(--text-primary)]">
                          ${item.value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-[var(--text-muted)] text-center py-6">{t("wallet.noBalance")}</p>
              )}
            </div>

            {/* Monthly Summary */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("wallet.thisMonth")}</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--income)]/10">
                      <ArrowDownCircle className="h-4 w-4 text-[var(--income)]" />
                    </div>
                    <span className="text-sm text-[var(--text-secondary)]">{t("wallet.income")}</span>
                  </div>
                  <span className="text-sm font-semibold text-[var(--income)]">
                    +${monthIncome.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--expense)]/10">
                      <ArrowUpCircle className="h-4 w-4 text-[var(--expense)]" />
                    </div>
                    <span className="text-sm text-[var(--text-secondary)]">{t("wallet.expenses")}</span>
                  </div>
                  <span className="text-sm font-semibold text-[var(--expense)]">
                    -${monthExpenses.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="border-t border-[var(--border)] pt-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-primary)]">{t("wallet.net")}</span>
                  <span className={cn(
                    "text-sm font-bold",
                    monthIncome - monthExpenses >= 0 ? "text-[var(--income)]" : "text-[var(--expense)]"
                  )}>
                    ${(monthIncome - monthExpenses).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Account Types */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("wallet.accountTypes")}</h3>
              <div className="space-y-3">
                {Object.entries(
                  accountItems.reduce((acc, a) => {
                    acc[a.type] = (acc[a.type] || 0) + 1;
                    return acc;
                  }, {} as Record<string, number>)
                ).map(([type, count]) => {
                  const IconComp = accountIcons[type] || Wallet;
                  const color = accountColors[type] || "#9CA3AF";
                  const typeLabel = accountTypeKeys[type] ? t(accountTypeKeys[type]) : type;
                  return (
                    <div key={type} className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: color + "15" }}>
                        <IconComp className="h-4 w-4" style={{ color }} strokeWidth={1.75} />
                      </div>
                      <span className="text-sm text-[var(--text-secondary)] flex-1">{typeLabel}</span>
                      <span className="text-sm font-medium text-[var(--text-primary)]">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <AccountDialog open={addOpen} onClose={() => setAddOpen(false)} onSaved={upsert} />
      <AccountDialog open={!!editAccount} onClose={() => setEditAccount(null)} account={editAccount} onSaved={upsert} />
      <ConfirmDialog
        open={!!deleteAccount}
        onClose={() => setDeleteAccount(null)}
        onConfirm={handleDelete}
        title={t("form.deleteAccount")}
        message={t("form.deleteAccountConfirm")}
      />
      <TransactionDialog
        open={txnOpen}
        onClose={() => setTxnOpen(false)}
        defaultDirection={txnDirection}
        accounts={accountItems}
      />
    </div>
  );
}
