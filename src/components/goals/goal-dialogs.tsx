"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { Field, TextInput, PrimaryButton, GhostButton } from "@/components/shared/form-fields";
import { useToast } from "@/components/ui/toast";
import { useLocale } from "@/lib/i18n/locale-context";
import { createClient } from "@/lib/supabase/client";
import { goalColors } from "@/lib/tokens";
import type { Database } from "@/lib/supabase/types";

type Goal = Database["public"]["Tables"]["goals"]["Row"];
type GoalContribution = Database["public"]["Tables"]["goal_contributions"]["Row"];

interface GoalDialogProps {
  open: boolean;
  onClose: () => void;
  goal?: Goal | null;
  onSaved?: (row: Goal) => void;
}

export function GoalDialog({ open, onClose, goal, onSaved }: GoalDialogProps) {
  const { t } = useLocale();
  const toast = useToast();
  const router = useRouter();
  const supabase = createClient();
  const isEdit = !!goal;

  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [current, setCurrent] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [monthly, setMonthly] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (goal) {
      setName(goal.name);
      setTarget(String(goal.target_amount));
      setCurrent(String(goal.current_amount));
      setTargetDate(goal.target_date ? goal.target_date.slice(0, 10) : "");
      setMonthly(String(goal.monthly_contribution || ""));
    } else {
      setName("");
      setTarget("");
      setCurrent("0");
      setTargetDate("");
      setMonthly("");
    }
  }, [open, goal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tgt = parseFloat(target);
    if (!name.trim() || isNaN(tgt) || tgt <= 0) {
      toast(t("form.error"), "error");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        target_amount: tgt,
        current_amount: parseFloat(current) || 0,
        target_date: targetDate || null,
        monthly_contribution: parseFloat(monthly) || 0,
      };
      let row: Goal | null = null;
      if (isEdit && goal) {
        const { data, error } = await supabase.from("goals").update(payload).eq("id", goal.id).select().single();
        if (error) throw error;
        row = data;
        toast(t("form.updated"));
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("No user");
        const { data, error } = await supabase.from("goals").insert({
          ...payload,
          user_id: user.id,
          color: goalColors[Math.floor(Math.random() * goalColors.length)],
          icon: "Target",
        }).select().single();
        if (error) throw error;
        row = data;
        toast(t("form.created"));
      }
      onClose();
      if (onSaved && row) onSaved(row);
      else router.refresh();
    } catch {
      toast(t("form.error"), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? t("form.editGoal") : t("form.addGoal")} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("form.goalName")}>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("form.targetAmount")}>
            <TextInput type="number" step="0.01" min="0" value={target} onChange={(e) => setTarget(e.target.value)} required />
          </Field>
          <Field label={t("form.currentAmount")}>
            <TextInput type="number" step="0.01" min="0" value={current} onChange={(e) => setCurrent(e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("form.targetDate")}>
            <TextInput type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
          </Field>
          <Field label={t("form.monthlyContribution")}>
            <TextInput type="number" step="0.01" min="0" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
          </Field>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <GhostButton type="button" onClick={onClose} disabled={loading}>{t("form.cancel")}</GhostButton>
          <PrimaryButton type="submit" loading={loading}>{isEdit ? t("form.saveChanges") : t("form.add")}</PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}

interface ContributeDialogProps {
  open: boolean;
  onClose: () => void;
  goal: Goal | null;
  onSaved?: (goal: Goal, contribution?: GoalContribution) => void;
}

export function ContributeDialog({ open, onClose, goal, onSaved }: ContributeDialogProps) {
  const { t } = useLocale();
  const toast = useToast();
  const router = useRouter();
  const supabase = createClient();

  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) setAmount("");
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal) return;
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      toast(t("form.error"), "error");
      return;
    }
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user");
      const { data: contribution, error: cErr } = await supabase.from("goal_contributions").insert({
        goal_id: goal.id,
        user_id: user.id,
        amount: amt,
      }).select().single();
      if (cErr) throw cErr;
      const { data: updated, error: gErr } = await supabase
        .from("goals")
        .update({ current_amount: Number(goal.current_amount) + amt })
        .eq("id", goal.id)
        .select()
        .single();
      if (gErr) throw gErr;
      toast(t("form.saved"));
      onClose();
      if (onSaved && updated) onSaved(updated, contribution ?? undefined);
      else router.refresh();
    } catch {
      toast(t("form.error"), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={goal ? t("form.contributeTo", { name: goal.name }) : t("form.contribute")}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("form.contributionAmount")}>
          <TextInput type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} required autoFocus />
        </Field>
        <div className="flex items-center justify-end gap-2 pt-2">
          <GhostButton type="button" onClick={onClose} disabled={loading}>{t("form.cancel")}</GhostButton>
          <PrimaryButton type="submit" loading={loading}>{t("form.contribute")}</PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
