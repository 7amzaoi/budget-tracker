"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { Field, TextInput, SelectInput, PrimaryButton, GhostButton } from "@/components/shared/form-fields";
import { useToast } from "@/components/ui/toast";
import { useLocale } from "@/lib/i18n/locale-context";
import { createClient } from "@/lib/supabase/client";
import { debtTypes } from "@/lib/tokens";
import type { Database } from "@/lib/supabase/types";

type Debt = Database["public"]["Tables"]["debts"]["Row"];
type DebtType = Debt["type"];

interface DebtDialogProps {
  open: boolean;
  onClose: () => void;
  debt?: Debt | null;
  onSaved?: (row: Debt) => void;
}

export function DebtDialog({ open, onClose, debt, onSaved }: DebtDialogProps) {
  const { t } = useLocale();
  const toast = useToast();
  const router = useRouter();
  const supabase = createClient();
  const isEdit = !!debt;

  const [name, setName] = useState("");
  const [type, setType] = useState<DebtType>("credit-card");
  const [creditor, setCreditor] = useState("");
  const [original, setOriginal] = useState("");
  const [current, setCurrent] = useState("");
  const [rate, setRate] = useState("");
  const [minPayment, setMinPayment] = useState("");
  const [dueDay, setDueDay] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (debt) {
      setName(debt.name);
      setType(debt.type);
      setCreditor(debt.creditor || "");
      setOriginal(String(debt.original_balance));
      setCurrent(String(debt.current_balance));
      setRate(String(debt.interest_rate));
      setMinPayment(String(debt.minimum_payment));
      setDueDay(debt.due_day ? String(debt.due_day) : "");
    } else {
      setName("");
      setType("credit-card");
      setCreditor("");
      setOriginal("");
      setCurrent("");
      setRate("");
      setMinPayment("");
      setDueDay("");
    }
  }, [open, debt]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const orig = parseFloat(original);
    const curr = parseFloat(current);
    if (!name.trim() || isNaN(orig) || orig <= 0 || isNaN(curr) || curr < 0) {
      toast(t("form.error"), "error");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        type,
        creditor: creditor.trim(),
        original_balance: orig,
        current_balance: curr,
        interest_rate: parseFloat(rate) || 0,
        minimum_payment: parseFloat(minPayment) || 0,
        due_day: dueDay ? parseInt(dueDay) : null,
        status: (curr <= 0 ? "paid_off" : "active") as Debt["status"],
      };
      let row: Debt | null = null;
      if (isEdit && debt) {
        const { data, error } = await supabase.from("debts").update(payload).eq("id", debt.id).select().single();
        if (error) throw error;
        row = data;
        toast(t("form.updated"));
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("No user");
        const { data, error } = await supabase.from("debts").insert({ ...payload, user_id: user.id }).select().single();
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
    <Modal open={open} onClose={onClose} title={isEdit ? t("form.editDebt") : t("form.addDebt")} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("form.debtName")}>
            <TextInput value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
          </Field>
          <Field label={t("form.type")}>
            <SelectInput value={type} onChange={(e) => setType(e.target.value as DebtType)}>
              {Object.entries(debtTypes).map(([key, cfg]) => (
                <option key={key} value={key}>{cfg.label}</option>
              ))}
            </SelectInput>
          </Field>
        </div>
        <Field label={t("form.creditor")}>
          <TextInput value={creditor} onChange={(e) => setCreditor(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("form.originalBalance")}>
            <TextInput type="number" step="0.01" min="0" value={original} onChange={(e) => setOriginal(e.target.value)} required />
          </Field>
          <Field label={t("form.currentBalance")}>
            <TextInput type="number" step="0.01" min="0" value={current} onChange={(e) => setCurrent(e.target.value)} required />
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label={t("form.interestRate")}>
            <TextInput type="number" step="0.01" min="0" value={rate} onChange={(e) => setRate(e.target.value)} />
          </Field>
          <Field label={t("form.minimumPayment")}>
            <TextInput type="number" step="0.01" min="0" value={minPayment} onChange={(e) => setMinPayment(e.target.value)} />
          </Field>
          <Field label={t("form.dueDay")}>
            <TextInput type="number" min="1" max="31" value={dueDay} onChange={(e) => setDueDay(e.target.value)} />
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

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  debt: Debt | null;
  onSaved?: (row: Debt) => void;
}

export function PaymentDialog({ open, onClose, debt, onSaved }: PaymentDialogProps) {
  const { t } = useLocale();
  const toast = useToast();
  const router = useRouter();
  const supabase = createClient();

  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && debt) setAmount(String(debt.minimum_payment || ""));
  }, [open, debt]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!debt) return;
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      toast(t("form.error"), "error");
      return;
    }
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user");
      const { error: pErr } = await supabase.from("debt_payments").insert({
        debt_id: debt.id,
        user_id: user.id,
        amount: amt,
      });
      if (pErr) throw pErr;
      const newBalance = Math.max(0, Number(debt.current_balance) - amt);
      const { data: updated, error: dErr } = await supabase
        .from("debts")
        .update({ current_balance: newBalance, status: newBalance <= 0 ? "paid_off" : "active" })
        .eq("id", debt.id)
        .select()
        .single();
      if (dErr) throw dErr;
      toast(t("form.saved"));
      onClose();
      if (onSaved && updated) onSaved(updated);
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
      title={debt ? t("form.paymentToward", { name: debt.name }) : t("form.makePayment")}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("form.paymentAmount")}>
          <TextInput type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} required autoFocus />
        </Field>
        <div className="flex items-center justify-end gap-2 pt-2">
          <GhostButton type="button" onClick={onClose} disabled={loading}>{t("form.cancel")}</GhostButton>
          <PrimaryButton type="submit" loading={loading}>{t("form.makePayment")}</PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
