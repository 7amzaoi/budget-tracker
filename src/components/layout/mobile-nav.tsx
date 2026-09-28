"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ArrowLeftRight, PieChart, BarChart3, Menu, X, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { lockScroll } from "@/lib/scroll-lock";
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

// Apple's momentum projection (Designing Fluid Interfaces): where a flick lands.
const project = (v: number, decel = 0.998) => (v / 1000) * decel / (1 - decel);

export function MobileNav({ onSignOut }: { onSignOut?: () => void }) {
  const pathname = usePathname();
  const t = useT();
  const [open, setOpen] = useState(false);
  const active = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" || pathname === "/" : pathname.startsWith(href);

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {/* Bottom tab bar — frosted glass, content scrolls under, home-indicator safe area */}
      <nav className="glass fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t border-[var(--border)] pb-safe lg:hidden">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "press flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium",
              active(tab.href) ? "text-[var(--primary)]" : "text-[var(--text-muted)]"
            )}
          >
            <tab.icon className="h-5 w-5" strokeWidth={active(tab.href) ? 2 : 1.75} />
            {t(tab.labelKey)}
          </Link>
        ))}
        <button
          onClick={() => setOpen(true)}
          className="press flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[var(--text-muted)]"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
          {t("nav.more")}
        </button>
      </nav>

      {open && (
        <MoreSheet onClose={() => setOpen(false)} onSignOut={onSignOut} active={active} t={t} />
      )}
    </>,
    document.body
  );
}

function MoreSheet({
  onClose,
  onSignOut,
  active,
  t,
}: {
  onClose: () => void;
  onSignOut?: () => void;
  active: (href: string) => boolean;
  t: (k: Parameters<ReturnType<typeof useT>>[0]) => string;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ startY: 0, lastY: 0, lastT: 0, v: 0, active: false });

  // Ref-counted so an overlapping dialog can't leave the page frozen.
  useEffect(() => lockScroll(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const onPointerDown = (e: React.PointerEvent) => {
    const el = sheetRef.current;
    if (!el) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    el.style.transition = "none";
    drag.current = { startY: e.clientY, lastY: e.clientY, lastT: performance.now(), v: 0, active: true };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const el = sheetRef.current;
    if (!el || !drag.current.active) return;
    let dy = e.clientY - drag.current.startY;
    if (dy < 0) dy *= 0.3; // rubber-band when pulling up past the top
    el.style.transform = `translateY(${dy}px)`;
    const now = performance.now();
    const dt = now - drag.current.lastT;
    if (dt > 0) drag.current.v = ((e.clientY - drag.current.lastY) / dt) * 1000; // px/s
    drag.current.lastY = e.clientY;
    drag.current.lastT = now;
  };

  const onPointerUp = () => {
    const el = sheetRef.current;
    if (!el || !drag.current.active) return;
    drag.current.active = false;
    const h = el.offsetHeight;
    const tf = getComputedStyle(el).transform;
    const currentY = tf && tf !== "none" ? new DOMMatrix(tf).m42 : 0;
    const projected = currentY + project(drag.current.v); // where the flick is heading
    el.style.transition = "transform 0.4s var(--ease-ios)";
    if (projected > h * 0.4) {
      el.style.transform = "translateY(100%)";
      // Timer, not `transitionend` — a sheet already dragged to 100% fires no
      // transition, so the event would never arrive and the sheet would stick.
      setTimeout(onClose, 400);
    } else {
      el.style.transform = "translateY(0px)"; // snap home
    }
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 animate-in fade-in duration-200" />
      <div
        ref={sheetRef}
        className="glass animate-sheet-in absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-[var(--border)] px-4 pt-2 pb-[calc(2rem+env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grab handle + title = the drag zone (grid taps below stay tappable) */}
        <div
          className="cursor-grab touch-none pb-2 active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="mx-auto mt-1 h-1 w-9 rounded-full bg-[var(--text-muted)]/40" />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-base font-semibold text-[var(--text-primary)]">{t("nav.more")}</span>
            <button onClick={onClose} className="press p-1 text-[var(--text-muted)]" aria-label={t("form.cancel")}>
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {moreLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "press flex flex-col items-center gap-1.5 rounded-xl border border-[var(--border)] p-3 text-xs font-medium",
                active(item.href) ? "border-[var(--primary)] text-[var(--primary)]" : "text-[var(--text-secondary)]"
              )}
            >
              <item.icon className="h-5 w-5" strokeWidth={1.75} />
              {t(item.labelKey)}
            </Link>
          ))}
          {onSignOut && (
            <button
              onClick={() => { onClose(); onSignOut(); }}
              className="press flex flex-col items-center gap-1.5 rounded-xl border border-[var(--border)] p-3 text-xs font-medium text-[var(--expense)]"
            >
              <LogOut className="h-5 w-5" strokeWidth={1.75} />
              {t("common.signOut")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
