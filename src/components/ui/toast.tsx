"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

type ToastKind = "success" | "error";
interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
}

interface ToastContextValue {
  toast: (message: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx.toast;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, kind: ToastKind = "success") => {
    // Light haptic on the outcome (no-op where unsupported, e.g. iOS Safari).
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(kind === "error" ? [25, 40, 25] : 15);
    }
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismiss = (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {typeof document !== "undefined" &&
        createPortal(
          <div className="fixed bottom-4 end-4 z-[200] flex flex-col gap-2">
            {toasts.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 shadow-lg animate-in slide-in-from-bottom-4 fade-in duration-300 min-w-[280px] max-w-sm"
              >
                {t.kind === "success" ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--income)]" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0 text-[var(--expense)]" />
                )}
                <span className="flex-1 text-sm text-[var(--text-primary)]">{t.message}</span>
                <button
                  onClick={() => dismiss(t.id)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label="Dismiss"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}
