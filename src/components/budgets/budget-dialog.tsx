"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { Field, TextInput, SelectInput, PrimaryButton, GhostButton } from "@/components/shared/form-fields";
import { useToast } from "@/components/ui/toast";
import { useLocale } from "@/lib/i18n/locale-context";
import { createClient } from "@/lib/supabase/client";
import { categories } from "@/lib/tokens";
import type { Database } from "@/lib/supabase/types";

type Budget = Database["public"]["Tables"]["budgets"]["Row"];

interface BudgetDialogProps {
  open: boolean;
  onClose: () => void;
  budget?: Budget | null;
  defaultMonth: string; // "YYYY-MM"
  onSaved?: (row: Budget) => void;
}

export function BudgetDialog({ open, onClose, budget, defaultMonth, onSaved }: BudgetDialogProps) {
  const { t } = useLocale();
  const toast = useToast();
  const router = useRouter();
  const supabase = createClient();
  const isEdit = !!budget;

  const [category, setCategory] = useState("food-dining");
  const [limit, setLimit] = useState("");
  const [month, setMonth] = useState(defaultMonth);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (budget) {
      setCategory(budget.category);
      setLimit(String(budget.monthly_limit));
      setMonth(budget.month);
    } else {
      setCategory("food-dining");
      setLimit("");
      setMonth(defaultMonth);
    }
  }, [open, budget, defaultMonth]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const lim = parseFloat(limit);
    if (isNaN(lim) || lim <= 0) {
      toast(t("form.error"), "error");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        category,
        monthly_limit: lim,
        month,
        icon: categories[category as keyof typeof categories]?.icon || "MoreHorizontal",
      };
      let row: Budget | null = null;
      if (isEdit && budget) {
        const { data, error } = await supabase.from("budgets").update(payload).eq("id", budget.id).select().single();
        if (error) throw error;
        row = data;
        toast(t("form.updated"));
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("No user");
        const { data, error } = await supabase.from("budgets").insert({ ...payload, user_id: user.id }).select().single();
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
    <Modal open={open} onClose={onClose} title={isEdit ? t("form.editBudget") : t("form.addBudget")} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("form.category")}>
          <SelectInput value={category} onChange={(e) => setCategory(e.target.value)} disabled={isEdit}>
            {Object.entries(categories).map(([key, cfg]) => (
              <option key={key} value={key}>{cfg.label}</option>
            ))}
          </SelectInput>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label={t("form.monthlyLimit")}>
            <TextInput type="number" step="0.01" min="0" value={limit} onChange={(e) => setLimit(e.target.value)} required autoFocus />
          </Field>
          <Field label={t("form.month")}>
            <TextInput type="month" value={month} onChange={(e) => setMonth(e.target.value)} required />
          </Field>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <GhostButton type="button" onClick={onClose} disabled={loading}>
            {t("form.cancel")}
          </GhostButton>
          <PrimaryButton type="submit" loading={loading}>
            {isEdit ? t("form.saveChanges") : t("form.add")}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
