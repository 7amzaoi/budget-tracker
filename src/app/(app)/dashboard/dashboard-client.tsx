"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDownCircle, ArrowUpCircle, TrendingUp,
  ArrowRight, Utensils, Car, ShoppingBag, Zap, Music, Heart, MoreHorizontal, Coffee,
  Eye, EyeOff,
} from "lucide-react";
import dynamic from "next/dynamic";
import { ProgressRing } from "@/components/shared/progress-ring";
import { AnimatedCounter } from "@/components/motion/animated-counter";
import { TopBar } from "@/components/layout/topbar";
import { useCurrency } from "@/lib/i18n/currency-context";
import { useLocale } from "@/lib/i18n/locale-context";
import { categories } from "@/lib/tokens";
import { cn } from "@/lib/utils";
import type { Database } from "@/lib/supabase/types";
import type { LucideIcon } from "lucide-react";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
type Budget = Database["public"]["Tables"]["budgets"]["Row"];
type Goal = Database["public"]["Tables"]["goals"]["Row"];
type Account = Database["public"]["Tables"]["accounts"]["Row"];

// Recharts is heavy — load it in a separate chunk after the page paints.
const SpendingDonut = dynamic(() => import("./dashboard-charts").then((m) => m.SpendingDonut), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-full bg-[var(--secondary)]" />,
});
const CashFlowChart = dynamic(() => import("./dashboard-charts").then((m) => m.CashFlowChart), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-lg bg-[var(--secondary)]" />,
});

interface DashboardProps {
  userName: string;
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  accounts: Account[];
  currentMonth: string;
}

const categoryIcons: Record<string, LucideIcon> = {
  "food-dining": Utensils,
  "transportation": Car,
  "shopping": ShoppingBag,
  "bills-utilities": Zap,
  "entertainment": Music,
  "health-fitness": Heart,
  "cafe-restaurants": Coffee,
  "others": MoreHorizontal,
};

export function DashboardClient({
  userName,
  transactions,
  budgets,
  goals,
  accounts,
  currentMonth,
}: DashboardProps) {
  const { t, locale } = useLocale();
  const { format: money, symbol } = useCurrency();
  const [showBalance, setShowBalance] = useState(true);

  // ── Computed Values ──
  const monthTxns = transactions.filter((t) => t.date.startsWith(currentMonth));
  const prevTxns = transactions.filter((t) => !t.date.startsWith(currentMonth));
  const sumBy = (list: Transaction[], dir: "income" | "expense") =>
    list.filter((t) => t.direction === dir).reduce((s, t) => s + Number(t.amount), 0);

  const totalBalance = accounts.reduce((sum, a) => sum + Number(a.balance), 0);
  const monthlyIncome = sumBy(monthTxns, "income");
  const monthlyExpenses = sumBy(monthTxns, "expense");
  const netBalance = monthlyIncome - monthlyExpenses;

  // Month-over-month deltas (real; undefined when no prior baseline)
  const prevIncome = sumBy(prevTxns, "income");
  const prevExpenses = sumBy(prevTxns, "expense");
  const prevNet = prevIncome - prevExpenses;
  const pctChange = (cur: number, prev: number): number | undefined =>
    prev === 0 ? undefined : Math.round(((cur - prev) / Math.abs(prev)) * 1000) / 10;

  // Spending by category
  const expensesByCategory: Record<string, number> = {};
  monthTxns
    .filter((t) => t.direction === "expense")
    .forEach((t) => {
      expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + Number(t.amount);
    });

  const totalSpending = Object.values(expensesByCategory).reduce((a, b) => a + b, 0);

  const donutData = Object.entries(expensesByCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => ({
      name: (locale === "ar" ? categories[key as keyof typeof categories]?.labelAr : categories[key as keyof typeof categories]?.label) || key,
      value: Number(value),
      color: categories[key as keyof typeof categories]?.color || "#9CA3AF",
    }));

  // Budget progress
  const totalBudget = budgets.reduce((sum, b) => sum + Number(b.monthly_limit), 0);
  const budgetSpent = budgets.reduce((sum, b) => {
    const spent = expensesByCategory[b.category] || 0;
    return sum + Math.min(spent, Number(b.monthly_limit));
  }, 0);
  const budgetPercentage = totalBudget > 0 ? (budgetSpent / totalBudget) * 100 : 0;

  // Recent transactions (last 5)
  const recentTxns = transactions.slice(0, 5);

  // Sparkline data (daily spending over the month)
  const dailySpending: Record<string, number> = {};
  monthTxns
    .filter((t) => t.direction === "expense")
    .forEach((t) => {
      const day = new Date(t.date).getDate();
      dailySpending[day] = (dailySpending[day] || 0) + Number(t.amount);
    });

  const cashFlowData = Array.from({ length: new Date().getDate() }, (_, i) => ({
    day: `Day ${i + 1}`,
    amount: dailySpending[i + 1] || 0,
  }));

  // Greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t("dashboard.goodMorning") : hour < 18 ? t("dashboard.goodAfternoon") : t("dashboard.goodEvening");

  return (
    <div className="min-h-screen">
      <TopBar
        title={`${greeting}${locale === "ar" ? "، " : ", "}${userName.split(" ")[0]}`}
        subtitle={t("dashboard.subtitleWelcome")}
      />

      <div className="p-6 space-y-6">
        {/* Total Balance (gradient hero) */}
        <div
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[#8B7CF7] p-6 text-white"
          style={{ boxShadow: "0 8px 32px rgba(108,92,231,0.25)" }}
        >
          <div className="pointer-events-none absolute -top-12 -end-10 h-44 w-44 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-16 end-24 h-52 w-52 rounded-full bg-white/5" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm text-white/75">{t("dashboard.totalBalance")}</p>
              <p className="mt-1 text-3xl md:text-4xl font-bold tracking-tight tabular-nums">
                {showBalance ? <AnimatedCounter value={totalBalance} /> : "••••••"}
              </p>
              {pctChange(netBalance, prevNet) !== undefined && (
                <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium">
                  {netBalance >= prevNet ? <ArrowUpCircle className="h-3.5 w-3.5" /> : <ArrowDownCircle className="h-3.5 w-3.5" />}
                  {Math.abs(pctChange(netBalance, prevNet)!)}% {t("analytics.vsLastMonth")}
                </span>
              )}
            </div>
            <button
              onClick={() => setShowBalance((v) => !v)}
              className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Toggle balance visibility"
            >
              {showBalance ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Income / Expenses / Net */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4 md:p-5" style={{ boxShadow: "var(--shadow-card)" }}>
          {([
            { label: t("dashboard.monthlyIncome"), value: monthlyIncome, change: pctChange(monthlyIncome, prevIncome), icon: ArrowDownCircle, color: "#00B894", bg: "rgba(0,184,148,0.12)", up: true },
            { label: t("dashboard.monthlyExpenses"), value: monthlyExpenses, change: pctChange(monthlyExpenses, prevExpenses), icon: ArrowUpCircle, color: "#E74C3C", bg: "rgba(231,76,60,0.12)", up: false },
            { label: t("dashboard.netBalance"), value: netBalance, change: pctChange(netBalance, prevNet), icon: TrendingUp, color: "#3B82F6", bg: "rgba(59,130,246,0.12)", up: true },
          ] as const).map((s, i) => (
            <div key={i} className={cn("min-w-0 px-1", i < 2 && "border-e border-[var(--border)]")}>
              <div className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: s.bg }}>
                <s.icon className="h-4 w-4" style={{ color: s.color }} strokeWidth={1.75} />
              </div>
              <p className="text-[11px] md:text-xs text-[var(--text-muted)] truncate">{s.label}</p>
              <p className="text-sm md:text-lg font-bold text-[var(--text-primary)] tabular-nums truncate">{money(s.value)}</p>
              {s.change !== undefined && (
                <p className={cn("text-[10px] md:text-xs font-medium", (s.up ? s.change >= 0 : s.change <= 0) ? "text-[var(--income)]" : "text-[var(--expense)]")}>
                  {s.change > 0 ? "+" : ""}{s.change}%
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Middle Row: Spending Overview + Budget Progress + Recent Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Spending Overview Donut */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("dashboard.spendingOverview")}</h2>
              <select className="text-sm border border-[var(--border)] rounded-lg px-3 py-1 bg-[var(--bg-card)] text-[var(--text-secondary)]">
                <option>{t("common.thisMonth")}</option>
              </select>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-[180px] h-[180px] shrink-0">
                <SpendingDonut data={donutData} money={money} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xs text-[var(--text-muted)]">{t("dashboard.totalSpending")}</span>
                  <span className="text-lg font-bold text-[var(--text-primary)]">
                    {money(totalSpending)}
                  </span>
                </div>
              </div>

              {/* Legend */}
              <div className="min-w-0 flex-1 space-y-2.5">
                {donutData.slice(0, 7).map((item) => (
                  <div key={item.name} className="flex items-center gap-2 text-sm">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="min-w-0 flex-1 truncate text-[var(--text-secondary)]">{item.name}</span>
                    <span className="shrink-0 font-medium text-[var(--text-primary)] tabular-nums">
                      {money(item.value)}
                    </span>
                    <span className="w-12 shrink-0 text-end text-xs text-[var(--text-muted)] tabular-nums">
                      {totalSpending > 0 ? ((item.value / totalSpending) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Monthly Budget Progress */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("dashboard.monthlyBudgetProgress")}</h2>
            </div>

            <div className="flex flex-col items-center">
              <ProgressRing
                percentage={budgetPercentage}
                size={140}
                strokeWidth={10}
                color="var(--primary)"
                labelClassName="text-2xl font-bold text-[var(--primary)]"
              />
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                {money(budgetSpent)} {t("dashboard.of")} {money(totalBudget)}
              </p>
              <p className="text-xs text-[var(--text-muted)]">{t("dashboard.spent")}</p>

              <div className="mt-4 w-full grid grid-cols-2 gap-4 pt-4 border-t border-[var(--border)]">
                <div className="text-center">
                  <p className="text-xs text-[var(--text-muted)]">{t("dashboard.budgetRemaining")}</p>
                  <p className="text-lg font-bold text-[var(--income)]">
                    {money(totalBudget - budgetSpent)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-[var(--text-muted)]">{t("dashboard.dailyAverage")}</p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">
                    {money(monthlyExpenses / Math.max(new Date().getDate(), 1))}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("dashboard.recentTransactions")}</h2>
              <Link href="/transactions" className="text-sm font-medium text-[var(--primary)] hover:underline">
                {t("dashboard.viewAll")}
              </Link>
            </div>

            <div className="space-y-3">
              {recentTxns.map((txn) => {
                const cat = categories[txn.category as keyof typeof categories];
                const IconComp = categoryIcons[txn.category] || MoreHorizontal;
                const isIncome = txn.direction === "income";
                return (
                  <div key={txn.id} className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-full shrink-0"
                      style={{ backgroundColor: cat ? `${cat.color}15` : "#9CA3AF15" }}
                    >
                      <IconComp className="h-4 w-4" style={{ color: cat?.color || "#9CA3AF" }} strokeWidth={1.75} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">{txn.merchant}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {(locale === "ar" ? cat?.labelAr : cat?.label) || txn.category} &middot; {new Date(txn.date).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        isIncome ? "text-[var(--income)]" : "text-[var(--text-primary)]"
                      )}
                    >
                      {isIncome ? "+" : "-"}{money(Number(txn.amount))}
                    </span>
                  </div>
                );
              })}
            </div>

            <Link
              href="/transactions"
              className="mt-4 flex items-center justify-center gap-1 text-sm font-medium text-[var(--primary)] hover:underline"
            >
              {t("dashboard.viewAllTransactions")} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </div>

        {/* Bottom Row: Budget Categories + Goals + Cash Flow */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Budget Categories */}
          <div className="lg:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("dashboard.budgetCategories")}</h2>
              <Link href="/budgets" className="text-sm font-medium text-[var(--primary)] hover:underline">
                {t("dashboard.viewAll")}
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {budgets.slice(0, 5).map((budget) => {
                const spent = expensesByCategory[budget.category] || 0;
                const limit = Number(budget.monthly_limit);
                const pct = limit > 0 ? (spent / limit) * 100 : 0;
                const cat = categories[budget.category as keyof typeof categories];
                const IconComp = categoryIcons[budget.category] || MoreHorizontal;
                const status = pct >= 85 ? t("dashboard.almostReached") : t("dashboard.onTrack");
                const statusColor = pct >= 85 ? "var(--warning)" : "var(--income)";

                return (
                  <div key={budget.id} className="flex flex-col items-center text-center gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                      <IconComp className="h-3.5 w-3.5" style={{ color: cat?.color }} strokeWidth={1.75} />
                      <span className="truncate">{(locale === "ar" ? cat?.labelAr : cat?.label) || budget.category}</span>
                    </div>
                    <ProgressRing
                      percentage={pct}
                      size={64}
                      strokeWidth={5}
                      color={cat?.color || "var(--primary)"}
                    />
                    <div className="text-xs text-[var(--text-muted)] tabular-nums">
                      {money(spent, { minimumFractionDigits: 0 })} / {money(limit, { minimumFractionDigits: 0 })}
                    </div>
                    <span className="text-[10px] font-medium" style={{ color: statusColor }}>
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Financial Goals */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("dashboard.financialGoals")}</h2>
              <Link href="/goals" className="text-sm font-medium text-[var(--primary)] hover:underline">
                {t("dashboard.viewAll")}
              </Link>
            </div>

            <div className="space-y-4">
              {goals.slice(0, 3).map((goal) => {
                const pct = Number(goal.target_amount) > 0
                  ? (Number(goal.current_amount) / Number(goal.target_amount)) * 100
                  : 0;
                return (
                  <div key={goal.id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-[var(--text-primary)]">{goal.name}</span>
                      <span className="text-xs text-[var(--text-muted)] tabular-nums">
                        {Math.round(pct)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-[var(--text-muted)] tabular-nums">
                        {money(Number(goal.current_amount), { minimumFractionDigits: 0 })} {t("dashboard.of")} {money(Number(goal.target_amount), { minimumFractionDigits: 0 })}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--secondary)]">
                      <div
                        className="h-2 rounded-full transition-all duration-700"
                        style={{
                          width: `${Math.min(pct, 100)}%`,
                          backgroundColor: goal.color || "#3B82F6",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Cash Flow Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("dashboard.topSpendingCategories")}</h2>
              <Link href="/analytics" className="text-sm font-medium text-[var(--primary)] hover:underline">
                {t("dashboard.viewAll")}
              </Link>
            </div>

            <div className="space-y-3">
              {donutData.slice(0, 5).map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <span className="text-sm text-[var(--text-secondary)] w-32 truncate">{item.name}</span>
                  <div className="flex-1 h-3 rounded-full bg-[var(--secondary)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${totalSpending > 0 ? (item.value / totalSpending) * 100 : 0}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium text-[var(--text-primary)] tabular-nums w-20 text-end">
                    {money(item.value)}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums w-10 text-end">
                    {totalSpending > 0 ? ((item.value / totalSpending) * 100).toFixed(1) : 0}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Cash Flow mini chart */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("dashboard.cashFlowThisMonth")}</h2>
              <Link href="/analytics" className="text-sm font-medium text-[var(--primary)] hover:underline">
                {t("dashboard.viewReport")}
              </Link>
            </div>

            <div className="h-[160px]">
              <CashFlowChart data={cashFlowData} symbol={symbol} money={money} label={t("dashboard.spendingLabel")} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
