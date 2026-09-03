"use client";

import { useMemo } from "react";
import {
  Plus, MoreVertical, Calendar, DollarSign, TrendingUp, Target,
  ArrowRight, ChevronDown, ArrowUp,
  Shield, Plane, Laptop, Car, GraduationCap, Home,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { TopBar } from "@/components/layout/topbar";
import { ProgressRing } from "@/components/shared/progress-ring";
import { AnimatedCounter } from "@/components/motion/animated-counter";
import { StaggerGrid } from "@/components/motion/card-reveal";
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
  // Enrich goals with progress
  const enrichedGoals = useMemo(() => {
    return goals.map((g, i) => {
      const current = Number(g.current_amount);
      const target = Number(g.target_amount);
      const pct = target > 0 ? Math.round((current / target) * 100) : 0;
      const color = goalColors[i % goalColors.length];
      const status: "onTrack" | "behind" | "justStarted" =
        pct >= 60 ? "onTrack" : pct >= 30 ? "behind" : "justStarted";
      return { ...g, current, target, pct, color, status };
    });
  }, [goals]);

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

  // Savings overview mock line chart data (monthly)
  const savingsOverview = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May"];
    let cumulative = 0;
    return months.map((m, i) => {
      cumulative += totalSaved / months.length + (i * 500);
      return { month: m, amount: Math.round(cumulative) };
    });
  }, [totalSaved]);

  // Recent activity from contributions
  const recentActivity = contributions.slice(0, 5).map((c) => {
    const goal = goals.find((g) => g.id === c.goal_id);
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
          <button className="flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-4 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors">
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
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-8 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]">
                      <DollarSign className="h-5 w-5 text-[var(--primary)]" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">{t("goals.totalSaved")}</p>
                      <p className="text-xl font-bold text-[var(--text-primary)]">
                        $<AnimatedCounter value={totalSaved} />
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
                        $<AnimatedCounter value={totalTarget} />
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

                <ProgressRing value={Number(overallPct)} size={110} strokeWidth={10} color="var(--primary)">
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
                      <button className="text-[var(--text-muted)] hover:text-[var(--text-secondary)]">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Amount */}
                    <div className="mb-3">
                      <p className="text-2xl font-bold text-[var(--text-primary)]">
                        ${goal.current.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {t("goals.of")} ${goal.target.toLocaleString("en-US", { minimumFractionDigits: 2 })}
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
                        ${Number(goal.monthly_contribution || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    {/* Add Money Button */}
                    <button className="mt-4 w-full flex items-center justify-center gap-1.5 h-9 rounded-lg border border-[var(--primary)]/20 text-[var(--primary)] text-sm font-medium hover:bg-[var(--accent)] transition-colors">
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
              <button className="shrink-0 flex items-center gap-1.5 h-10 rounded-lg bg-white text-[var(--primary)] px-5 text-sm font-semibold hover:bg-white/90 transition-colors">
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
                  <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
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
                            amount: `$${Number(activity.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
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
    </div>
  );
}
