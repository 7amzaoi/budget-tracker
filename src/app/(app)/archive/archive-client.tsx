"use client";

import { useMemo, useState } from "react";
import {
  Calendar, TrendingUp, TrendingDown, ChevronDown,
  Download, ArrowDownCircle, ArrowUpCircle, Percent, DollarSign,
  BarChart3, FileText, Search,
  FileDown,
  Printer,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line,
} from "recharts";
import { TopBar } from "@/components/layout/topbar";
import { StaggerGrid } from "@/components/motion/card-reveal";
import { useCurrency } from "@/lib/i18n/currency-context";
import { useLocale } from "@/lib/i18n/locale-context";
import { exportCsv } from "@/lib/export-csv";
import { inMonth } from "@/lib/report-data";
import { PrintReport } from "@/components/reports/print-report";
import { cn } from "@/lib/utils";
import type { Database } from "@/lib/supabase/types";

type Archive = Database["public"]["Tables"]["monthly_archives"]["Row"];
type Transaction = Database["public"]["Tables"]["transactions"]["Row"];

interface ArchiveClientProps {
  archives: Archive[];
  transactions: Transaction[];
}

export function ArchiveClient({ archives, transactions }: ArchiveClientProps) {
  const { t, locale } = useLocale();
  const { format: money, symbol } = useCurrency();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState("");
  // Month queued for printing; the print document renders it, then we clear it.
  const [printMonth, setPrintMonth] = useState<string | null>(null);

  // Generate monthly data from transactions if no archives exist
  const monthlyData = useMemo(() => {
    const map: Record<string, { income: number; expenses: number; txnCount: number }> = {};

    transactions.forEach((t) => {
      const month = t.date.slice(0, 7);
      if (!map[month]) map[month] = { income: 0, expenses: 0, txnCount: 0 };
      if (t.direction === "income") map[month].income += Number(t.amount);
      else map[month].expenses += Number(t.amount);
      map[month].txnCount++;
    });

    // Merge with archives
    archives.forEach((a) => {
      if (!map[a.month]) {
        map[a.month] = {
          income: Number(a.total_income),
          expenses: Number(a.total_expenses),
          txnCount: 0,
        };
      }
    });

    return Object.entries(map)
      .map(([month, data]) => ({
        month,
        ...data,
        net: data.income - data.expenses,
        savingsRate: data.income > 0 ? Math.round(((data.income - data.expenses) / data.income) * 100) : 0,
        label: new Date(month + "-01").toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "long", year: "numeric" }),
        shortLabel: new Date(month + "-01").toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "short" }),
      }))
      .sort((a, b) => b.month.localeCompare(a.month));
  }, [transactions, archives, locale]);

  // Filter by year and search
  const filteredData = monthlyData.filter((d) => {
    const year = parseInt(d.month.slice(0, 4));
    if (year !== selectedYear) return false;
    if (searchQuery && !d.label.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  // Yearly summary
  const yearData = monthlyData.filter((d) => parseInt(d.month.slice(0, 4)) === selectedYear);
  const yearIncome = yearData.reduce((s, d) => s + d.income, 0);
  const yearExpenses = yearData.reduce((s, d) => s + d.expenses, 0);
  const yearNet = yearIncome - yearExpenses;
  const yearSavingsRate = yearIncome > 0 ? Math.round((yearNet / yearIncome) * 100) : 0;

  // Chart data for the year
  const chartData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months.map((m, i) => {
      const monthStr = `${selectedYear}-${String(i + 1).padStart(2, "0")}`;
      const data = monthlyData.find((d) => d.month === monthStr);
      return {
        month: m,
        income: data?.income || 0,
        expenses: data?.expenses || 0,
        net: data?.net || 0,
      };
    });
  }, [selectedYear, monthlyData]);

  // Available years
  const years = [...new Set(monthlyData.map((d) => parseInt(d.month.slice(0, 4))))].sort((a, b) => b - a);
  if (years.length === 0) years.push(new Date().getFullYear());

  // Best/worst months
  const bestMonth = yearData.reduce((best, d) => d.net > (best?.net || -Infinity) ? d : best, yearData[0]);
  const worstMonth = yearData.reduce((worst, d) => d.net < (worst?.net || Infinity) ? d : worst, yearData[0]);

  // Export one month's transactions, not the whole year.
  const exportMonthCsv = (month: string) => {
    const rows = transactions
      .filter((tx) => inMonth(tx, month))
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((tx) => [tx.date, tx.merchant, tx.category, tx.direction, Number(tx.amount), tx.status]);
    exportCsv(`archive-${month}`, ["Date", "Merchant", "Category", "Direction", "Amount", "Status"], rows);
  };

  // Render the print document for this month, then open the print dialog once
  // React has committed it.
  const printMonthPdf = (month: string) => {
    setPrintMonth(month);
    setTimeout(() => {
      window.print();
      setPrintMonth(null);
    }, 100);
  };

  const handleExport = () => {
    const rows = [...yearData]
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((d) => [d.month, d.income, d.expenses, d.net, `${d.savingsRate}%`, d.txnCount]);
    exportCsv(`archive-${selectedYear}`, ["Month", "Income", "Expenses", "Net", "Savings Rate", "Transactions"], rows);
  };

  return (
    <div className="min-h-screen">
      <TopBar
        title={t("archive.title")}
        subtitle={t("archive.subtitle")}
        showAddTransaction={false}
        actions={
          <div className="flex items-center gap-1.5 md:gap-3">
            <div className="relative hidden md:block">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder={t("archive.searchMonths")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 w-48 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] ps-9 pe-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
              />
            </div>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)]"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <button
              onClick={handleExport}
              className="press flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-2.5 md:px-4 text-sm font-medium"
            >
              <Download className="h-4 w-4" />
              <span className="hidden md:inline">{t("archive.exportYear")}</span>
            </button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Yearly Summary Cards */}
        <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 md:p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center gap-2 md:gap-3 mb-3">
              <div className="flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--income)]/10">
                <ArrowDownCircle className="h-5 w-5 text-[var(--income)]" strokeWidth={1.75} />
              </div>
              <span className="truncate text-xs md:text-sm font-medium text-[var(--text-secondary)]">{t("archive.yearIncome")}</span>
            </div>
            <p className="text-xl md:text-2xl font-bold text-[var(--text-primary)] tabular-nums truncate">{money(yearIncome)}</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 md:p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center gap-2 md:gap-3 mb-3">
              <div className="flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--expense)]/10">
                <ArrowUpCircle className="h-5 w-5 text-[var(--expense)]" strokeWidth={1.75} />
              </div>
              <span className="truncate text-xs md:text-sm font-medium text-[var(--text-secondary)]">{t("archive.yearExpenses")}</span>
            </div>
            <p className="text-xl md:text-2xl font-bold text-[var(--text-primary)] tabular-nums truncate">{money(yearExpenses)}</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 md:p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center gap-2 md:gap-3 mb-3">
              <div className="flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--info)]/10">
                <DollarSign className="h-5 w-5 text-[var(--info)]" strokeWidth={1.75} />
              </div>
              <span className="truncate text-xs md:text-sm font-medium text-[var(--text-secondary)]">{t("archive.netSavings")}</span>
            </div>
            <p className={cn("text-xl md:text-2xl font-bold tabular-nums truncate", yearNet >= 0 ? "text-[var(--income)]" : "text-[var(--expense)]")}>
              {money(yearNet)}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 md:p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center gap-2 md:gap-3 mb-3">
              <div className="flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/10">
                <Percent className="h-5 w-5 text-[var(--primary)]" strokeWidth={1.75} />
              </div>
              <span className="truncate text-xs md:text-sm font-medium text-[var(--text-secondary)]">{t("archive.savingsRate")}</span>
            </div>
            <p className="text-xl md:text-2xl font-bold text-[var(--text-primary)] tabular-nums">{yearSavingsRate}%</p>
          </div>
        </StaggerGrid>

        {/* Year Chart */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">{selectedYear} {t("archive.overview")}</h2>
            <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#00B894]" /> {t("common.income")}</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#E74C3C]" /> {t("common.expenses")}</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}K`} />
              <Tooltip contentStyle={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="income" fill="#00B894" radius={[4, 4, 0, 0]} barSize={14} />
              <Bar dataKey="expenses" fill="#E74C3C" radius={[4, 4, 0, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          {/* Monthly Breakdown List */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("archive.monthlyBreakdown")}</h2>
            {filteredData.length > 0 ? filteredData.map((data) => (
              <div
                key={data.month}
                className="card-interactive rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 hover:border-[var(--primary)]/30 cursor-pointer"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]">
                      <Calendar className="h-6 w-6 text-[var(--primary)]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-[var(--text-primary)]">{data.label}</h3>
                      <p className="text-xs text-[var(--text-muted)]">{data.txnCount} {t("archive.transactions")}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:flex-nowrap md:gap-8">
                    <div className="text-start md:text-end">
                      <p className="text-xs text-[var(--text-muted)]">{t("common.income")}</p>
                      <p className="text-sm font-semibold text-[var(--income)]">
                        +{money(data.income)}
                      </p>
                    </div>
                    <div className="text-start md:text-end">
                      <p className="text-xs text-[var(--text-muted)]">{t("common.expenses")}</p>
                      <p className="text-sm font-semibold text-[var(--expense)]">
                        -{money(data.expenses)}
                      </p>
                    </div>
                    <div className="text-start md:text-end md:min-w-[100px]">
                      <p className="text-xs text-[var(--text-muted)]">{t("common.net")}</p>
                      <p className={cn(
                        "text-sm font-bold",
                        data.net >= 0 ? "text-[var(--income)]" : "text-[var(--expense)]"
                      )}>
                        {money(data.net)}
                      </p>
                    </div>
                    <div className="text-start md:text-end">
                      <p className="text-xs text-[var(--text-muted)]">{t("common.rate")}</p>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{data.savingsRate}%</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); exportMonthCsv(data.month); }}
                        title={`CSV — ${data.label}`}
                        aria-label={`CSV — ${data.label}`}
                        className="press flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        <FileDown className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); printMonthPdf(data.month); }}
                        title={`PDF — ${data.label}`}
                        aria-label={`PDF — ${data.label}`}
                        className="press flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] py-16 text-center">
                <FileText className="h-12 w-12 mx-auto text-[var(--text-muted)] mb-3" />
                <p className="text-sm text-[var(--text-muted)]">{t("archive.noData")} {selectedYear}</p>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Best/Worst Month */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("archive.highlights")}</h3>
              <div className="space-y-4">
                {bestMonth && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--income)]/10">
                      <TrendingUp className="h-4 w-4 text-[var(--income)]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-[var(--text-muted)]">{t("archive.bestMonth")}</p>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{bestMonth.shortLabel}</p>
                    </div>
                    <span className="text-sm font-bold text-[var(--income)]">
                      +{money(bestMonth.net)}
                    </span>
                  </div>
                )}
                {worstMonth && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--expense)]/10">
                      <TrendingDown className="h-4 w-4 text-[var(--expense)]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-[var(--text-muted)]">{t("archive.worstMonth")}</p>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{worstMonth.shortLabel}</p>
                    </div>
                    <span className="text-sm font-bold text-[var(--expense)]">
                      {money(worstMonth.net)}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--primary)]/10">
                    <BarChart3 className="h-4 w-4 text-[var(--primary)]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-[var(--text-muted)]">{t("archive.monthlyAverage")}</p>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{t("common.expenses")}</p>
                  </div>
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    {money(yearData.length > 0 ? yearExpenses / yearData.length : 0)}
                  </span>
                </div>
              </div>
            </div>

            {/* Savings Trend */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("archive.savingsTrend")}</h3>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={chartData.filter((d) => d.income > 0 || d.expenses > 0)}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${symbol}${v}`} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="net" stroke="#6C5CE7" strokeWidth={2} dot={{ r: 3, fill: "#6C5CE7" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Year Stats */}
            <div className="rounded-xl bg-gradient-to-br from-[var(--primary)] to-[#8B7CF7] p-5 text-white">
              <h3 className="text-sm font-semibold mb-3">{selectedYear} {t("archive.summary")}</h3>
              <div className="space-y-2 text-xs text-white/85">
                <div className="flex justify-between">
                  <span>{t("archive.totalTransactions")}</span>
                  <span className="font-medium text-white">{yearData.reduce((s, d) => s + d.txnCount, 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t("archive.monthsTracked")}</span>
                  <span className="font-medium text-white">{yearData.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t("archive.avgMonthlyIncome")}</span>
                  <span className="font-medium text-white">
                    {money(yearData.length > 0 ? yearIncome / yearData.length : 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t("archive.avgSavingsRate")}</span>
                  <span className="font-medium text-white">{yearSavingsRate}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {printMonth && (
        <PrintReport
          title={t("archive.monthlyBreakdown")}
          periodLabel={monthlyData.find((d) => d.month === printMonth)?.label || printMonth}
          transactions={transactions.filter((tx) => inMonth(tx, printMonth))}
        />
      )}
    </div>
  );
}
