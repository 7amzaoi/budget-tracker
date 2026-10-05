"use client";

import { useMemo, useState } from "react";
import {
  FileText, TrendingUp, TrendingDown, DollarSign, Receipt,
  ArrowLeftRight, PieChart as PieIcon, FileSpreadsheet, Settings2,
  Download, FileDown, Hash,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { TopBar } from "@/components/layout/topbar";
import { StaggerGrid } from "@/components/motion/card-reveal";
import { useCurrency } from "@/lib/i18n/currency-context";
import { useLocale } from "@/lib/i18n/locale-context";
import { categories } from "@/lib/tokens";
import { exportCsv } from "@/lib/export-csv";
import { availableMonths, inMonth } from "@/lib/report-data";
import { PrintReport } from "@/components/reports/print-report";
import { cn } from "@/lib/utils";
import type { Database } from "@/lib/supabase/types";
import type { TranslationKey } from "@/lib/i18n/dictionaries";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];

type RangeKey = "thisMonth" | "lastMonth" | "thisYear" | "allTime";

const CHART_COLORS = ["#6C5CE7", "#3B82F6", "#00B894", "#F59E0B", "#E74C3C", "#8B7CF7"];

export function ReportsClient({ transactions }: { transactions: Transaction[] }) {
  const { t, locale } = useLocale();
  const { format: money, symbol } = useCurrency();
  const [range, setRange] = useState<RangeKey>("thisMonth");
  const [activeType, setActiveType] = useState("incomeStatement");
  // "" = use the range chips; otherwise an exact "YYYY-MM" that overrides them.
  const [month, setMonth] = useState("");
  const months = useMemo(() => availableMonths(transactions), [transactions]);

  const reportTypes: { id: string; titleKey: TranslationKey; descKey: TranslationKey; icon: typeof FileText }[] = [
    { id: "incomeStatement", titleKey: "reports.incomeStatement", descKey: "reports.incomeStatementDesc", icon: DollarSign },
    { id: "expenseReport", titleKey: "reports.expenseReport", descKey: "reports.expenseReportDesc", icon: Receipt },
    { id: "cashFlow", titleKey: "reports.cashFlow", descKey: "reports.cashFlowDesc", icon: ArrowLeftRight },
    { id: "categoryReport", titleKey: "reports.categoryReport", descKey: "reports.categoryReportDesc", icon: PieIcon },
    { id: "taxSummary", titleKey: "reports.taxSummary", descKey: "reports.taxSummaryDesc", icon: FileSpreadsheet },
    { id: "customReport", titleKey: "reports.customReport", descKey: "reports.customReportDesc", icon: Settings2 },
  ];

  const ranges: { id: RangeKey; labelKey: TranslationKey }[] = [
    { id: "thisMonth", labelKey: "reports.thisMonth" },
    { id: "lastMonth", labelKey: "reports.lastMonth" },
    { id: "thisYear", labelKey: "reports.thisYear" },
    { id: "allTime", labelKey: "reports.allTime" },
  ];

  // Filter transactions by range
  const filtered = useMemo(() => {
    if (month) return transactions.filter((tx) => inMonth(tx, month));
    const now = new Date();
    return transactions.filter((tx) => {
      const d = new Date(tx.date);
      if (range === "thisMonth") {
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      }
      if (range === "lastMonth") {
        const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return d.getFullYear() === lm.getFullYear() && d.getMonth() === lm.getMonth();
      }
      if (range === "thisYear") {
        return d.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [transactions, range, month]);

  const income = filtered.filter((t) => t.direction === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expenses = filtered.filter((t) => t.direction === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const net = income - expenses;

  // Chart data changes with the selected report type.
  const categoryData = useMemo(() => {
    // Cash flow: compare income vs expenses directly.
    if (activeType === "cashFlow") {
      return [
        { name: t("reports.totalIncome"), value: income },
        { name: t("reports.totalExpenses"), value: expenses },
      ].filter((d) => d.value > 0);
    }
    const wantIncome = activeType === "incomeStatement";
    const wantAll = activeType === "categoryReport" || activeType === "customReport";
    const map: Record<string, number> = {};
    filtered.forEach((tx) => {
      const isIncome = tx.direction === "income";
      if (!wantAll && (wantIncome ? !isIncome : isIncome)) return;
      map[tx.category] = (map[tx.category] || 0) + Number(tx.amount);
    });
    return Object.entries(map)
      .map(([cat, value]) => {
        const c = categories[cat as keyof typeof categories];
        return { name: (locale === "ar" ? c?.labelAr : c?.label) || cat, value };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [filtered, activeType, income, expenses, t, locale]);

  const monthLabel = (m: string) =>
    new Date(m + "-01").toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "long", year: "numeric" });
  const periodLabel = month
    ? monthLabel(month)
    : t(ranges.find((r) => r.id === range)!.labelKey);
  const reportTitle = t(reportTypes.find((r) => r.id === activeType)!.titleKey);

  const fmt = (n: number) => money(n);

  const handleExportCsv = () => {
    const rows = filtered.map((tx) => [
      new Date(tx.date).toISOString(),
      tx.merchant,
      categories[tx.category as keyof typeof categories]?.label || tx.category,
      tx.direction,
      Number(tx.amount),
      tx.status,
    ]);
    exportCsv(`report-${month || range}`, ["Date", "Merchant", "Category", "Direction", "Amount", "Status"], rows);
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") window.print();
  };

  return (
    <div className="min-h-screen">
      <TopBar
        title={t("reports.title")}
        subtitle={t("reports.subtitle")}
        showAddTransaction={false}
        actions={
          <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
            <button
              onClick={handleExportCsv}
              className="press flex items-center gap-1.5 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2.5 md:px-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <FileDown className="h-4 w-4" />
              <span className="hidden md:inline">{t("reports.downloadCsv")}</span>
            </button>
            <button
              onClick={handlePrint}
              className="press flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-2.5 md:px-4 text-sm font-medium"
            >
              <Download className="h-4 w-4" />
              <span className="hidden md:inline">{t("reports.downloadPdf")}</span>
            </button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Report Type Cards */}
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">{t("reports.reportTypes")}</h2>
          <StaggerGrid className="grid grid-cols-2 lg:grid-cols-3 gap-2 md:gap-4">
            {reportTypes.map((rt) => {
              const active = activeType === rt.id;
              return (
                <button
                  key={rt.id}
                  onClick={() => setActiveType(rt.id)}
                  className={cn(
                    "flex flex-col md:flex-row md:items-start gap-2 md:gap-3 rounded-xl border p-3 md:p-4 text-start transition-all",
                    active
                      ? "border-[var(--primary)] bg-[var(--accent)]/40 ring-1 ring-[var(--primary)]/30"
                      : "border-[var(--border)] bg-[var(--bg-card)] hover:border-[var(--primary)]/40"
                  )}
                  style={{ boxShadow: active ? undefined : "var(--shadow-card)" }}
                >
                  <div className={cn(
                    "flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-xl",
                    active ? "bg-[var(--primary)] text-white" : "bg-[var(--accent)] text-[var(--primary)]"
                  )}>
                    <rt.icon className="h-4 w-4 md:h-5 md:w-5" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[13px] md:text-sm font-semibold text-[var(--text-primary)] leading-tight">{t(rt.titleKey)}</h3>
                    <p className="hidden md:block text-xs text-[var(--text-muted)] mt-0.5">{t(rt.descKey)}</p>
                  </div>
                </button>
              );
            })}
          </StaggerGrid>
        </div>

        {/* Date Range Selector */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-[var(--text-secondary)] me-2">{t("reports.dateRange")}:</span>
          {ranges.map((r) => (
            <button
              key={r.id}
              onClick={() => { setRange(r.id); setMonth(""); }}
              className={cn(
                "h-8 rounded-lg px-3 text-sm font-medium transition-colors",
                !month && range === r.id
                  ? "bg-[var(--primary)] text-white"
                  : "border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {t(r.labelKey)}
            </button>
          ))}

          {/* Exact month overrides the range chips above */}
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className={cn(
              "h-8 rounded-lg border px-2 text-sm font-medium transition-colors",
              month
                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                : "border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
            )}
          >
            <option value="">{t("reports.allMonths")}</option>
            {months.map((m) => (
              <option key={m} value={m}>{monthLabel(m)}</option>
            ))}
          </select>
        </div>

        {/* Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          {/* Main preview */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[var(--primary)]" />
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  {t(reportTypes.find((r) => r.id === activeType)!.titleKey)}
                </h2>
              </div>
              <span className="text-xs text-[var(--text-muted)]">{t(ranges.find((r) => r.id === range)!.labelKey)}</span>
            </div>

            {/* Summary rows */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="rounded-lg bg-[var(--income)]/8 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="h-4 w-4 text-[var(--income)]" />
                  <span className="text-xs text-[var(--text-muted)]">{t("reports.totalIncome")}</span>
                </div>
                <p className="text-xl font-bold text-[var(--income)]">{fmt(income)}</p>
              </div>
              <div className="rounded-lg bg-[var(--expense)]/8 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingDown className="h-4 w-4 text-[var(--expense)]" />
                  <span className="text-xs text-[var(--text-muted)]">{t("reports.totalExpenses")}</span>
                </div>
                <p className="text-xl font-bold text-[var(--expense)]">{fmt(expenses)}</p>
              </div>
              <div className="rounded-lg bg-[var(--primary)]/8 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="h-4 w-4 text-[var(--primary)]" />
                  <span className="text-xs text-[var(--text-muted)]">{t("reports.netResult")}</span>
                </div>
                <p className={cn("text-xl font-bold", net >= 0 ? "text-[var(--income)]" : "text-[var(--expense)]")}>{fmt(net)}</p>
              </div>
            </div>

            {/* Category chart (force LTR — Recharts mis-places labels in RTL) */}
            {categoryData.length > 0 ? (
              <div dir="ltr">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={categoryData} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}K`} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: "var(--text-secondary)" }} axisLine={false} tickLine={false} width={130} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={(v) => fmt(Number(v))} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={18}>
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              </div>
            ) : (
              <div className="py-16 text-center">
                <FileText className="h-12 w-12 mx-auto text-[var(--text-muted)] mb-3" />
                <p className="text-sm text-[var(--text-muted)]">{t("common.noData")}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick summary */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("reports.summary")}</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><Hash className="h-4 w-4 text-[var(--text-muted)]" />{t("reports.transactionsCount")}</span>
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{filtered.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--text-secondary)]">{t("reports.totalIncome")}</span>
                  <span className="text-sm font-semibold text-[var(--income)]">{fmt(income)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--text-secondary)]">{t("reports.totalExpenses")}</span>
                  <span className="text-sm font-semibold text-[var(--expense)]">{fmt(expenses)}</span>
                </div>
                <div className="border-t border-[var(--border)] pt-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-primary)]">{t("reports.netResult")}</span>
                  <span className={cn("text-sm font-bold", net >= 0 ? "text-[var(--income)]" : "text-[var(--expense)]")}>{fmt(net)}</span>
                </div>
              </div>
            </div>

            {/* Top categories */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("reports.topCategories")}</h3>
              <div className="space-y-3">
                {categoryData.length > 0 ? categoryData.map((c, i) => (
                  <div key={c.name} className="flex items-center gap-3">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                    <span className="flex-1 text-sm text-[var(--text-secondary)] truncate">{c.name}</span>
                    <span className="text-sm font-medium text-[var(--text-primary)]">{fmt(c.value)}</span>
                  </div>
                )) : (
                  <p className="text-sm text-[var(--text-muted)]">{t("common.noData")}</p>
                )}
              </div>
            </div>

            {/* Export gradient card */}
            <div className="rounded-xl bg-gradient-to-br from-[var(--primary)] to-[#8B7CF7] p-5 text-white">
              <FileDown className="h-6 w-6 mb-2" />
              <h3 className="text-sm font-semibold mb-1">{t("reports.generate")}</h3>
              <p className="text-xs text-white/80 mb-4">{t("reports.subtitle")}</p>
              <button
                onClick={handlePrint}
                className="press w-full h-9 rounded-lg bg-white/15 hover:bg-white/25 text-sm font-medium transition-colors"
              >
                {t("reports.downloadPdf")}
              </button>
            </div>
          </div>
        </div>
      </div>

      <PrintReport title={reportTitle} periodLabel={periodLabel} transactions={filtered} />
    </div>
  );
}
