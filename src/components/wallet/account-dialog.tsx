"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { Field, TextInput, SelectInput, PrimaryButton, GhostButton } from "@/components/shared/form-fields";
import { useToast } from "@/components/ui/toast";
import { useLocale } from "@/lib/i18n/locale-context";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/types";

type Account = Database["public"]["Tables"]["accounts"]["Row"];
type AccountType = Account["type"];

interface AccountDialogProps {
  open: boolean;
  onClose: () => void;
  account?: Account | null;
  onSaved?: (row: Account) => void;
}

export function AccountDialog({ open, onClose, account, onSaved }: AccountDialogProps) {
  const { t } = useLocale();
  const toast = useToast();
  const router = useRouter();
  const supabase = createClient();
  const isEdit = !!account;

  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("checking");
  const [institution, setInstitution] = useState("");
  const [last4, setLast4] = useState("");
  const [balance, setBalance] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (account) {
      setName(account.name);
      setType(account.type);
      setInstitution(account.institution || "");
      setLast4(account.last4 || "");
      setBalance(String(account.balance));
    } else {
      setName("");
      setType("checking");
      setInstitution("");
      setLast4("");
      setBalance("");
    }
  }, [open, account]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const bal = parseFloat(balance);
    if (!name.trim() || isNaN(bal)) {
      toast(t("form.error"), "error");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        type,
        institution: institution.trim(),
        last4: last4.trim().slice(0, 4),
        balance: bal,
      };
      let row: Account | null = null;
      if (isEdit && account) {
        const { data, error } = await supabase.from("accounts").update(payload).eq("id", account.id).select().single();
        if (error) throw error;
        row = data;
        toast(t("form.updated"));
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("No user");
        const { data, error } = await supabase.from("accounts").insert({ ...payload, user_id: user.id }).select().single();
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
    <Modal open={open} onClose={onClose} title={isEdit ? t("form.editAccount") : t("form.addAccount")} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("form.accountName")}>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("form.accountType")}>
            <SelectInput value={type} onChange={(e) => setType(e.target.value as AccountType)}>
              <option value="checking">{t("form.typeChecking")}</option>
              <option value="savings">{t("form.typeSavings")}</option>
              <option value="credit_card">{t("form.typeCreditCard")}</option>
              <option value="cash">{t("form.typeCash")}</option>
              <option value="investment">{t("form.typeInvestment")}</option>
            </SelectInput>
          </Field>
          <Field label={t("form.balance")}>
            <TextInput type="number" step="0.01" value={balance} onChange={(e) => setBalance(e.target.value)} required />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("form.institution")}>
            <TextInput value={institution} onChange={(e) => setInstitution(e.target.value)} />
          </Field>
          <Field label={t("form.last4")}>
            <TextInput value={last4} onChange={(e) => setLast4(e.target.value.replace(/\D/g, ""))} maxLength={4} inputMode="numeric" />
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
