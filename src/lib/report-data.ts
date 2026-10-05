import { categories } from "@/lib/tokens";
import type { Database } from "@/lib/supabase/types";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];

export interface CategoryLine {
  key: string;
  label: string;
  labelAr: string;
  amount: number;
  count: number;
  pct: number;
}

export interface ReportData {
  income: number;
  expenses: number;
  net: number;
  savingsRate: number;
  count: number;
  expenseCategories: CategoryLine[];
  incomeCategories: CategoryLine[];
  top: Transaction[];
}

/** "YYYY-MM" keys present in the data, newest first. */
export function availableMonths(txns: Transaction[]): string[] {
  return [...new Set(txns.map((t) => t.date.slice(0, 7)))].sort().reverse();
}

export const inMonth = (t: Transaction, month: string) => t.date.startsWith(month);

function groupByCategory(txns: Transaction[], total: number): CategoryLine[] {
  const map = new Map<string, { amount: number; count: number }>();
  for (const t of txns) {
    const cur = map.get(t.category) || { amount: 0, count: 0 };
    cur.amount += Number(t.amount);
    cur.count += 1;
    map.set(t.category, cur);
  }
  return [...map.entries()]
    .map(([key, v]) => {
      const cfg = categories[key as keyof typeof categories];
      return {
        key,
        label: cfg?.label || key,
        labelAr: cfg?.labelAr || key,
        amount: v.amount,
        count: v.count,
        pct: total > 0 ? (v.amount / total) * 100 : 0,
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

/** Everything a printed report needs, derived from one list of transactions. */
export function buildReportData(txns: Transaction[]): ReportData {
  const incomeTxns = txns.filter((t) => t.direction === "income");
  const expenseTxns = txns.filter((t) => t.direction === "expense");
  const income = incomeTxns.reduce((s, t) => s + Number(t.amount), 0);
  const expenses = expenseTxns.reduce((s, t) => s + Number(t.amount), 0);
  const net = income - expenses;

  return {
    income,
    expenses,
    net,
    savingsRate: income > 0 ? Math.round((net / income) * 100) : 0,
    count: txns.length,
    expenseCategories: groupByCategory(expenseTxns, expenses),
    incomeCategories: groupByCategory(incomeTxns, income),
    top: [...expenseTxns].sort((a, b) => Number(b.amount) - Number(a.amount)).slice(0, 10),
  };
}
