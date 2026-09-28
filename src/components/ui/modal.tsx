"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { lockScroll } from "@/lib/scroll-lock";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
};

// Apple momentum projection — where a flick lands.
const project = (v: number, d = 0.998) => (v / 1000) * d / (1 - d);

export function Modal({ open, onClose, title, description, children, footer, size = "md" }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ startY: 0, lastY: 0, lastT: 0, v: 0, active: false });

  // Scroll lock. Depends only on `open` — parents pass inline arrows for
  // onClose, so including it here would re-run this on every parent render.
  useEffect(() => {
    if (!open) return;
    return lockScroll();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  // Drag-to-dismiss — bound to the mobile grab handle only, so the form body
  // still scrolls and taps normally.
  const onPointerDown = (e: React.PointerEvent) => {
    const el = panelRef.current;
    if (!el) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    el.style.transition = "none";
    drag.current = { startY: e.clientY, lastY: e.clientY, lastT: performance.now(), v: 0, active: true };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const el = panelRef.current;
    if (!el || !drag.current.active) return;
    let dy = e.clientY - drag.current.startY;
    if (dy < 0) dy *= 0.3; // rubber-band pulling up
    el.style.transform = `translateY(${dy}px)`;
    const now = performance.now();
    const dt = now - drag.current.lastT;
    if (dt > 0) drag.current.v = ((e.clientY - drag.current.lastY) / dt) * 1000;
    drag.current.lastY = e.clientY;
    drag.current.lastT = now;
  };
  const onPointerUp = () => {
    const el = panelRef.current;
    if (!el || !drag.current.active) return;
    drag.current.active = false;
    const tf = getComputedStyle(el).transform;
    const currentY = tf && tf !== "none" ? new DOMMatrix(tf).m42 : 0;
    const projected = currentY + project(drag.current.v);
    el.style.transition = "transform 0.4s var(--ease-ios)";
    if (projected > el.offsetHeight * 0.4) {
      el.style.transform = "translateY(100%)";
      // Fire on a timer, not `transitionend`: if the sheet was already dragged
      // to 100% the value doesn't change, no transition runs, and the event
      // would never fire — leaving the dialog mounted and scroll locked.
      setTimeout(onClose, 400);
    } else {
      el.style.transform = "translateY(0px)";
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        className={`modal-panel relative w-full ${sizeMap[size]} rounded-t-2xl sm:rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-2xl`}
      >
        {/* Grab handle — mobile only, the drag zone */}
        <div
          className="sm:hidden touch-none cursor-grab pt-2.5 pb-1 active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="mx-auto h-1 w-9 rounded-full bg-[var(--text-muted)]/40" />
        </div>

        <div className="flex items-start justify-between gap-4 px-6 pt-3 sm:pt-5 pb-3 border-b border-[var(--border)]">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-[var(--text-muted)]">{description}</p>}
          </div>
          <button
            onClick={onClose}
            className="press flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--secondary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-4 max-h-[70vh] overflow-y-auto pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4">
          {children}
        </div>

        {footer && (
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-[var(--border)] pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
