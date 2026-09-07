"use client";

import { useMemo, useState } from "react";
import {
  Plus, MoreVertical, Calendar, DollarSign, TrendingUp, Target,
  ChevronDown, ArrowUp, Pencil, Trash2,
  Shield, Plane, Laptop, Car, GraduationCap, Home,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { TopBar } from "@/components/layout/topbar";
import { ProgressRing } from "@/components/shared/progress-ring";
import { AnimatedCounter } from "@/components/motion/animated-counter";
import { StaggerGrid } from "@/components/motion/card-reveal";
import { GoalDialog, ContributeDialog } from "@/components/goals/goal-dialogs";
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
import { goalColors } from "@/lib/tokens";
import type { Database } from "@/lib/supabase/types";

type Goal = Database["public"]["Tables"]["goals"]["Row"];
type GoalContribution = Database["public"]["Tables"]["goal_contributions"]["Row"];

interface GoalsClientProps {
  goals: Goal[];
  contributions: GoalContribution[];
}

const goalIcons: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement> & { strokeWidth?: number }>> = {
  "emergency-fund": Shield,
  "dream-vacation": Plane,
  "new-laptop": Laptop,
  "new-car": Car,
  "education": GraduationCap,
  "home-down-payment": Home,
};

export function GoalsClient({ goals, contributions }: GoalsClientProps) {
  const { t, locale } = useLocale();
  const { format: money, symbol } = useCurrency();
  const toast = useToast();
  const supabase = createClient();
  const { items: goalItems, upsert, remove } = useOptimisticList(goals);
  const { items: contribItems, upsert: addContrib } = useOptimisticList(contributions);
  const [addOpen, setAddOpen] = useState(false);
  const [editGoal, setEditGoal] = useState<Goal | null>(null);
  const [deleteGoal, setDeleteGoal] = useState<Goal | null>(null);
  const [contributeGoal, setContributeGoal] = useState<Goal | null>(null);

  const handleDelete = async () => {
    if (!deleteGoal) return;
    const target = deleteGoal;
    remove(target.id); // optimistic
    const { error } = await supabase.from("goals").delete().eq("id", target.id);
    if (error) {
      upsert(target); // rollback
      toast(t("form.error"), "error");
      return;
    }
    toast(t("form.deleted"));
  };

  // Enrich goals with progress
  const enrichedGoals = useMemo(() => {
    return goalItems.map((g, i) => {
      const current = Number(g.current_amount);
      const target = Number(g.target_amount);
      const pct = target > 0 ? Math.round((current / target) * 100) : 0;
      const color = goalColors[i % goalColors.length];
      const status: "onTrack" | "behind" | "justStarted" =
        pct >= 60 ? "onTrack" : pct >= 30 ? "behind" : "justStarted";
      return { ...g, current, target, pct, color, status };
    });
  }, [goalItems]);

  // Summary
  const totalSaved = enrichedGoals.reduce((s, g) => s + g.current, 0);
  const totalTarget = enrichedGoals.reduce((s, g) => s + g.target, 0);
  const overallPct = totalTarget > 0 ? ((totalSaved / totalTarget) * 100).toFixed(1) : "0";

  // Goals by progress donut
  const onTrack = enrichedGoals.filter((g) => g.status === "onTrack").length;
  const behind = enrichedGoals.filter((g) => g.status === "behind").length;
  const justStarted = enrichedGoals.filter((g) => g.status === "justStarted").length;
  const notStarted = enrichedGoals.filter((g) => g.pct === 0).length;

  const progressDonut = [
    { name: t("goals.statusOnTrack"), value: onTrack, color: "#00B894" },
    { name: t("goals.statusBehind"), value: behind, color: "#F59E0B" },
    { name: t("goals.statusJustStarted"), value: justStarted, color: "#E74C3C" },
    { name: t("goals.statusNotStarted"), value: notStarted || 1, color: "#9CA3AF" },
  ].filter((d) => d.value > 0);

  // Savings overview — real cumulative contributions over the last 6 months
  const savingsOverview = useMemo(() => {
    const now = new Date();
    const months: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    }
    const byMonth: Record<string, number> = {};
    contribItems.forEach((c) => {
      const m = c.contributed_at.slice(0, 7);
      byMonth[m] = (byMonth[m] || 0) + Number(c.amount);
    });
    let cumulative = 0;
    return months.map((m) => {
      cumulative += byMonth[m] || 0;
      return {
        month: new Date(m + "-01").toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "short" }),
        amount: Math.round(cumulative),
      };
    });
  }, [contribItems, locale]);

  // Recent activity from contributions
  const recentActivity = [...contribItems]
    .sort((a, b) => new Date(b.contributed_at).getTime() - new Date(a.contributed_at).getTime())
    .slice(0, 5)
    .map((c) => {
      const goal = goalItems.find((g) => g.id === c.goal_id);
    return {
      ...c,
      goalName: goal?.name || "—",
      goalIcon: goal?.name ? goal.name.toLowerCase().replace(/\s+/g, "-") : "",
    };
  });

  return (
    <div className="min-h-screen">
      <TopBar
        title={t("goals.title")}
        subtitle={t("goals.subtitle")}
        showAddTransaction={false}
        actions={
          <button
            onClick={() => setAddOpen(true)}
            className="press flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-4 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            {t("goals.addNew")}
          </button>
        }
      />

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          {/* Main Content */}
          <div className="space-y-6">
            {/* Overall Savings Summary */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-5">{t("goals.overallSummary")}</h2>
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">
                <div className="flex flex-wrap items-center gap-5 md:gap-8 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]">
                      <DollarSign className="h-5 w-5 text-[var(--primary)]" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">{t("goals.totalSaved")}</p>
                      <p className="text-xl font-bold text-[var(--text-primary)]">
                        <AnimatedCounter value={totalSaved} />
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(0,184,148,0.12)" }}>
                      <Target className="h-5 w-5 text-[var(--income)]" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">{t("goals.totalTarget")}</p>
                      <p className="text-xl font-bold text-[var(--text-primary)]">
                        <AnimatedCounter value={totalTarget} />
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(59,130,246,0.12)" }}>
                      <TrendingUp className="h-5 w-5 text-[var(--info)]" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">{t("goals.overallProgress")}</p>
                      <p className="text-xl font-bold text-[var(--text-primary)]">{overallPct}%</p>
                    </div>
                  </div>
                </div>

                <ProgressRing value={Number(overallPct)} size={110} strokeWidth={10} color="var(--primary)" className="shrink-0 self-center md:self-auto">
                  <span className="text-2xl font-bold text-[var(--text-primary)]">{Math.round(Number(overallPct))}%</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{t("goals.ofTotalGoal")}</span>
                </ProgressRing>
              </div>
            </div>

            {/* Goal Cards */}
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {enrichedGoals.map((goal) => {
                const iconKey = goal.name.toLowerCase().replace(/\s+/g, "-");
                const IconComp = goalIcons[iconKey] || Target;

                return (
                  <div
                    key={goal.id}
                    className="card-interactive rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 hover:border-[var(--primary)]/30"
                    style={{ boxShadow: "var(--shadow-card)" }}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-lg"
                          style={{ backgroundColor: goal.color + "1A" }}
                        >
                          <IconComp className="h-5 w-5" style={{ color: goal.color }} strokeWidth={1.75} />
                        </div>
                        <span className="text-sm font-semibold text-[var(--text-primary)]">{goal.name}</span>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] cursor-pointer">
                          <MoreVertical className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditGoal(goal)}>
                            <Pencil className="h-4 w-4" />
                            {t("form.edit")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setDeleteGoal(goal)} variant="destructive">
                            <Trash2 className="h-4 w-4" />
                            {t("form.delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Amount */}
                    <div className="mb-3">
                      <p className="text-2xl font-bold text-[var(--text-primary)]">
                        {money(goal.current)}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {t("goals.of")} {money(goal.target)}
                      </p>
                    </div>

                    {/* Progress bar */}
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex-1 h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${Math.min(goal.pct, 100)}%`, backgroundColor: goal.color }}
                        />
                      </div>
                      <span className="text-xs font-medium text-[var(--text-secondary)]">{goal.pct}%</span>
                    </div>

                    {/* Details */}
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{t("goals.targetDate")}</span>
                      </div>
                      <span>{t("goals.monthlyContribution")}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[var(--text-primary)]">
                        {goal.target_date ? new Date(goal.target_date).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "short", day: "numeric", year: "numeric" }) : t("goals.noDate")}
                      </span>
                      <span className="font-medium text-[var(--text-primary)]">
                        {money(Number(goal.monthly_contribution || 0))}
                      </span>
                    </div>

                    {/* Add Money Button */}
                    <button
                      onClick={() => setContributeGoal(goal)}
                      className="press mt-4 w-full flex items-center justify-center gap-1.5 h-9 rounded-lg border border-[var(--primary)]/20 text-[var(--primary)] text-sm font-medium hover:bg-[var(--accent)] transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      {t("goals.addMoney")}
                    </button>
                  </div>
                );
              })}

              {enrichedGoals.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-[var(--text-muted)]">
                  {t("goals.noGoals")}
                </div>
              )}
            </StaggerGrid>

            {/* Motivational Banner */}
            <div className="rounded-xl bg-gradient-to-r from-[var(--primary)] to-[#8B7CF7] p-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">{t("goals.bannerTitle")}</h3>
                <p className="text-sm text-white/80 mt-1">
                  {t("goals.bannerText")}
                </p>
              </div>
              <button
                onClick={() => enrichedGoals.length > 0 ? setContributeGoal(enrichedGoals[0]) : setAddOpen(true)}
                className="press shrink-0 flex items-center gap-1.5 h-10 rounded-lg bg-white text-[var(--primary)] px-5 text-sm font-semibold hover:bg-white/90 transition-colors"
              >
                {t("goals.makeContribution")}
              </button>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Savings Overview Chart */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("goals.savingsOverview")}</h3>
                <button className="flex items-center gap-1 text-xs text-[var(--text-muted)] border border-[var(--border)] rounded-lg px-2.5 py-1">
                  {t("goals.thisYear")} <ChevronDown className="h-3 w-3" />
                </button>
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={savingsOverview}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}K`} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="amount" stroke="#6C5CE7" strokeWidth={2} dot={{ r: 3, fill: "#6C5CE7" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Goals by Progress */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("goals.byProgress")}</h3>
              <div className="flex items-center gap-4">
                <ResponsiveContainer width={120} height={120}>
                  <PieChart>
                    <Pie data={progressDonut} cx="50%" cy="50%" innerRadius={35} outerRadius={55} dataKey="value" strokeWidth={0}>
                      {progressDonut.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {[
                    { label: t("goals.statusOnTrack"), count: onTrack, color: "#00B894" },
                    { label: t("goals.statusBehind"), count: behind, color: "#F59E0B" },
                    { label: t("goals.statusJustStarted"), count: justStarted, color: "#E74C3C" },
                    { label: t("goals.statusNotStarted"), count: notStarted, color: "#9CA3AF" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 text-xs">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-[var(--text-secondary)]">{item.label}</span>
                      <span className="text-[var(--text-muted)] ms-auto">{t("goals.goalsCount", { count: item.count })}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("goals.recentActivity")}</h3>
                <button className="text-xs font-medium text-[var(--primary)] hover:underline">{t("goals.viewAll")}</button>
              </div>
              <div className="space-y-3">
                {recentActivity.length > 0 ? recentActivity.map((activity) => {
                  const iconKey = activity.goalName.toLowerCase().replace(/\s+/g, "-");
                  const IconComp = goalIcons[iconKey] || Target;
                  return (
                    <div key={activity.id} className="flex items-start gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--income)]/10 shrink-0">
                        <ArrowUp className="h-4 w-4 text-[var(--income)]" />
                      </div>
                      <div>
                        <p className="text-sm text-[var(--text-primary)]">
                          {t("goals.youAdded", {
                            amount: money(Number(activity.amount)),
                            goal: activity.goalName,
                          })}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {new Date(activity.contributed_at).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </p>
                      </div>
                    </div>
                  );
                }) : (
                  <p className="text-sm text-[var(--text-muted)]">{t("goals.noActivity")}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <GoalDialog open={addOpen} onClose={() => setAddOpen(false)} onSaved={upsert} />
      <GoalDialog open={!!editGoal} onClose={() => setEditGoal(null)} goal={editGoal} onSaved={upsert} />
      <ContributeDialog
        open={!!contributeGoal}
        onClose={() => setContributeGoal(null)}
        goal={contributeGoal}
        onSaved={(g, c) => { upsert(g); if (c) addContrib(c); }}
      />
      <ConfirmDialog
        open={!!deleteGoal}
        onClose={() => setDeleteGoal(null)}
        onConfirm={handleDelete}
        title={t("form.deleteGoal")}
        message={t("form.deleteGoalConfirm")}
      />
    </div>
  );
}
