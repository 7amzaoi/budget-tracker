"use client";

import { useState, useMemo } from "react";
import {
  Search, Calendar, Filter, ArrowUpDown, ChevronDown, Download,
  ArrowDownCircle, ArrowUpCircle, TrendingUp, FileText,
  Utensils, Car, ShoppingBag, Zap, Music, Heart, Coffee, MoreHorizontal,
  ChevronLeft, ChevronRight, MoreVertical, Pencil, Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { KpiCard } from "@/components/shared/kpi-card";
import { StaggerGrid } from "@/components/motion/card-reveal";
import { TopBar } from "@/components/layout/topbar";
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
import { useCurrency } from "@/lib/i18n/currency-context";
import { useLocale } from "@/lib/i18n/locale-context";
import { categories } from "@/lib/tokens";
import { cn } from "@/lib/utils";
import type { Database } from "@/lib/supabase/types";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
type Account = Database["public"]["Tables"]["accounts"]["Row"];

interface TransactionsClientProps {
  transactions: Transaction[];
  accounts: Account[];
}

const categoryIcons: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement> & { strokeWidth?: number }>> = {
  "food-dining": Utensils,
  "transportation": Car,
  "shopping": ShoppingBag,
  "bills-utilities": Zap,
  "entertainment": Music,
  "health-fitness": Heart,
  "cafe-restaurants": Coffee,
  "income": ArrowDownCircle,
  "others": MoreHorizontal,
};

const PAGE_SIZE = 10;

export function TransactionsClient({ transactions, accounts }: TransactionsClientProps) {
  const { t } = useLocale();
  const { format: money } = useCurrency();
  const toast = useToast();
  const supabase = createClient();
  const { items: txns, upsert, remove } = useOptimisticList(transactions);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [dateRange, setDateRange] = useState<"thisMonth" | "lastMonth" | "last3" | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date-desc" | "date-asc" | "amount-desc" | "amount-asc">("date-desc");
  const [page, setPage] = useState(1);

  const [editTxn, setEditTxn] = useState<Transaction | null>(null);
  const [deleteTxn, setDeleteTxn] = useState<Transaction | null>(null);

  const handleDelete = async () => {
    if (!deleteTxn) return;
    const target = deleteTxn;
    remove(target.id); // optimistic
    const { error } = await supabase.from("transactions").delete().eq("id", target.id);
    if (error) {
      upsert(target); // rollback
      toast(t("form.error"), "error");
      return;
    }
    toast(t("form.deleted"));
  };

  // Filtered transactions
  const filtered = useMemo(() => {
    let result = txns;

    if (filter !== "all") {
      result = result.filter((t) => t.direction === filter);
    }

    if (categoryFilter !== "all") {
      result = result.filter((t) => t.category === categoryFilter);
    }

    if (dateRange !== "all") {
      const now = new Date();
      let from: Date;
      let to: Date | null = null;
      if (dateRange === "thisMonth") {
        from = new Date(now.getFullYear(), now.getMonth(), 1);
      } else if (dateRange === "lastMonth") {
        from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        to = new Date(now.getFullYear(), now.getMonth(), 1);
      } else {
        // last3
        from = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      }
      result = result.filter((t) => {
        const d = new Date(t.date);
        return d >= from && (to === null || d < to);
      });
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.merchant.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.payment_method.toLowerCase().includes(q)
      );
    }

    const sorted = [...result].sort((a, b) => {
      switch (sortBy) {
        case "date-asc": return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "amount-desc": return Number(b.amount) - Number(a.amount);
        case "amount-asc": return Number(a.amount) - Number(b.amount);
        default: return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
    });

    return sorted;
  }, [txns, filter, categoryFilter, dateRange, search, sortBy]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleExport = () => {
    const headers = ["Date", "Merchant", "Category", "Account", "Payment Method", "Direction", "Amount", "Status", "Notes"];
    const rows = filtered.map((txn) => {
      const account = accounts.find((a) => a.id === txn.account_id);
      return [
        new Date(txn.date).toISOString(),
        txn.merchant,
        categories[txn.category as keyof typeof categories]?.label || txn.category,
        account?.name || "",
        txn.payment_method || "",
        txn.direction,
        String(txn.amount),
        txn.status,
        (txn.notes || "").replace(/\n/g, " "),
      ];
    });
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast(t("form.saved"));
  };

  // KPI values (this month)
  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonth = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, "0")}`;

  const thisMonthTxns = txns.filter((t) => t.date.startsWith(currentMonth));
  const prevMonthTxns = txns.filter((t) => t.date.startsWith(prevMonth));
  const sumBy = (list: Transaction[], dir: "income" | "expense") =>
    list.filter((t) => t.direction === dir).reduce((s, t) => s + Number(t.amount), 0);

  const totalIncome = sumBy(thisMonthTxns, "income");
  const totalExpenses = sumBy(thisMonthTxns, "expense");
  const netBalance = totalIncome - totalExpenses;

  const prevIncome = sumBy(prevMonthTxns, "income");
  const prevExpenses = sumBy(prevMonthTxns, "expense");
  const prevNet = prevIncome - prevExpenses;

  // Real month-over-month % change; undefined when there's no prior baseline
  const pctChange = (cur: number, prev: number): number | undefined =>
    prev === 0 ? undefined : Math.round(((cur - prev) / Math.abs(prev)) * 1000) / 10;
  const vsLast = t("analytics.vsLastMonth");

  return (
    <div className="min-h-screen">
      <TopBar
        title={t("transactions.title")}
        subtitle={t("transactions.subtitle")}
        actions={
          <Button
            variant="outline"
            onClick={handleExport}
            className="gap-1.5 text-sm border-[var(--border)] text-[var(--text-secondary)]"
          >
            <Download className="h-4 w-4" />
            {t("common.export")}
          </Button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder={t("transactions.searchPlaceholder")}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] ps-9 pe-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
            />
          </div>

          {/* Date range */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1.5 h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors cursor-pointer">
              <Calendar className="h-4 w-4" />
              {dateRange === "thisMonth" ? t("common.thisMonth") : dateRange === "lastMonth" ? t("common.lastMonth") : dateRange === "last3" ? t("txnfilter.last3") : t("txnfilter.allTime")}
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {([
                ["all", t("txnfilter.allTime")],
                ["thisMonth", t("common.thisMonth")],
                ["lastMonth", t("common.lastMonth")],
                ["last3", t("txnfilter.last3")],
              ] as const).map(([val, label]) => (
                <DropdownMenuItem key={val} onClick={() => { setDateRange(val); setPage(1); }}>{label}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Category */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1.5 h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors cursor-pointer">
              <Filter className="h-4 w-4" />
              {categoryFilter === "all" ? t("transactions.categoryFilter") : categories[categoryFilter as keyof typeof categories]?.label || categoryFilter}
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-h-[300px] overflow-y-auto">
              <DropdownMenuItem onClick={() => { setCategoryFilter("all"); setPage(1); }}>{t("txnfilter.allCategories")}</DropdownMenuItem>
              {Object.entries(categories).map(([key, cfg]) => (
                <DropdownMenuItem key={key} onClick={() => { setCategoryFilter(key); setPage(1); }}>{cfg.label}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Sort */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1.5 h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors cursor-pointer">
              <ArrowUpDown className="h-4 w-4" />
              {sortBy === "date-desc" ? t("txnfilter.dateNewest") : sortBy === "date-asc" ? t("txnfilter.dateOldest") : sortBy === "amount-desc" ? t("txnfilter.amountHigh") : t("txnfilter.amountLow")}
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {([
                ["date-desc", t("txnfilter.dateNewest")],
                ["date-asc", t("txnfilter.dateOldest")],
                ["amount-desc", t("txnfilter.amountHigh")],
                ["amount-asc", t("txnfilter.amountLow")],
              ] as const).map(([val, label]) => (
                <DropdownMenuItem key={val} onClick={() => setSortBy(val)}>{label}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* KPI Cards */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <KpiCard
            label={t("transactions.totalIncome")}
            value={totalIncome}
            change={pctChange(totalIncome, prevIncome)}
            changeLabel={vsLast}
            icon={ArrowDownCircle}
            iconColor="#00B894"
            iconBg="rgba(0,184,148,0.12)"
          />
          <KpiCard
            label={t("transactions.totalExpenses")}
            value={totalExpenses}
            change={pctChange(totalExpenses, prevExpenses)}
            changeLabel={vsLast}
            icon={ArrowUpCircle}
            iconColor="#E74C3C"
            iconBg="rgba(231,76,60,0.12)"
          />
          <KpiCard
            label={t("transactions.netBalance")}
            value={netBalance}
            change={pctChange(netBalance, prevNet)}
            changeLabel={vsLast}
            icon={TrendingUp}
            iconColor="#3B82F6"
            iconBg="rgba(59,130,246,0.12)"
          />
          <KpiCard
            label={t("transactions.count")}
            value={thisMonthTxns.length}
            format="number"
            prefix=""
            change={pctChange(thisMonthTxns.length, prevMonthTxns.length)}
            changeLabel={vsLast}
            icon={FileText}
            iconColor="#6C5CE7"
            iconBg="rgba(108,92,231,0.12)"
          />
        </StaggerGrid>

        {/* Tab Filter */}
        <div className="flex items-center gap-1 border-b border-[var(--border)]">
          {(["all", "income", "expense"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { setFilter(tab); setPage(1); }}
              className={cn(
                "px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px",
                filter === tab
                  ? "border-[var(--primary)] text-[var(--primary)]"
                  : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {tab === "all" ? t("transactions.all") : tab === "income" ? t("transactions.income") : t("transactions.expense")}
            </button>
          ))}

          <div className="ms-auto flex items-center gap-2">
            <span className="text-sm text-[var(--text-secondary)]">{t("transactions.sortBy")}</span>
            <button className="flex items-center gap-1 text-sm font-medium text-[var(--text-primary)]">
              {t("transactions.dateNewest")} <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Transaction Table (desktop) */}
        <div className="hidden md:block rounded-xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden" style={{ boxShadow: "var(--shadow-card)" }}>
          {/* Header */}
          <div className="grid grid-cols-[120px_1fr_140px_140px_120px_100px_50px] gap-4 px-5 py-3 border-b border-[var(--border)] bg-[var(--secondary)]/50">
            {[
              { k: "date", label: t("transactions.date") },
              { k: "merchant", label: t("transactions.merchant") },
              { k: "category", label: t("transactions.category") },
              { k: "account", label: t("transactions.account") },
              { k: "amount", label: t("transactions.amount") },
              { k: "status", label: t("transactions.status") },
              { k: "actions", label: "" },
            ].map((h) => (
              <span key={h.k} className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                {h.label}
              </span>
            ))}
          </div>

          {/* Rows */}
          {paginated.map((txn) => {
            const cat = categories[txn.category as keyof typeof categories];
            const IconComp = categoryIcons[txn.category] || MoreHorizontal;
            const isIncome = txn.direction === "income";
            const account = accounts.find((a) => a.id === txn.account_id);
            const date = new Date(txn.date);

            return (
              <div
                key={txn.id}
                className="grid grid-cols-[120px_1fr_140px_140px_120px_100px_50px] gap-4 px-5 py-3.5 border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--bg-card-hover)] transition-colors items-center"
              >
                {/* Date */}
                <div>
                  <p className="text-sm text-[var(--text-primary)]">
                    {date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>

                {/* Merchant */}
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-full shrink-0 text-white text-xs font-bold"
                    style={{ backgroundColor: cat?.color || "#9CA3AF" }}
                  >
                    {txn.merchant.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{txn.merchant}</p>
                    <p className="text-xs text-[var(--text-muted)]">{txn.notes || (isIncome ? t("transactions.income") : t("transactions.purchase"))}</p>
                  </div>
                </div>

                {/* Category */}
                <div className="flex items-center gap-2">
                  <IconComp className="h-4 w-4" style={{ color: cat?.color || "#9CA3AF" }} strokeWidth={1.75} />
                  <span className="text-sm text-[var(--text-secondary)]">{cat?.label || txn.category}</span>
                </div>

                {/* Account */}
                <div className="text-sm text-[var(--text-secondary)]">
                  {account?.name || "—"}
                </div>

                {/* Amount */}
                <div
                  className={cn(
                    "text-sm font-semibold tabular-nums",
                    isIncome ? "text-[var(--income)]" : "text-[var(--text-primary)]"
                  )}
                >
                  {isIncome ? "+" : "-"}{money(Number(txn.amount))}
                </div>

                {/* Status */}
                <div>
                  <span
                    className={cn(
                      "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                      txn.status === "completed"
                        ? "bg-[var(--income-bg)] text-[var(--income)]"
                        : txn.status === "pending"
                        ? "bg-[var(--warning-bg)] text-[var(--warning)]"
                        : "bg-[var(--expense-bg)] text-[var(--expense)]"
                    )}
                  >
                    {t(`transactions.status${txn.status.charAt(0).toUpperCase() + txn.status.slice(1)}` as never)}
                  </span>
                </div>

                {/* Actions */}
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-secondary)] cursor-pointer">
                    <MoreVertical className="h-4 w-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditTxn(txn)}>
                      <Pencil className="h-4 w-4" />
                      {t("form.edit")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setDeleteTxn(txn)} variant="destructive">
                      <Trash2 className="h-4 w-4" />
                      {t("form.delete")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          })}

          {paginated.length === 0 && (
            <div className="py-12 text-center text-sm text-[var(--text-muted)]">
              {t("transactions.none")}
            </div>
          )}
        </div>

        {/* Transaction cards (mobile) */}
        <div className="md:hidden space-y-3">
          {paginated.map((txn) => {
            const cat = categories[txn.category as keyof typeof categories];
            const isIncome = txn.direction === "income";
            const date = new Date(txn.date);
            return (
              <div key={txn.id} className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3.5">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full shrink-0 text-white text-sm font-bold"
                  style={{ backgroundColor: cat?.color || "#9CA3AF" }}
                >
                  {txn.merchant.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{txn.merchant}</p>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {cat?.label || txn.category} · {date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </div>
                <div className={cn("text-sm font-semibold tabular-nums shrink-0", isIncome ? "text-[var(--income)]" : "text-[var(--text-primary)]")}>
                  {isIncome ? "+" : "-"}{money(Number(txn.amount))}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger className="text-[var(--text-muted)] cursor-pointer shrink-0">
                    <MoreVertical className="h-4 w-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditTxn(txn)}>
                      <Pencil className="h-4 w-4" />
                      {t("form.edit")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setDeleteTxn(txn)} variant="destructive">
                      <Trash2 className="h-4 w-4" />
                      {t("form.delete")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          })}
          {paginated.length === 0 && (
            <div className="py-12 text-center text-sm text-[var(--text-muted)] rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
              {t("transactions.none")}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--text-secondary)]">
              {t("transactions.showing", {
                from: (page - 1) * PAGE_SIZE + 1,
                to: Math.min(page * PAGE_SIZE, filtered.length),
                total: filtered.length,
              })}
            </p>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="h-8 w-8 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--secondary)] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              </button>

              {Array.from({ length: Math.min(totalPages, 4) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={cn(
                    "h-8 w-8 rounded-lg text-sm font-medium flex items-center justify-center transition-colors",
                    page === p
                      ? "bg-[var(--primary)] text-white"
                      : "border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
                  )}
                >
                  {p}
                </button>
              ))}

              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="h-8 w-8 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--secondary)] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-[var(--text-secondary)]">{t("transactions.perPage")}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            </div>
          </div>
        )}
      </div>

      {/* Edit dialog */}
      <TransactionDialog
        open={!!editTxn}
        onClose={() => setEditTxn(null)}
        transaction={editTxn}
        accounts={accounts}
        onSaved={upsert}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTxn}
        onClose={() => setDeleteTxn(null)}
        onConfirm={handleDelete}
        title={t("form.deleteTransaction")}
        message={t("form.deleteTransactionConfirm")}
      />
    </div>
  );
}
