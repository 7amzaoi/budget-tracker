"use client";

import { useMemo } from "react";
import {
  ArrowDownCircle, ArrowUpCircle, TrendingUp, Percent, ChevronDown,
  Download, ArrowRight,
  Utensils, Car, ShoppingBag, Zap, Music, Heart, Coffee, Plane,
  DollarSign, MoreHorizontal, Lightbulb,
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart,
} from "recharts";
import { TopBar } from "@/components/layout/topbar";
import { useCurrency } from "@/lib/i18n/currency-context";
import { useLocale } from "@/lib/i18n/locale-context";
import { categories, chartPalette } from "@/lib/tokens";
import { exportCsv } from "@/lib/export-csv";
import type { Database } from "@/lib/supabase/types";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];

interface AnalyticsClientProps {
  monthTransactions: Transaction[];
  allTransactions: Transaction[];
  currentMonth: string;
}

const categoryIcons: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement> & { strokeWidth?: number }>> = {
  "food-dining": Utensils,
  "transportation": Car,
  "shopping": ShoppingBag,
  "bills-utilities": Zap,
  "entertainment": Music,
  "health-fitness": Heart,
  "cafe-restaurants": Coffee,
  "travel": Plane,
  "investments": TrendingUp,
  "income": DollarSign,
  "others": MoreHorizontal,
};

export function AnalyticsClient({ monthTransactions, allTransactions, currentMonth }: AnalyticsClientProps) {
  const { t, locale } = useLocale();
  const { format: money, symbol } = useCurrency();

  const handleExport = () => {
    const rows = monthTransactions.map((txn) => [
      new Date(txn.date).toISOString(),
      txn.merchant,
      categories[txn.category as keyof typeof categories]?.label || txn.category,
      txn.direction,
      Number(txn.amount),
      txn.status,
    ]);
    exportCsv(`analytics-${currentMonth}`, ["Date", "Merchant", "Category", "Direction", "Amount", "Status"], rows);
  };

  // KPI calculations
  const totalIncome = monthTransactions.filter((t) => t.direction === "income").reduce((s, t) => s + Number(t.amount), 0);
  const totalExpenses = monthTransactions.filter((t) => t.direction === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  // Previous month for real month-over-month deltas
  const [cy, cm] = currentMonth.split("-").map(Number);
  const prevDate = new Date(cy, cm - 2, 1);
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
  const prevTxns = allTransactions.filter((t) => t.date.startsWith(prevMonth));
  const prevIncome = prevTxns.filter((t) => t.direction === "income").reduce((s, t) => s + Number(t.amount), 0);
  const prevExpenses = prevTxns.filter((t) => t.direction === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const prevNet = prevIncome - prevExpenses;
  const pctChange = (cur: number, prev: number): number | undefined =>
    prev === 0 ? undefined : Math.round(((cur - prev) / Math.abs(prev)) * 1000) / 10;

  // Income vs Expenses daily chart data
  const dailyData = useMemo(() => {
    const days: Record<string, { date: string; income: number; expense: number }> = {};
    monthTransactions.forEach((t) => {
      const day = t.date.slice(0, 10);
      if (!days[day]) days[day] = { date: day, income: 0, expense: 0 };
      if (t.direction === "income") days[day].income += Number(t.amount);
      else days[day].expense += Number(t.amount);
    });
    return Object.values(days).sort((a, b) => a.date.localeCompare(b.date)).map((d) => ({
      ...d,
      label: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    }));
  }, [monthTransactions]);

  // Spending by category donut
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    monthTransactions.filter((t) => t.direction === "expense").forEach((t) => {
      map[t.category] = (map[t.category] || 0) + Number(t.amount);
    });
    return Object.entries(map)
      .map(([cat, amount]) => ({
        name: categories[cat as keyof typeof categories]?.label || cat,
        value: amount,
        color: categories[cat as keyof typeof categories]?.color || "#9CA3AF",
        pct: totalExpenses > 0 ? ((amount / totalExpenses) * 100).toFixed(1) : "0",
      }))
      .sort((a, b) => b.value - a.value);
  }, [monthTransactions, totalExpenses]);

  // Monthly spending bar chart (last 6 months)
  const monthlyData = useMemo(() => {
    const map: Record<string, number> = {};
    allTransactions.filter((t) => t.direction === "expense").forEach((t) => {
      const month = t.date.slice(0, 7);
      map[month] = (map[month] || 0) + Number(t.amount);
    });
    return Object.entries(map)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([month, amount]) => ({
        month: new Date(month + "-01").toLocaleDateString("en-US", { month: "short" }),
        amount,
        isCurrent: month === currentMonth,
      }));
  }, [allTransactions, currentMonth]);

  // Cash flow chart data
  const cashFlowData = useMemo(() => {
    const days: Record<string, { date: string; income: number; expenses: number; net: number }> = {};
    monthTransactions.forEach((t) => {
      const day = t.date.slice(0, 10);
      if (!days[day]) days[day] = { date: day, income: 0, expenses: 0, net: 0 };
      if (t.direction === "income") days[day].income += Number(t.amount);
      else days[day].expenses += Number(t.amount);
    });
    return Object.values(days).sort((a, b) => a.date.localeCompare(b.date)).map((d) => ({
      ...d,
      net: d.income - d.expenses,
      label: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    }));
  }, [monthTransactions]);

  // Top spending categories horizontal bars
  const topCategories = categoryData.slice(0, 5);
  const maxCatAmount = topCategories.length > 0 ? topCategories[0].value : 1;

  // Top merchants
  const topMerchants = useMemo(() => {
    const map: Record<string, { amount: number; category: string }> = {};
    monthTransactions.filter((t) => t.direction === "expense").forEach((t) => {
      if (!map[t.merchant]) map[t.merchant] = { amount: 0, category: t.category };
      map[t.merchant].amount += Number(t.amount);
    });
    return Object.entries(map)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [monthTransactions]);

  // Avg daily spend
  const daysInMonth = dailyData.length || 1;
  const avgDailySpend = totalExpenses / daysInMonth;

  // Real month-over-month trends
  const expenseTrend = pctChange(totalExpenses, prevExpenses); // signed % or undefined
  const prevDays = new Set(prevTxns.filter((t) => t.direction === "expense").map((t) => t.date.slice(0, 10))).size || 1;
  const avgDailyTrend = pctChange(avgDailySpend, prevExpenses / prevDays);
  const largestExpense = [...monthTransactions]
    .filter((t) => t.direction === "expense")
    .sort((a, b) => Number(b.amount) - Number(a.amount))[0];
  const topCategory = categoryData[0];

  const monthLabel = new Date(currentMonth + "-01").toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "long", year: "numeric" });

  return (
    <div className="min-h-screen">
      <TopBar
        title={t("analytics.title")}
        subtitle={t("analytics.subtitle")}
        showAddTransaction={false}
        actions={
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-1.5 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)]">
              <span>{monthLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </button>
            <button
              onClick={handleExport}
              className="press flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-4 text-sm font-medium"
            >
              <Download className="h-4 w-4" />
              {t("analytics.exportReport")}
            </button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-3 gap-2 md:gap-4">
          {([
            { label: t("analytics.totalExpenses"), value: totalExpenses, change: pctChange(totalExpenses, prevExpenses), icon: ArrowUpCircle, color: "#E74C3C", bg: "rgba(231,76,60,0.12)", up: false },
            { label: t("analytics.totalIncome"), value: totalIncome, change: pctChange(totalIncome, prevIncome), icon: ArrowDownCircle, color: "#00B894", bg: "rgba(0,184,148,0.12)", up: true },
            { label: t("analytics.netSavings"), value: netSavings, change: pctChange(netSavings, prevNet), icon: TrendingUp, color: "#3B82F6", bg: "rgba(59,130,246,0.12)", up: true },
          ] as const).map((c, i) => (
            <div key={i} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-3 md:p-4" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-start justify-between gap-1">
                <p className="text-[11px] md:text-sm text-[var(--text-muted)] leading-tight">{c.label}</p>
                <div className="flex h-7 w-7 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: c.bg }}>
                  <c.icon className="h-3.5 w-3.5 md:h-4 md:w-4" style={{ color: c.color }} strokeWidth={1.75} />
                </div>
              </div>
              <p className="mt-1.5 text-base md:text-2xl font-bold text-[var(--text-primary)] tabular-nums truncate">{money(c.value)}</p>
              {c.change !== undefined && (
                <p className={`mt-1 text-[10px] md:text-xs font-medium ${(c.up ? c.change >= 0 : c.change <= 0) ? "text-[var(--income)]" : "text-[var(--expense)]"}`}>
                  {c.change > 0 ? "+" : ""}{c.change}% <span className="hidden md:inline font-normal text-[var(--text-muted)]">{t("analytics.vsLastMonth")}</span>
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Row: Income vs Expenses + Spending by Category */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
          {/* Income vs Expenses Line Chart */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("analytics.incomeVsExpenses")}</h3>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
                    <span className="text-xs text-[var(--text-muted)]">{t("analytics.income")} {money(totalIncome, { minimumFractionDigits: 0 })}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E74C3C]" />
                    <span className="text-xs text-[var(--text-muted)]">{t("analytics.expenses")} {money(totalExpenses, { minimumFractionDigits: 0 })}</span>
                  </div>
                </div>
              </div>
              <button className="flex items-center gap-1 text-xs text-[var(--text-muted)] border border-[var(--border)] rounded-lg px-2.5 py-1">
                {t("analytics.daily")} <ChevronDown className="h-3 w-3" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={dailyData}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}K`} />
                <Tooltip contentStyle={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="income" stroke="#3B82F6" fill="rgba(59,130,246,0.1)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="expense" stroke="#E74C3C" fill="rgba(231,76,60,0.1)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Spending by Category Donut */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("analytics.spendingByCategory")}</h3>
            <div className="flex items-center gap-4">
              <div className="relative">
                <ResponsiveContainer width={150} height={150}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%" cy="50%"
                      innerRadius={45} outerRadius={70}
                      dataKey="value" strokeWidth={0}
                    >
                      {categoryData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-[var(--text-primary)]">{money(totalExpenses, { minimumFractionDigits: 0 })}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{t("analytics.totalExpenses")}</span>
                </div>
              </div>
              <div className="space-y-2 flex-1">
                {categoryData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2 text-xs">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-[var(--text-secondary)] flex-1">{item.name}</span>
                    <span className="text-[var(--text-muted)]">{item.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
            <button className="flex items-center gap-1 mt-4 text-sm font-medium text-[var(--primary)] hover:underline">
              {t("analytics.viewFullBreakdown")} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </button>
          </div>
        </div>

        {/* Row: Monthly Spending + Cash Flow + Top Spending Categories */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly Spending */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("analytics.monthlySpending")}</h3>
              <button className="flex items-center gap-1 text-xs text-[var(--text-muted)] border border-[var(--border)] rounded-lg px-2.5 py-1">
                {t("analytics.thisYear")} <ChevronDown className="h-3 w-3" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyData}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}K`} />
                <Tooltip contentStyle={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={56}>
                  {monthlyData.map((entry, i) => (
                    <Cell key={i} fill={entry.isCurrent ? "#6C5CE7" : "#E5E7EB"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Cash Flow */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("analytics.cashFlow")}</h3>
              <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#3B82F6]" /> {t("analytics.income")}</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#E74C3C]" /> {t("analytics.expenses")}</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#00B894]" /> {t("analytics.net")}</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={cashFlowData}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${symbol}${v}`} />
                <Tooltip contentStyle={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="income" fill="#3B82F6" radius={[2, 2, 0, 0]} barSize={8} />
                <Bar dataKey="expenses" fill="#E74C3C" radius={[2, 2, 0, 0]} barSize={8} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Top Spending Categories */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("analytics.topCategories")}</h3>
              <button className="flex items-center gap-1 text-xs text-[var(--text-muted)] border border-[var(--border)] rounded-lg px-2.5 py-1">
                {t("analytics.amount")} <ChevronDown className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-4">
              {topCategories.map((item) => {
                const catKey = Object.entries(categories).find(([, v]) => v.label === item.name)?.[0];
                const IconComp = catKey ? (categoryIcons[catKey] || MoreHorizontal) : MoreHorizontal;
                const barWidth = (item.value / maxCatAmount) * 100;

                return (
                  <div key={item.name} className="flex items-center gap-3">
                    <IconComp className="h-4 w-4 shrink-0" style={{ color: item.color }} strokeWidth={1.75} />
                    <span className="text-sm text-[var(--text-primary)] w-28 shrink-0">{item.name}</span>
                    <div className="flex-1 h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${barWidth}%`, backgroundColor: item.color }} />
                    </div>
                    <span className="text-sm font-semibold text-[var(--text-primary)] w-20 text-end">
                      {money(item.value)}
                    </span>
                  </div>
                );
              })}
            </div>
            <button className="flex items-center gap-1 mt-4 text-sm font-medium text-[var(--primary)] hover:underline">
              {t("analytics.viewAllCategories")} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </button>
          </div>
        </div>

        {/* Row: Top Merchants + Spending Trends + Financial Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top Merchants */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("analytics.topMerchants")}</h3>
              <button className="flex items-center gap-1 text-xs text-[var(--text-muted)] border border-[var(--border)] rounded-lg px-2.5 py-1">
                {t("common.thisMonth")} <ChevronDown className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-3">
              {topMerchants.map((m, i) => {
                const cat = categories[m.category as keyof typeof categories];
                return (
                  <div key={m.name} className="flex items-center gap-3">
                    <span className="text-sm font-medium text-[var(--text-muted)] w-4">{i + 1}</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--secondary)] text-xs font-bold text-[var(--text-primary)] shrink-0">
                      {m.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">{m.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">{cat?.label || m.category}</p>
                    </div>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {money(m.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
            <button className="flex items-center gap-1 mt-4 text-sm font-medium text-[var(--primary)] hover:underline">
              {t("analytics.viewAllMerchants")} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </button>
          </div>

          {/* Spending Trends */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("analytics.spendingTrends")}</h3>
              <button className="flex items-center gap-1 text-xs text-[var(--text-muted)] border border-[var(--border)] rounded-lg px-2.5 py-1">
                {t("common.thisMonth")} <ChevronDown className="h-3 w-3" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">{t("analytics.avgDailySpend")}</p>
                <p className="text-xl font-bold text-[var(--text-primary)]">{money(avgDailySpend)}</p>
                {avgDailyTrend !== undefined && (
                  <p className={`text-xs ${avgDailyTrend <= 0 ? "text-[var(--income)]" : "text-[var(--expense)]"}`}>
                    {t("analytics.vsLastMonthValue", { pct: `${avgDailyTrend > 0 ? "+" : ""}${avgDailyTrend}` })}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-[var(--secondary)] p-3">
                <p className="text-xs text-[var(--text-muted)]">{t("analytics.largestExpense")}</p>
                <p className="text-sm font-semibold text-[var(--text-primary)] mt-1">
                  {largestExpense?.merchant || "N/A"}
                </p>
                <p className="text-lg font-bold text-[var(--text-primary)]">
                  {money(Number(largestExpense?.amount || 0))}
                </p>
              </div>
            </div>
            <div className="rounded-lg bg-[var(--secondary)] p-3">
              <p className="text-sm text-[var(--text-secondary)]">
                {expenseTrend === undefined
                  ? t("analytics.expenseFlat")
                  : expenseTrend > 0
                  ? t("analytics.expenseUp", { pct: expenseTrend })
                  : t("analytics.expenseDown", { pct: Math.abs(expenseTrend) })}
              </p>
            </div>
          </div>

          {/* Financial Insights */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("analytics.financialInsights")}</h3>
            {monthTransactions.length > 0 ? (
              <div className="space-y-4">
                {topCategory && (
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0" style={{ backgroundColor: topCategory.color + "1A" }}>
                      <ArrowUpCircle className="h-4 w-4" style={{ color: topCategory.color }} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[var(--text-primary)]">{t("analytics.insightTopCat", { name: topCategory.name })}</p>
                      <p className="text-xs text-[var(--text-muted)]">{t("analytics.insightTopCatDesc", { pct: topCategory.pct })}</p>
                    </div>
                  </div>
                )}
                {largestExpense && (
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0" style={{ backgroundColor: "rgba(231,76,60,0.1)" }}>
                      <DollarSign className="h-4 w-4 text-[var(--expense)]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[var(--text-primary)]">{t("analytics.insightBiggest", { merchant: largestExpense.merchant })}</p>
                      <p className="text-xs text-[var(--text-muted)]">{t("analytics.insightBiggestDesc", { amount: money(Number(largestExpense.amount)) })}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0" style={{ backgroundColor: "rgba(0,184,148,0.1)" }}>
                    <Percent className="h-4 w-4 text-[var(--income)]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[var(--text-primary)]">{t("analytics.insightSavings", { rate: savingsRate })}</p>
                    <p className="text-xs text-[var(--text-muted)]">{t("analytics.insightSavingsDesc", { saved: money(netSavings), earned: money(totalIncome) })}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)] py-6 text-center">{t("common.noData")}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
