"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { Field, TextInput, SelectInput, TextareaInput, PrimaryButton, GhostButton } from "@/components/shared/form-fields";
import { useToast } from "@/components/ui/toast";
import { useLocale } from "@/lib/i18n/locale-context";
import { createClient } from "@/lib/supabase/client";
import { adjustAccountBalance, signedAmount } from "@/lib/account-balance";
import { categories } from "@/lib/tokens";
import { cn } from "@/lib/utils";
import type { Database } from "@/lib/supabase/types";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
type Account = Database["public"]["Tables"]["accounts"]["Row"];

interface TransactionDialogProps {
  open: boolean;
  onClose: () => void;
  /** When set, dialog is in edit mode. */
  transaction?: Transaction | null;
  /** Preselected direction for new transactions. */
  defaultDirection?: "income" | "expense";
  /** Optional accounts list; if omitted, fetched on open. */
  accounts?: Account[];
  /** If provided, called with the saved row for optimistic updates instead of router.refresh(). */
  onSaved?: (row: Transaction) => void;
}

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 16);
}

export function TransactionDialog({ open, onClose, transaction, defaultDirection = "expense", accounts: accountsProp, onSaved }: TransactionDialogProps) {
  const { t } = useLocale();
  const toast = useToast();
  const router = useRouter();
  const supabase = createClient();
  const isEdit = !!transaction;

  const [accounts, setAccounts] = useState<Account[]>(accountsProp || []);
  const [loading, setLoading] = useState(false);

  const [direction, setDirection] = useState<"income" | "expense">(defaultDirection);
  const [opType, setOpType] = useState<string>("");
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>("others");
  const [accountId, setAccountId] = useState<string>("");
  const [date, setDate] = useState(toLocalInput(new Date().toISOString()));
  const [status, setStatus] = useState<Transaction["status"]>("completed");
  const [notes, setNotes] = useState("");

  // Populate on open
  useEffect(() => {
    if (!open) return;
    setOpType("");
    if (transaction) {
      setDirection(transaction.direction);
      setMerchant(transaction.merchant);
      setAmount(String(transaction.amount));
      setCategory(transaction.category || "others");
      setAccountId(transaction.account_id || "");
      setDate(toLocalInput(transaction.date));
      setStatus(transaction.status);
      setNotes(transaction.notes || "");
    } else {
      setDirection(defaultDirection);
      setMerchant("");
      setAmount("");
      setCategory(defaultDirection === "income" ? "income" : "others");
      setAccountId("");
      setDate(toLocalInput(new Date().toISOString()));
      setStatus("completed");
      setNotes("");
    }
  }, [open, transaction, defaultDirection]);

  // Fetch accounts if not provided
  useEffect(() => {
    if (!open || accountsProp) return;
    supabase
      .from("accounts")
      .select("*")
      .order("created_at", { ascending: true })
      .then(({ data }) => setAccounts(data || []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, accountsProp]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!merchant.trim() || isNaN(amt) || amt <= 0) {
      toast(t("form.error"), "error");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        merchant: merchant.trim(),
        amount: amt,
        direction,
        category,
        account_id: accountId || null,
        date: new Date(date).toISOString(),
        status,
        notes: notes.trim(),
      };

      let row: Transaction | null = null;
      if (isEdit && transaction) {
        const { data, error } = await supabase.from("transactions").update(payload).eq("id", transaction.id).select().single();
        if (error) throw error;
        row = data;
        // Reverse the old effect on its account, then apply the new one.
        await adjustAccountBalance(supabase, transaction.account_id, -signedAmount(transaction.direction, Number(transaction.amount)));
        await adjustAccountBalance(supabase, payload.account_id, signedAmount(direction, amt));
        toast(t("form.updated"));
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("No user");
        const { data, error } = await supabase.from("transactions").insert({ ...payload, user_id: user.id }).select().single();
        if (error) throw error;
        row = data;
        await adjustAccountBalance(supabase, payload.account_id, signedAmount(direction, amt));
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
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? t("form.editTransaction") : t("form.addTransaction")}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Operation type (quick preset) */}
        <Field label={t("form.operationType")}>
          <SelectInput
            value={opType}
            onChange={(e) => {
              const v = e.target.value;
              setOpType(v);
              if (v === "receive") setDirection("income");
              else if (v === "send" || v === "transfer") setDirection("expense");
              else if (v === "pay") { setDirection("expense"); setCategory("bills-utilities"); }
            }}
          >
            <option value="">{t("form.none")}</option>
            <option value="receive">{t("wallet.receive")}</option>
            <option value="send">{t("wallet.sendMoney")}</option>
            <option value="transfer">{t("wallet.transfer")}</option>
            <option value="pay">{t("wallet.payBills")}</option>
          </SelectInput>
        </Field>

        {/* Direction toggle */}
        <div className="grid grid-cols-2 gap-2">
          {(["expense", "income"] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDirection(d)}
              className={cn(
                "press h-10 rounded-lg border text-sm font-medium transition-colors",
                direction === d
                  ? d === "income"
                    ? "border-[var(--income)] bg-[var(--income)]/10 text-[var(--income)]"
                    : "border-[var(--expense)] bg-[var(--expense)]/10 text-[var(--expense)]"
                  : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
              )}
            >
              {d === "income" ? t("form.income") : t("form.expense")}
            </button>
          ))}
        </div>

        <Field label={t("form.merchant")}>
          <TextInput value={merchant} onChange={(e) => setMerchant(e.target.value)} required autoFocus />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label={t("form.amount")}>
            <TextInput type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </Field>
          <Field label={t("form.category")}>
            <SelectInput value={category} onChange={(e) => setCategory(e.target.value)}>
              {Object.entries(categories).map(([key, cfg]) => (
                <option key={key} value={key}>{cfg.label}</option>
              ))}
            </SelectInput>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label={t("form.account")}>
            <SelectInput value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              <option value="">{t("form.none")}</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </SelectInput>
          </Field>
          <Field label={t("form.date")}>
            <TextInput type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} required />
          </Field>
        </div>

        <Field label={t("form.status")}>
          <SelectInput value={status} onChange={(e) => setStatus(e.target.value as Transaction["status"])}>
            <option value="completed">{t("form.statusCompleted")}</option>
            <option value="pending">{t("form.statusPending")}</option>
            <option value="failed">{t("form.statusFailed")}</option>
            <option value="cancelled">{t("form.statusCancelled")}</option>
          </SelectInput>
        </Field>

        <Field label={t("form.notes")}>
          <TextareaInput rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t("form.notesPlaceholder")} />
        </Field>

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
