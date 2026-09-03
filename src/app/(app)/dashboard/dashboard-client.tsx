"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  Wallet, ArrowDownCircle, ArrowUpCircle, TrendingUp,
  ArrowRight, Utensils, Car, ShoppingBag, Zap, Music, Heart, MoreHorizontal, Coffee,
} from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { KpiCard } from "@/components/shared/kpi-card";
import { ProgressRing } from "@/components/shared/progress-ring";
import { StaggerGrid } from "@/components/motion/card-reveal";
import { TopBar } from "@/components/layout/topbar";
import { useLocale } from "@/lib/i18n/locale-context";
import { categories } from "@/lib/tokens";
import { cn } from "@/lib/utils";
import { seedDemoData } from "@/lib/seed-data";
import type { Database } from "@/lib/supabase/types";
import type { LucideIcon } from "lucide-react";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
type Budget = Database["public"]["Tables"]["budgets"]["Row"];
type Goal = Database["public"]["Tables"]["goals"]["Row"];
type Account = Database["public"]["Tables"]["accounts"]["Row"];

interface DashboardProps {
  userName: string;
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  accounts: Account[];
  userId: string;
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
  userId,
}: DashboardProps) {
  const { t, locale } = useLocale();
  // Seed demo data if empty
  useEffect(() => {
    if (transactions.length === 0) {
      seedDemoData(userId).then(() => window.location.reload());
    }
  }, [transactions.length, userId]);

  // ── Computed Values ──
  const totalBalance = accounts.reduce((sum, a) => sum + Number(a.balance), 0);
  const monthlyIncome = transactions
    .filter((t) => t.direction === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const monthlyExpenses = transactions
    .filter((t) => t.direction === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const netBalance = monthlyIncome - monthlyExpenses;

  // Spending by category
  const expensesByCategory: Record<string, number> = {};
  transactions
    .filter((t) => t.direction === "expense")
    .forEach((t) => {
      expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + Number(t.amount);
    });

  const totalSpending = Object.values(expensesByCategory).reduce((a, b) => a + b, 0);

  const donutData = Object.entries(expensesByCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => ({
      name: categories[key as keyof typeof categories]?.label || key,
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
  transactions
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
        {/* KPI Cards */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <KpiCard
            label={t("dashboard.totalBalance")}
            value={totalBalance}
            change={8.6}
            icon={Wallet}
            iconColor="#6C5CE7"
            iconBg="rgba(108,92,231,0.12)"
          />
          <KpiCard
            label={t("dashboard.monthlyIncome")}
            value={monthlyIncome}
            change={12.4}
            icon={ArrowDownCircle}
            iconColor="#00B894"
            iconBg="rgba(0,184,148,0.12)"
          />
          <KpiCard
            label={t("dashboard.monthlyExpenses")}
            value={monthlyExpenses}
            change={-6.3}
            icon={ArrowUpCircle}
            iconColor="#E74C3C"
            iconBg="rgba(231,76,60,0.12)"
          />
          <KpiCard
            label={t("dashboard.netBalance")}
            value={netBalance}
            change={18.7}
            icon={TrendingUp}
            iconColor="#3B82F6"
            iconBg="rgba(59,130,246,0.12)"
          />
        </StaggerGrid>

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

            <div className="flex items-center gap-6">
              <div className="relative w-[180px] h-[180px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {donutData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`$${Number(value).toFixed(2)}`, ""]}
                      contentStyle={{
                        background: "var(--bg-card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "13px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xs text-[var(--text-muted)]">{t("dashboard.totalSpending")}</span>
                  <span className="text-lg font-bold text-[var(--text-primary)]">
                    ${totalSpending.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Legend */}
              <div className="flex-1 space-y-2.5">
                {donutData.slice(0, 7).map((item) => (
                  <div key={item.name} className="flex items-center gap-2 text-sm">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="flex-1 text-[var(--text-secondary)] truncate">{item.name}</span>
                    <span className="font-medium text-[var(--text-primary)] tabular-nums">
                      ${item.value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-xs text-[var(--text-muted)] w-10 text-end tabular-nums">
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
                ${budgetSpent.toLocaleString("en-US", { minimumFractionDigits: 2 })} {t("dashboard.of")} ${totalBudget.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-[var(--text-muted)]">{t("dashboard.spent")}</p>

              <div className="mt-4 w-full grid grid-cols-2 gap-4 pt-4 border-t border-[var(--border)]">
                <div className="text-center">
                  <p className="text-xs text-[var(--text-muted)]">{t("dashboard.budgetRemaining")}</p>
                  <p className="text-lg font-bold text-[var(--income)]">
                    ${(totalBudget - budgetSpent).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-[var(--text-muted)]">{t("dashboard.dailyAverage")}</p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">
                    ${(monthlyExpenses / Math.max(new Date().getDate(), 1)).toFixed(2)}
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
                        {cat?.label || txn.category} &middot; {new Date(txn.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        isIncome ? "text-[var(--income)]" : "text-[var(--text-primary)]"
                      )}
                    >
                      {isIncome ? "+" : "-"}${Number(txn.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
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
                      <span className="truncate">{cat?.label || budget.category}</span>
                    </div>
                    <ProgressRing
                      percentage={pct}
                      size={64}
                      strokeWidth={5}
                      color={cat?.color || "var(--primary)"}
                    />
                    <div className="text-xs text-[var(--text-muted)] tabular-nums">
                      ${spent.toFixed(0)} / ${limit.toFixed(0)}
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
                        ${Number(goal.current_amount).toLocaleString()} of ${Number(goal.target_amount).toLocaleString()}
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
                    ${item.value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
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
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashFlowData}>
                  <defs>
                    <linearGradient id="cashFlowGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6C5CE7" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#6C5CE7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    formatter={(value) => [`$${Number(value).toFixed(2)}`, t("dashboard.spendingLabel")]}
                    contentStyle={{
                      background: "var(--bg-card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#6C5CE7"
                    strokeWidth={2}
                    fill="url(#cashFlowGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
