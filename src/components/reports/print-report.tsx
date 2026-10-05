"use client";

import { createPortal } from "react-dom";
import { useLocale } from "@/lib/i18n/locale-context";
import { useCurrency } from "@/lib/i18n/currency-context";
import { buildReportData, type CategoryLine } from "@/lib/report-data";
import type { Database } from "@/lib/supabase/types";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];

interface PrintReportProps {
  /** Report heading, e.g. "Expense Report". */
  title: string;
  /** Human period, e.g. "March 2026". */
  periodLabel: string;
  transactions: Transaction[];
}

type Styles = ReturnType<typeof makeStyles>;

function makeStyles(ar: boolean) {
  const start = ar ? ("right" as const) : ("left" as const);
  const end = ar ? ("left" as const) : ("right" as const);
  const th: React.CSSProperties = {
    textAlign: start,
    fontSize: 10,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    color: "#6b7280",
    borderBottom: "1px solid #d1d5db",
    padding: "6px 8px",
  };
  const td: React.CSSProperties = { fontSize: 11, padding: "6px 8px", borderBottom: "1px solid #f0f0f3" };
  return {
    end,
    th,
    td,
    numHead: { ...th, textAlign: end } as React.CSSProperties,
    num: { ...td, textAlign: end, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" } as React.CSSProperties,
    table: { width: "100%", borderCollapse: "collapse" } as React.CSSProperties,
    section: { marginBottom: 20, breakInside: "avoid" } as React.CSSProperties,
    h2: { fontSize: 13, fontWeight: 700, marginBottom: 6 } as React.CSSProperties,
  };
}

function CategoryTable({
  rows,
  s,
  labels,
  catName,
  money,
  totalLabel,
  total,
}: {
  rows: CategoryLine[];
  s: Styles;
  labels: { category: string; count: string; amount: string };
  catName: (c: CategoryLine) => string;
  money: (n: number) => string;
  totalLabel?: string;
  total?: number;
}) {
  return (
    <table style={s.table}>
      <thead>
        <tr>
          <th style={s.th}>{labels.category}</th>
          <th style={s.numHead}>{labels.count}</th>
          <th style={s.numHead}>{labels.amount}</th>
          <th style={s.numHead}>%</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((c) => (
          <tr key={c.key}>
            <td style={s.td}>{catName(c)}</td>
            <td style={s.num}>{c.count}</td>
            <td style={s.num}>{money(c.amount)}</td>
            <td style={s.num}>{c.pct.toFixed(1)}%</td>
          </tr>
        ))}
        {totalLabel && (
          <tr>
            <td style={{ ...s.td, fontWeight: 700 }}>{totalLabel}</td>
            <td style={{ ...s.num, fontWeight: 700 }}>{rows.reduce((acc, c) => acc + c.count, 0)}</td>
            <td style={{ ...s.num, fontWeight: 700 }}>{money(total || 0)}</td>
            <td style={{ ...s.num, fontWeight: 700 }}>100%</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

/**
 * The document that actually gets printed / saved as PDF.
 *
 * Hidden on screen and revealed only by the print stylesheet (globals.css), so
 * "Save as PDF" produces a real report instead of a screenshot of the app
 * chrome. Colors are hard-coded rather than themed: a PDF is always on white.
 */
export function PrintReport({ title, periodLabel, transactions }: PrintReportProps) {
  const { t, locale } = useLocale();
  const { format: money } = useCurrency();
  const d = buildReportData(transactions);
  const ar = locale === "ar";
  const s = makeStyles(ar);
  const catName = (c: CategoryLine) => (ar ? c.labelAr : c.label);
  const labels = { category: t("form.category"), count: t("archive.transactions"), amount: t("form.amount") };

  const generated = new Date().toLocaleDateString(ar ? "ar-EG" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  if (typeof document === "undefined") return null;

  const kpis = [
    { label: t("reports.totalIncome"), value: money(d.income), accent: "#00805c" },
    { label: t("reports.totalExpenses"), value: money(d.expenses), accent: "#b3261e" },
    { label: t("common.net"), value: money(d.net), accent: d.net >= 0 ? "#00805c" : "#b3261e" },
    { label: t("archive.savingsRate"), value: `${d.savingsRate}%`, accent: "#4b3fd1" },
  ];

  return createPortal(
    <div
      id="print-root"
      dir={ar ? "rtl" : "ltr"}
      style={{ fontFamily: "system-ui, -apple-system, sans-serif", color: "#111827", background: "#fff" }}
    >
      <header style={{ borderBottom: "2px solid #6C5CE7", paddingBottom: 12, marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
          <div>
            <p style={{ margin: 0, fontSize: 11, color: "#6C5CE7", fontWeight: 700, letterSpacing: "0.08em" }}>
              BUDGET TRACKER
            </p>
            <h1 style={{ fontSize: 22, fontWeight: 700, margin: "4px 0 0" }}>{title}</h1>
          </div>
          <div style={{ textAlign: s.end, fontSize: 11, color: "#6b7280" }}>
            <p style={{ margin: 0, fontWeight: 600, color: "#111827", fontSize: 13 }}>{periodLabel}</p>
            <p style={{ margin: "2px 0 0" }}>
              {t("reports.generatedOn")} {generated}
            </p>
            <p style={{ margin: "2px 0 0" }}>
              {d.count} {t("archive.transactions")}
            </p>
          </div>
        </div>
      </header>

      <section style={{ display: "flex", gap: 10, marginBottom: 20, breakInside: "avoid" }}>
        {kpis.map((k) => (
          <div key={k.label} style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 8, padding: "10px 12px" }}>
            <p style={{ margin: 0, fontSize: 10, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              {k.label}
            </p>
            <p style={{ margin: "4px 0 0", fontSize: 16, fontWeight: 700, color: k.accent, fontVariantNumeric: "tabular-nums" }}>
              {k.value}
            </p>
          </div>
        ))}
      </section>

      {d.count === 0 && <p style={{ fontSize: 12, color: "#6b7280" }}>{t("common.noData")}</p>}

      {d.expenseCategories.length > 0 && (
        <section style={s.section}>
          <h2 style={s.h2}>{t("analytics.spendingByCategory")}</h2>
          <CategoryTable
            rows={d.expenseCategories}
            s={s}
            labels={labels}
            catName={catName}
            money={money}
            totalLabel={t("reports.totalExpenses")}
            total={d.expenses}
          />
        </section>
      )}

      {d.incomeCategories.length > 0 && (
        <section style={s.section}>
          <h2 style={s.h2}>{t("reports.totalIncome")}</h2>
          <CategoryTable rows={d.incomeCategories} s={s} labels={labels} catName={catName} money={money} />
        </section>
      )}

      {d.top.length > 0 && (
        <section style={s.section}>
          <h2 style={s.h2}>{t("reports.topExpenses")}</h2>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>{t("form.date")}</th>
                <th style={s.th}>{t("form.merchant")}</th>
                <th style={s.th}>{t("form.category")}</th>
                <th style={s.numHead}>{t("form.amount")}</th>
              </tr>
            </thead>
            <tbody>
              {d.top.map((tx) => {
                const cat = d.expenseCategories.find((c) => c.key === tx.category);
                return (
                  <tr key={tx.id}>
                    <td style={s.td}>
                      {new Date(tx.date).toLocaleDateString(ar ? "ar-EG" : "en-US", { month: "short", day: "numeric" })}
                    </td>
                    <td style={s.td}>{tx.merchant}</td>
                    <td style={s.td}>{cat ? catName(cat) : tx.category}</td>
                    <td style={s.num}>{money(Number(tx.amount))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>,
    document.body
  );
}
