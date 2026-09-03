"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Field, TextInput, PrimaryButton, GhostButton } from "@/components/shared/form-fields";
import { useToast } from "@/components/ui/toast";
import { useLocale } from "@/lib/i18n/locale-context";
import { createClient } from "@/lib/supabase/client";

interface ChangePasswordDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ChangePasswordDialog({ open, onClose }: ChangePasswordDialogProps) {
  const { t } = useLocale();
  const toast = useToast();
  const supabase = createClient();

  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) { setPw(""); setConfirm(""); }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) {
      toast(t("pw.tooShort"), "error");
      return;
    }
    if (pw !== confirm) {
      toast(t("pw.mismatch"), "error");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: pw });
      if (error) throw error;
      toast(t("pw.changed"));
      onClose();
    } catch {
      toast(t("form.error"), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t("pw.change")} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("pw.new")}>
          <TextInput type="password" value={pw} onChange={(e) => setPw(e.target.value)} required autoFocus autoComplete="new-password" />
        </Field>
        <Field label={t("pw.confirm")}>
          <TextInput type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
        </Field>
        <div className="flex items-center justify-end gap-2 pt-2">
          <GhostButton type="button" onClick={onClose} disabled={loading}>{t("form.cancel")}</GhostButton>
          <PrimaryButton type="submit" loading={loading}>{t("pw.change")}</PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
