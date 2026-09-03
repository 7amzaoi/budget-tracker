"use client";

import { Languages } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-context";

export function LanguageToggle() {
  const { locale, toggleLocale } = useLocale();

  return (
    <button
      onClick={toggleLocale}
      title={locale === "en" ? "التبديل إلى العربية" : "Switch to English"}
      className="press flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 h-9 text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
    >
      <Languages className="h-4 w-4" />
      <span>{locale === "en" ? "العربية" : "EN"}</span>
    </button>
  );
}
