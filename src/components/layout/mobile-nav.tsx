"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ArrowLeftRight, PieChart, BarChart3, Menu, X, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/locale-context";
import { mainNav, bottomNav } from "./sidebar";

const tabs = [
  { labelKey: "nav.dashboard", href: "/dashboard", icon: LayoutDashboard },
  { labelKey: "nav.transactions", href: "/transactions", icon: ArrowLeftRight },
  { labelKey: "nav.budgets", href: "/budgets", icon: PieChart },
  { labelKey: "nav.analytics", href: "/analytics", icon: BarChart3 },
] as const;

// Pages not on the bottom bar, surfaced in the "More" sheet.
const moreLinks = [...mainNav.filter((n) => !tabs.some((t) => t.href === n.href)), ...bottomNav];

export function MobileNav({ onSignOut }: { onSignOut?: () => void }) {
  const pathname = usePathname();
  const t = useT();
  const [open, setOpen] = useState(false);
  const active = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" || pathname === "/" : pathname.startsWith(href);

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {/* Bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t border-[var(--border)] bg-[var(--bg-card)] lg:hidden">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium",
              active(tab.href) ? "text-[var(--primary)]" : "text-[var(--text-muted)]"
            )}
          >
            <tab.icon className="h-5 w-5" strokeWidth={active(tab.href) ? 2 : 1.75} />
            {t(tab.labelKey)}
          </Link>
        ))}
        <button
          onClick={() => setOpen(true)}
          className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[var(--text-muted)]"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
          {t("nav.more")}
        </button>
      </nav>

      {/* More sheet */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/50 animate-in fade-in duration-200" />
          <div
            className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-[var(--border)] bg-[var(--bg-card)] p-4 pb-8 animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-base font-semibold text-[var(--text-primary)]">{t("nav.more")}</span>
              <button onClick={() => setOpen(false)} className="p-1 text-[var(--text-muted)]" aria-label={t("form.cancel")}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {moreLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-xl border border-[var(--border)] p-3 text-xs font-medium",
                    active(item.href) ? "border-[var(--primary)] text-[var(--primary)]" : "text-[var(--text-secondary)]"
                  )}
                >
                  <item.icon className="h-5 w-5" strokeWidth={1.75} />
                  {t(item.labelKey)}
                </Link>
              ))}
              {onSignOut && (
                <button
                  onClick={() => { setOpen(false); onSignOut(); }}
                  className="flex flex-col items-center gap-1.5 rounded-xl border border-[var(--border)] p-3 text-xs font-medium text-[var(--expense)]"
                >
                  <LogOut className="h-5 w-5" strokeWidth={1.75} />
                  {t("common.signOut")}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>,
    document.body
  );
}
