"use client";

import { useMemo } from "react";
import {
  Search, SlidersHorizontal, ArrowUpDown, Plus, Calendar, ChevronDown,
  Pencil, Info, ArrowRight, Lightbulb, AlertCircle, TrendingUp,
  Utensils, Car, ShoppingBag, Zap, Music, Heart, Coffee, Plane,
  DollarSign, MoreHorizontal,
} from "lucide-react";
import { TopBar } from "@/components/layout/topbar";
import { ProgressRing } from "@/components/shared/progress-ring";
import { StaggerGrid } from "@/components/motion/card-reveal";
import { AnimatedCounter } from "@/components/motion/animated-counter";
import { categories } from "@/lib/tokens";
import { cn } from "@/lib/utils";
import type { Database } from "@/lib/supabase/types";

type Budget = Database["public"]["Tables"]["budgets"]["Row"];
type Transaction = Database["public"]["Tables"]["transactions"]["Row"];

interface BudgetsClientProps {
  budgets: Budget[];
  transactions: Transaction[];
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

export function BudgetsClient({ budgets, transactions, currentMonth }: BudgetsClientProps) {
  // Calculate spent per category from transactions
  const spentByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + Number(t.amount);
    });
    return map;
  }, [transactions]);

  // Enrich budgets with spent data
  const enrichedBudgets = useMemo(() => {
    return budgets.map((b) => {
      const spent = spentByCategory[b.category] || 0;
      const limit = Number(b.monthly_limit);
      const remaining = limit - spent;
      const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      const status = pct >= 90 ? "Almost Reached" : pct >= 100 ? "Exceeded" : "On Track";
      return { ...b, spent, limit, remaining, pct, status };
    });
  }, [budgets, spentByCategory]);

  // Summary
  const totalBudget = enrichedBudgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = enrichedBudgets.reduce((s, b) => s + b.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const overallPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  // Top expenses by category
  const topExpenses = useMemo(() => {
    const arr = Object.entries(spentByCategory)
      .map(([cat, amount]) => ({ cat, amount, pct: totalSpent > 0 ? ((amount / totalSpent) * 100).toFixed(1) : "0" }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
    return arr;
  }, [spentByCategory, totalSpent]);

  // Budget insights
  const almostReached = enrichedBudgets.filter((b) => b.pct >= 80 && b.pct < 100);
  const savingsAmount = totalRemaining > 0 ? totalRemaining : 0;

  const monthLabel = new Date(currentMonth + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="min-h-screen">
      <TopBar
        title="Budgets"
        subtitle="Manage your budgets and track your spending"
        showAddTransaction={false}
        actions={
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-1.5 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors">
              <Calendar className="h-4 w-4" />
              {monthLabel}
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </button>
            <button className="flex items-center gap-1.5 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)]">
              <Search className="h-4 w-4" />
              Search budgets...
            </button>
            <button className="flex items-center gap-1.5 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)]">
              <SlidersHorizontal className="h-4 w-4" />
              Filter
            </button>
            <button className="flex items-center gap-1.5 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)]">
              <ArrowUpDown className="h-4 w-4" />
              Sort
            </button>
            <button className="flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-4 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors">
              <Plus className="h-4 w-4" />
              Add New Budget
            </button>
          </div>
        }
      />

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          {/* Main Content */}
          <div className="space-y-6">
            {/* Monthly Budget Summary */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-5">Monthly Budget Summary</h2>

              <div className="flex items-center gap-8">
                {/* Stats */}
                <div className="flex items-center gap-8 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]">
                      <DollarSign className="h-5 w-5 text-[var(--primary)]" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">Total Budget</p>
                      <p className="text-xl font-bold text-[var(--text-primary)]">
                        $<AnimatedCounter value={totalBudget} />
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(231,76,60,0.12)" }}>
                      <TrendingUp className="h-5 w-5 text-[var(--expense)]" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">Total Spent</p>
                      <p className="text-xl font-bold text-[var(--text-primary)]">
                        $<AnimatedCounter value={totalSpent} />
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(0,184,148,0.12)" }}>
                      <DollarSign className="h-5 w-5 text-[var(--income)]" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">Remaining</p>
                      <p className="text-xl font-bold text-[var(--text-primary)]">
                        $<AnimatedCounter value={totalRemaining > 0 ? totalRemaining : 0} />
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress Ring */}
                <ProgressRing value={overallPct} size={120} strokeWidth={10} color="var(--primary)">
                  <span className="text-2xl font-bold text-[var(--text-primary)]">{overallPct}%</span>
                  <span className="text-[10px] text-[var(--text-muted)]">of budget used</span>
                </ProgressRing>
              </div>

              {/* Progress bar */}
              <div className="mt-5">
                <div className="h-3 rounded-full bg-[var(--secondary)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--primary)] transition-all duration-700"
                    style={{ width: `${Math.min(overallPct, 100)}%` }}
                  />
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-sm text-[var(--text-muted)]">
                  <span>You&apos;ve spent {overallPct}% of your total budget</span>
                  <Info className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>

            {/* Budget Category Cards */}
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {enrichedBudgets.map((budget) => {
                const cat = categories[budget.category as keyof typeof categories];
                const IconComp = categoryIcons[budget.category] || MoreHorizontal;
                const color = cat?.color || "#9CA3AF";

                return (
                  <div
                    key={budget.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 hover:border-[var(--primary)]/30 transition-all"
                    style={{ boxShadow: "var(--shadow-card)" }}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-lg"
                          style={{ backgroundColor: color + "1A" }}
                        >
                          <IconComp className="h-5 w-5" style={{ color }} strokeWidth={1.75} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {cat?.label || budget.category}
                          </p>
                          <span
                            className={cn(
                              "text-xs font-medium",
                              budget.status === "Almost Reached"
                                ? "text-[var(--warning)]"
                                : budget.status === "Exceeded"
                                ? "text-[var(--expense)]"
                                : "text-[var(--income)]"
                            )}
                          >
                            {budget.status}
                          </span>
                        </div>
                      </div>
                      <button className="text-[var(--text-muted)] hover:text-[var(--text-secondary)]">
                        <Pencil className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Progress ring + stats */}
                    <div className="flex items-center gap-5">
                      <ProgressRing
                        value={budget.pct}
                        size={72}
                        strokeWidth={7}
                        color={budget.pct >= 90 ? "var(--warning)" : color}
                      >
                        <span className="text-sm font-bold text-[var(--text-primary)]">{budget.pct}%</span>
                      </ProgressRing>

                      <div className="space-y-1.5 flex-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-[var(--text-muted)]">Spent</span>
                          <span className="font-medium text-[var(--text-primary)]">
                            ${budget.spent.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[var(--text-muted)]">Budget</span>
                          <span className="font-medium text-[var(--text-primary)]">
                            ${budget.limit.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[var(--text-muted)]">Remaining</span>
                          <span className={cn(
                            "font-medium",
                            budget.remaining >= 0 ? "text-[var(--income)]" : "text-[var(--expense)]"
                          )}>
                            ${Math.abs(budget.remaining).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {enrichedBudgets.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-[var(--text-muted)]">
                  No budgets set for this month. Click &quot;Add New Budget&quot; to get started.
                </div>
              )}
            </StaggerGrid>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Most Expenses */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Most Expenses</h3>
                <button className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  This Month <ChevronDown className="h-3 w-3" />
                </button>
              </div>

              <div className="space-y-4">
                {topExpenses.map((item, i) => {
                  const cat = categories[item.cat as keyof typeof categories];
                  const IconComp = categoryIcons[item.cat] || MoreHorizontal;
                  const color = cat?.color || "#9CA3AF";

                  return (
                    <div key={item.cat} className="flex items-center gap-3">
                      <span className="text-sm font-medium text-[var(--text-muted)] w-4">{i + 1}</span>
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
                        style={{ backgroundColor: color + "1A" }}
                      >
                        <IconComp className="h-4 w-4" style={{ color }} strokeWidth={1.75} />
                      </div>
                      <span className="text-sm text-[var(--text-primary)] flex-1">{cat?.label || item.cat}</span>
                      <div className="text-end">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          ${item.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">{item.pct}%</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button className="flex items-center gap-1 mt-4 text-sm font-medium text-[var(--primary)] hover:underline">
                View full report <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Budget Insights */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Budget Insights</h3>
                <TrendingUp className="h-4 w-4 text-[var(--text-muted)]" />
              </div>

              <div className="space-y-4">
                {/* Good news */}
                {savingsAmount > 0 && (
                  <div className="rounded-lg bg-[var(--income)]/5 border border-[var(--income)]/10 p-3">
                    <div className="flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-[var(--income)] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">You&apos;re doing great!</p>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          You&apos;ve spent ${savingsAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })} less than your budget this month.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Almost reached warnings */}
                {almostReached.map((b) => {
                  const cat = categories[b.category as keyof typeof categories];
                  return (
                    <div key={b.id} className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-[var(--warning)] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">{cat?.label || b.category}</p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          You&apos;re ${Math.abs(b.remaining).toLocaleString("en-US", { minimumFractionDigits: 2 })} away from reaching your budget limit.
                        </p>
                        <button className="text-xs font-medium text-[var(--primary)] mt-1 hover:underline flex items-center gap-1">
                          View details <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Tip */}
                <div className="flex items-start gap-2">
                  <Lightbulb className="h-4 w-4 text-[var(--warning)] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">Tip</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Consider reviewing your spending habits to stay within budget limits.
                    </p>
                    <button className="text-xs font-medium text-[var(--primary)] mt-1 hover:underline flex items-center gap-1">
                      Review Budget <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
