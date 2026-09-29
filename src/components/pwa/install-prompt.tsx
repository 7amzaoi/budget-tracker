"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { useT } from "@/lib/i18n/locale-context";

// The Chromium beforeinstallprompt event (not in lib.dom yet).
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "a2hs-dismissed";

export function InstallPrompt() {
  const t = useT();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [show, setShow] = useState(false);

  // Register the service worker. Chrome refuses to fire `beforeinstallprompt`
  // without one, so without this the install button never appears.
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  useEffect(() => {
    // Already installed, or the user dismissed it before → stay hidden.
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) return;
    try {
      if (localStorage.getItem(DISMISS_KEY)) return;
    } catch {}

    // iOS Safari has no beforeinstallprompt — show manual instructions instead.
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (ios) {
      setIsIOS(true);
      setShow(true);
      return;
    }

    const onPrompt = (e: Event) => {
      e.preventDefault(); // keep our own UI instead of Chrome's mini-infobar
      setDeferred(e as BeforeInstallPromptEvent);
      setShow(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const dismiss = () => {
    setShow(false);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    dismiss();
  };

  if (!show) return null;

  return (
    <div className="fixed inset-x-3 bottom-[calc(4rem+env(safe-area-inset-bottom)+0.75rem)] z-[60] lg:inset-x-auto lg:bottom-4 lg:end-4 lg:w-[360px]">
      <div className="glass flex items-start gap-3 rounded-2xl border border-[var(--border)] p-3.5 shadow-lg">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]">
          <Download className="h-5 w-5 text-[var(--primary)]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--text-primary)]">{t("install.title")}</p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t("install.body")}</p>
          {isIOS ? (
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)]">
              <Share className="h-4 w-4" /> {t("install.iosBody")}
            </div>
          ) : (
            <div className="mt-2.5 flex items-center gap-2">
              <button
                onClick={install}
                className="press h-8 rounded-lg bg-[var(--primary)] px-3 text-xs font-semibold text-white"
              >
                {t("install.button")}
              </button>
              <button onClick={dismiss} className="press h-8 rounded-lg px-3 text-xs font-medium text-[var(--text-secondary)]">
                {t("install.later")}
              </button>
            </div>
          )}
        </div>
        <button onClick={dismiss} className="press -m-1 p-1 text-[var(--text-muted)]" aria-label={t("install.later")}>
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
