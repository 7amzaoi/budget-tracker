"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search, SlidersHorizontal, ArrowUpDown, Plus, Calendar, ChevronDown,
  Pencil, Info, ArrowRight, Lightbulb, AlertCircle, TrendingUp,
  Utensils, Car, ShoppingBag, Zap, Music, Heart, Coffee, Plane,
  DollarSign, MoreHorizontal, MoreVertical, Trash2,
} from "lucide-react";
import { TopBar } from "@/components/layout/topbar";
import { ProgressRing } from "@/components/shared/progress-ring";
import { StaggerGrid } from "@/components/motion/card-reveal";
import { AnimatedCounter } from "@/components/motion/animated-counter";
import { BudgetDialog } from "@/components/budgets/budget-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n/locale-context";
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
  const { t, locale } = useLocale();
  const router = useRouter();
  const toast = useToast();
  const supabase = createClient();
  const [addOpen, setAddOpen] = useState(false);
  const [editBudget, setEditBudget] = useState<Budget | null>(null);
  const [deleteBudget, setDeleteBudget] = useState<Budget | null>(null);

  const handleDelete = async () => {
    if (!deleteBudget) return;
    const { error } = await supabase.from("budgets").delete().eq("id", deleteBudget.id);
    if (error) {
      toast(t("form.error"), "error");
      return;
    }
    toast(t("form.deleted"));
    router.refresh();
  };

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
      const status: "onTrack" | "almostReached" | "exceeded" =
        pct >= 100 ? "exceeded" : pct >= 90 ? "almostReached" : "onTrack";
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

  const monthLabel = new Date(currentMonth + "-01").toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "long", year: "numeric" });

  return (
    <div className="min-h-screen">
      <TopBar
        title={t("budgets.title")}
        subtitle={t("budgets.subtitle")}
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
              {t("budgets.searchBudgets")}
            </button>
            <button className="flex items-center gap-1.5 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)]">
              <SlidersHorizontal className="h-4 w-4" />
              {t("budgets.filter")}
            </button>
            <button className="flex items-center gap-1.5 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-secondary)]">
              <ArrowUpDown className="h-4 w-4" />
              {t("budgets.sort")}
            </button>
            <button
              onClick={() => setAddOpen(true)}
              className="press flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-4 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors"
            >
              <Plus className="h-4 w-4" />
              {t("budgets.addNew")}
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
              <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-5">{t("budgets.monthlySummary")}</h2>

              <div className="flex items-center gap-8">
                {/* Stats */}
                <div className="flex items-center gap-8 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]">
                      <DollarSign className="h-5 w-5 text-[var(--primary)]" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">{t("budgets.totalBudget")}</p>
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
                      <p className="text-xs text-[var(--text-muted)]">{t("budgets.totalSpent")}</p>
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
                      <p className="text-xs text-[var(--text-muted)]">{t("budgets.remaining")}</p>
                      <p className="text-xl font-bold text-[var(--text-primary)]">
                        $<AnimatedCounter value={totalRemaining > 0 ? totalRemaining : 0} />
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress Ring */}
                <ProgressRing value={overallPct} size={120} strokeWidth={10} color="var(--primary)">
                  <span className="text-2xl font-bold text-[var(--text-primary)]">{overallPct}%</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{t("budgets.ofBudgetUsed")}</span>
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
                  <span>{t("budgets.spentPercent", { pct: overallPct })}</span>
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
                    className="card-interactive rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 hover:border-[var(--primary)]/30"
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
                              budget.status === "almostReached"
                                ? "text-[var(--warning)]"
                                : budget.status === "exceeded"
                                ? "text-[var(--expense)]"
                                : "text-[var(--income)]"
                            )}
                          >
                            {budget.status === "almostReached"
                              ? t("budgets.statusAlmostReached")
                              : budget.status === "exceeded"
                              ? t("budgets.statusExceeded")
                              : t("budgets.statusOnTrack")}
                          </span>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] cursor-pointer">
                          <MoreVertical className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditBudget(budget)}>
                            <Pencil className="h-4 w-4" />
                            {t("form.edit")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setDeleteBudget(budget)} variant="destructive">
                            <Trash2 className="h-4 w-4" />
                            {t("form.delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
                          <span className="text-[var(--text-muted)]">{t("budgets.spent")}</span>
                          <span className="font-medium text-[var(--text-primary)]">
                            ${budget.spent.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[var(--text-muted)]">{t("budgets.budget")}</span>
                          <span className="font-medium text-[var(--text-primary)]">
                            ${budget.limit.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[var(--text-muted)]">{t("budgets.remaining")}</span>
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
                  {t("budgets.noBudgets")}
                </div>
              )}
            </StaggerGrid>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Most Expenses */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("budgets.mostExpenses")}</h3>
                <button className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  {t("common.thisMonth")} <ChevronDown className="h-3 w-3" />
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
                {t("budgets.viewFullReport")} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </button>
            </div>

            {/* Budget Insights */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("budgets.insights")}</h3>
                <TrendingUp className="h-4 w-4 text-[var(--text-muted)]" />
              </div>

              <div className="space-y-4">
                {/* Good news */}
                {savingsAmount > 0 && (
                  <div className="rounded-lg bg-[var(--income)]/5 border border-[var(--income)]/10 p-3">
                    <div className="flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-[var(--income)] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">{t("budgets.doingGreat")}</p>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          {t("budgets.spentLess", { amount: savingsAmount.toLocaleString("en-US", { minimumFractionDigits: 2 }) })}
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
                          {t("budgets.awayFromLimit", { amount: Math.abs(b.remaining).toLocaleString("en-US", { minimumFractionDigits: 2 }) })}
                        </p>
                        <button className="text-xs font-medium text-[var(--primary)] mt-1 hover:underline flex items-center gap-1">
                          {t("budgets.viewDetails")} <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Tip */}
                <div className="flex items-start gap-2">
                  <Lightbulb className="h-4 w-4 text-[var(--warning)] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{t("budgets.tip")}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {t("budgets.tipText")}
                    </p>
                    <button className="text-xs font-medium text-[var(--primary)] mt-1 hover:underline flex items-center gap-1">
                      {t("budgets.reviewBudget")} <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BudgetDialog open={addOpen} onClose={() => setAddOpen(false)} defaultMonth={currentMonth} />
      <BudgetDialog open={!!editBudget} onClose={() => setEditBudget(null)} budget={editBudget} defaultMonth={currentMonth} />
      <ConfirmDialog
        open={!!deleteBudget}
        onClose={() => setDeleteBudget(null)}
        onConfirm={handleDelete}
        title={t("form.deleteBudget")}
        message={t("form.deleteBudgetConfirm")}
      />
    </div>
  );
}
