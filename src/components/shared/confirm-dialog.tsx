"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { GhostButton } from "@/components/shared/form-fields";
import { useT } from "@/lib/i18n/locale-context";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  message: string;
  confirmLabel?: string;
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel }: ConfirmDialogProps) {
  const t = useT();
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <GhostButton onClick={onClose} disabled={loading}>
            {t("form.cancel")}
          </GhostButton>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="press inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[var(--expense)] px-5 text-sm font-medium text-white hover:bg-[var(--expense)]/90 transition-colors disabled:opacity-60"
          >
            {loading && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {confirmLabel || t("form.delete")}
          </button>
        </>
      }
    >
      <p className="text-sm text-[var(--text-secondary)]">{message}</p>
    </Modal>
  );
}
