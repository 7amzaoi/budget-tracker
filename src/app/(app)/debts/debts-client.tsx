"use client";

import { useMemo, useState } from "react";
import {
  Plus, MoreVertical, Calendar, DollarSign, TrendingDown, Percent,
  ArrowRight, ChevronDown, CreditCard, Banknote, Home, Car,
  GraduationCap, FileText, ArrowDown, AlertTriangle, CheckCircle2,
  Target, Zap, BarChart3, Pencil, Trash2,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie,
} from "recharts";
import { TopBar } from "@/components/layout/topbar";
import { KpiCard } from "@/components/shared/kpi-card";
import { ProgressRing } from "@/components/shared/progress-ring";
import { StaggerGrid } from "@/components/motion/card-reveal";
import { DebtDialog, PaymentDialog } from "@/components/debts/debt-dialogs";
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
import { useLocale } from "@/lib/i18n/locale-context";
import { debtTypes } from "@/lib/tokens";
import { cn } from "@/lib/utils";
import type { Database } from "@/lib/supabase/types";

type Debt = Database["public"]["Tables"]["debts"]["Row"];
type DebtPayment = Database["public"]["Tables"]["debt_payments"]["Row"];

interface DebtsClientProps {
  debts: Debt[];
  payments: DebtPayment[];
}

const debtIcons: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement> & { strokeWidth?: number }>> = {
  "credit-card": CreditCard,
  "personal-loan": Banknote,
  "mortgage": Home,
  "auto-loan": Car,
  "student-loan": GraduationCap,
  "other": FileText,
};

export function DebtsClient({ debts, payments }: DebtsClientProps) {
  const { t, locale } = useLocale();
  const toast = useToast();
  const supabase = createClient();
  const { items: debtItems, upsert, remove } = useOptimisticList(debts);
  const [addOpen, setAddOpen] = useState(false);
  const [editDebt, setEditDebt] = useState<Debt | null>(null);
  const [deleteDebt, setDeleteDebt] = useState<Debt | null>(null);
  const [payDebt, setPayDebt] = useState<Debt | null>(null);

  const handleDelete = async () => {
    if (!deleteDebt) return;
    const target = deleteDebt;
    remove(target.id); // optimistic
    const { error } = await supabase.from("debts").delete().eq("id", target.id);
    if (error) {
      upsert(target); // rollback
      toast(t("form.error"), "error");
      return;
    }
    toast(t("form.deleted"));
  };

  // Enrich debts
  const enrichedDebts = useMemo(() => {
    return debtItems.map((d) => {
      const original = Number(d.original_balance);
      const current = Number(d.current_balance);
      const paid = original - current;
      const pct = original > 0 ? Math.round((paid / original) * 100) : 0;
      const debtType = debtTypes[d.type as keyof typeof debtTypes];
      return { ...d, original, current, paid, pct, debtType };
    });
  }, [debtItems]);

  // Summary KPIs
  const totalDebt = enrichedDebts.reduce((s, d) => s + d.current, 0);
  const totalOriginal = enrichedDebts.reduce((s, d) => s + d.original, 0);
  const totalPaid = totalOriginal - totalDebt;
  const totalMinPayment = enrichedDebts.filter((d) => d.status === "active").reduce((s, d) => s + Number(d.minimum_payment), 0);
  const avgInterest = enrichedDebts.length > 0
    ? enrichedDebts.reduce((s, d) => s + Number(d.interest_rate), 0) / enrichedDebts.length
    : 0;
  const activeDebts = enrichedDebts.filter((d) => d.status === "active").length;
  const paidOffDebts = enrichedDebts.filter((d) => d.status === "paid_off").length;
  const overallPct = totalOriginal > 0 ? Math.round((totalPaid / totalOriginal) * 100) : 0;

  // Debt by type donut
  const debtByType = useMemo(() => {
    const map: Record<string, number> = {};
    enrichedDebts.forEach((d) => {
      const label = d.debtType?.label || d.type;
      map[label] = (map[label] || 0) + d.current;
    });
    return Object.entries(map).map(([name, value]) => {
      const typeKey = Object.entries(debtTypes).find(([, v]) => v.label === name)?.[0];
      return { name, value, color: typeKey ? debtTypes[typeKey as keyof typeof debtTypes].color : "#9CA3AF" };
    });
  }, [enrichedDebts]);

  // Monthly payment breakdown bar chart
  const paymentByDebt = useMemo(() => {
    return enrichedDebts.filter((d) => d.status === "active").map((d) => ({
      name: d.name.length > 12 ? d.name.slice(0, 12) + "..." : d.name,
      amount: Number(d.minimum_payment),
      color: d.debtType?.color || "#9CA3AF",
    }));
  }, [enrichedDebts]);

  // Recent payments with debt name
  const recentPayments = payments.slice(0, 6).map((p) => {
    const debt = debtItems.find((d) => d.id === p.debt_id);
    return { ...p, debtName: debt?.name || "—", debtType: debt?.type || "other" };
  });

  // Payoff strategy - sort by interest rate (avalanche) or balance (snowball)
  const avalancheOrder = [...enrichedDebts].filter((d) => d.status === "active").sort((a, b) => Number(b.interest_rate) - Number(a.interest_rate));
  const snowballOrder = [...enrichedDebts].filter((d) => d.status === "active").sort((a, b) => a.current - b.current);

  return (
    <div className="min-h-screen">
      <TopBar
        title={t("debts.title")}
        subtitle={t("debts.subtitle")}
        showAddTransaction={false}
        actions={
          <button
            onClick={() => setAddOpen(true)}
            className="press flex items-center gap-1.5 h-9 rounded-lg bg-[var(--primary)] text-white px-4 text-sm font-medium hover:bg-[var(--primary)]/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            {t("debts.addNew")}
          </button>
        }
      />

      <div className="p-6 space-y-6">
        {/* KPI Cards */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <KpiCard label={t("debts.totalDebt")} value={totalDebt} icon={TrendingDown} iconColor="#E74C3C" iconBg="rgba(231,76,60,0.12)" />
          <KpiCard label={t("debts.monthlyPayments")} value={totalMinPayment} icon={Calendar} iconColor="#3B82F6" iconBg="rgba(59,130,246,0.12)" />
          <KpiCard label={t("debts.interestRate")} value={Number(avgInterest.toFixed(1))} format="number" prefix="" suffix="%" icon={Percent} iconColor="#F59E0B" iconBg="rgba(245,158,11,0.12)" />
          <KpiCard label={t("debts.totalPaidOff")} value={totalPaid} icon={CheckCircle2} iconColor="#00B894" iconBg="rgba(0,184,148,0.12)" />
        </StaggerGrid>

        {/* Overall Progress Banner */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center gap-8">
            <ProgressRing value={overallPct} size={100} strokeWidth={9} color="var(--income)">
              <span className="text-xl font-bold text-[var(--text-primary)]">{overallPct}%</span>
              <span className="text-[9px] text-[var(--text-muted)]">{t("debts.paidOffShort")}</span>
            </ProgressRing>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("debts.payoffProgressTitle")}</h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                {t("debts.paidOfSentence", {
                  paid: totalPaid.toLocaleString("en-US", { minimumFractionDigits: 2 }),
                  total: totalOriginal.toLocaleString("en-US", { minimumFractionDigits: 2 }),
                })}
              </p>
              <div className="mt-3 h-3 rounded-full bg-[var(--secondary)] overflow-hidden max-w-xl">
                <div className="h-full rounded-full bg-[var(--income)] transition-all duration-700" style={{ width: `${overallPct}%` }} />
              </div>
              <div className="flex items-center gap-6 mt-3 text-xs text-[var(--text-muted)]">
                <span>{t("debts.activeDebts", { count: activeDebts })}</span>
                <span>{t("debts.paidOffCount", { count: paidOffDebts })}</span>
                <span className="text-[var(--income)]">{t("debts.paidSoFar", { amount: totalPaid.toLocaleString() })}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          {/* Main Content */}
          <div className="space-y-6">
            {/* Debt Cards */}
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {enrichedDebts.map((debt) => {
                const IconComp = debtIcons[debt.type] || FileText;
                const color = debt.debtType?.color || "#9CA3AF";
                const isActive = debt.status === "active";

                return (
                  <div
                    key={debt.id}
                    className={cn(
                      "card-interactive rounded-xl border bg-[var(--bg-card)] p-5",
                      isActive ? "border-[var(--border)] hover:border-[var(--primary)]/30" : "border-[var(--income)]/20 bg-[var(--income)]/3"
                    )}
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
                          <p className="text-sm font-semibold text-[var(--text-primary)]">{debt.name}</p>
                          <p className="text-xs text-[var(--text-muted)]">{debt.creditor}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "text-xs font-medium rounded-full px-2.5 py-0.5",
                          debt.status === "paid_off" ? "bg-[var(--income-bg)] text-[var(--income)]" :
                          debt.status === "delinquent" ? "bg-[var(--expense-bg)] text-[var(--expense)]" :
                          "bg-[var(--info-bg)] text-[var(--info)]"
                        )}>
                          {debt.status === "paid_off" ? t("debts.statusPaidOff") : debt.status === "delinquent" ? t("debts.statusOverdue") : t("debts.statusActive")}
                        </span>
                        <DropdownMenu>
                          <DropdownMenuTrigger className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] cursor-pointer">
                            <MoreVertical className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditDebt(debt)}>
                              <Pencil className="h-4 w-4" />
                              {t("form.edit")}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDeleteDebt(debt)} variant="destructive">
                              <Trash2 className="h-4 w-4" />
                              {t("form.delete")}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    {/* Balance + Progress */}
                    <div className="flex items-center gap-4 mb-4">
                      <ProgressRing value={debt.pct} size={64} strokeWidth={6} color={debt.status === "paid_off" ? "var(--income)" : color}>
                        <span className="text-xs font-bold text-[var(--text-primary)]">{debt.pct}%</span>
                      </ProgressRing>
                      <div className="flex-1 space-y-1.5">
                        <div className="flex justify-between text-sm">
                          <span className="text-[var(--text-muted)]">{t("debts.remaining")}</span>
                          <span className="font-semibold text-[var(--text-primary)]">
                            ${debt.current.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[var(--text-muted)]">{t("debts.original")}</span>
                          <span className="text-[var(--text-secondary)]">
                            ${debt.original.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[var(--text-muted)]">{t("debts.interest")}</span>
                          <span className="text-[var(--text-secondary)]">{Number(debt.interest_rate).toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                      <div className="text-xs text-[var(--text-muted)]">
                        <span>{t("debts.minPayment")}</span>
                        <span className="font-medium text-[var(--text-primary)]">
                          ${Number(debt.minimum_payment).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      {debt.due_day && (
                        <div className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {t("debts.dueDay", { day: debt.due_day })}
                        </div>
                      )}
                    </div>

                    {isActive && (
                      <button
                        onClick={() => setPayDebt(debt)}
                        className="press mt-3 w-full flex items-center justify-center gap-1.5 h-8 rounded-lg border border-[var(--primary)]/20 text-[var(--primary)] text-sm font-medium hover:bg-[var(--accent)] transition-colors"
                      >
                        <DollarSign className="h-3.5 w-3.5" />
                        {t("debts.makePayment")}
                      </button>
                    )}
                  </div>
                );
              })}

              {enrichedDebts.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-[var(--text-muted)]">
                  {t("debts.noDebts")}
                </div>
              )}
            </StaggerGrid>

            {/* Payoff Strategy */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t("debts.strategy")}</h2>
                  <p className="text-sm text-[var(--text-muted)] mt-0.5">{t("debts.strategyDesc")}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Avalanche Method */}
                <div className="rounded-lg border border-[var(--border)] p-4 hover:border-[var(--primary)]/30 transition-colors">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--expense)]/10">
                      <TrendingDown className="h-4 w-4 text-[var(--expense)]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t("debts.avalancheMethod")}</h3>
                      <p className="text-xs text-[var(--text-muted)]">{t("debts.avalancheDesc")}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {avalancheOrder.slice(0, 3).map((d, i) => (
                      <div key={d.id} className="flex items-center gap-2 text-xs">
                        <span className="text-[var(--text-muted)] w-4">{i + 1}.</span>
                        <span className="text-[var(--text-primary)] flex-1">{d.name}</span>
                        <span className="text-[var(--expense)] font-medium">{Number(d.interest_rate).toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Snowball Method */}
                <div className="rounded-lg border border-[var(--border)] p-4 hover:border-[var(--primary)]/30 transition-colors">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--info)]/10">
                      <Zap className="h-4 w-4 text-[var(--info)]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t("debts.snowballMethod")}</h3>
                      <p className="text-xs text-[var(--text-muted)]">{t("debts.snowballDesc")}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {snowballOrder.slice(0, 3).map((d, i) => (
                      <div key={d.id} className="flex items-center gap-2 text-xs">
                        <span className="text-[var(--text-muted)] w-4">{i + 1}.</span>
                        <span className="text-[var(--text-primary)] flex-1">{d.name}</span>
                        <span className="text-[var(--info)] font-medium">${d.current.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Debt Breakdown Donut */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("debts.breakdown")}</h3>
              <div className="flex flex-col items-center">
                <div className="relative">
                  <ResponsiveContainer width={160} height={160}>
                    <PieChart>
                      <Pie data={debtByType} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" strokeWidth={0}>
                        {debtByType.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-bold text-[var(--text-primary)]">${(totalDebt / 1000).toFixed(1)}K</span>
                    <span className="text-[10px] text-[var(--text-muted)]">{t("debts.total")}</span>
                  </div>
                </div>
                <div className="space-y-2 mt-3 w-full">
                  {debtByType.map((item) => (
                    <div key={item.name} className="flex items-center gap-2 text-xs">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-[var(--text-secondary)] flex-1">{item.name}</span>
                      <span className="font-medium text-[var(--text-primary)]">
                        ${item.value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Monthly Payment Distribution */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">{t("debts.monthlyPayments")}</h3>
              {paymentByDebt.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={paymentByDebt} layout="vertical">
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} width={80} />
                    <Tooltip contentStyle={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={16}>
                      {paymentByDebt.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-[var(--text-muted)] text-center py-6">{t("debts.noActiveDebts")}</p>
              )}
            </div>

            {/* Recent Payments */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{t("debts.recentPayments")}</h3>
                <button className="text-xs font-medium text-[var(--primary)] hover:underline">{t("debts.viewAll")}</button>
              </div>
              <div className="space-y-3">
                {recentPayments.length > 0 ? recentPayments.map((p) => {
                  const IconComp = debtIcons[p.debtType] || FileText;
                  const color = debtTypes[p.debtType as keyof typeof debtTypes]?.color || "#9CA3AF";
                  return (
                    <div key={p.id} className="flex items-center gap-3">
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
                        style={{ backgroundColor: color + "1A" }}
                      >
                        <IconComp className="h-4 w-4" style={{ color }} strokeWidth={1.75} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--text-primary)] truncate">{p.debtName}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {new Date(p.paid_at).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "short", day: "numeric" })}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[var(--income)]">
                        -${Number(p.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  );
                }) : (
                  <p className="text-sm text-[var(--text-muted)] text-center py-4">{t("debts.noPayments")}</p>
                )}
              </div>
            </div>

            {/* Quick Tips */}
            <div className="rounded-xl bg-gradient-to-br from-[var(--primary)] to-[#8B7CF7] p-5 text-white">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4" />
                <h3 className="text-sm font-semibold">{t("debts.tips")}</h3>
              </div>
              <ul className="space-y-1.5 text-xs text-white/85">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0" />
                  {t("debts.tip1")}
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0" />
                  {t("debts.tip2")}
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0" />
                  {t("debts.tip3")}
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0" />
                  {t("debts.tip4")}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <DebtDialog open={addOpen} onClose={() => setAddOpen(false)} onSaved={upsert} />
      <DebtDialog open={!!editDebt} onClose={() => setEditDebt(null)} debt={editDebt} onSaved={upsert} />
      <PaymentDialog open={!!payDebt} onClose={() => setPayDebt(null)} debt={payDebt} onSaved={upsert} />
      <ConfirmDialog
        open={!!deleteDebt}
        onClose={() => setDeleteDebt(null)}
        onConfirm={handleDelete}
        title={t("form.deleteDebt")}
        message={t("form.deleteDebtConfirm")}
      />
    </div>
  );
}
