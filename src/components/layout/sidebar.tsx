"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/locale-context";
import type { TranslationKey } from "@/lib/i18n/dictionaries";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  PieChart,
  Target,
  BarChart3,
  FileText,
  CreditCard,
  Archive,
  Settings,
  HelpCircle,
  ChevronDown,
  LogOut,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const mainNav: { labelKey: TranslationKey; href: string; icon: typeof LayoutDashboard }[] = [
  { labelKey: "nav.dashboard", href: "/dashboard", icon: LayoutDashboard },
  { labelKey: "nav.transactions", href: "/transactions", icon: ArrowLeftRight },
  { labelKey: "nav.wallet", href: "/wallet", icon: Wallet },
  { labelKey: "nav.budgets", href: "/budgets", icon: PieChart },
  { labelKey: "nav.goals", href: "/goals", icon: Target },
  { labelKey: "nav.analytics", href: "/analytics", icon: BarChart3 },
  { labelKey: "nav.reports", href: "/reports", icon: FileText },
  { labelKey: "nav.debts", href: "/debts", icon: CreditCard },
  { labelKey: "nav.archive", href: "/archive", icon: Archive },
];

export const bottomNav: { labelKey: TranslationKey; href: string; icon: typeof Settings }[] = [
  { labelKey: "nav.settings", href: "/settings", icon: Settings },
  { labelKey: "nav.help", href: "/help", icon: HelpCircle },
];

interface SidebarProps {
  user?: {
    full_name: string;
    email: string;
    avatar_url?: string | null;
  };
  onSignOut?: () => void;
}

export function Sidebar({ user, onSignOut }: SidebarProps) {
  const pathname = usePathname();
  const t = useT();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      gsap.set(el.children, { opacity: 1, clearProps: "transform" });
      return;
    }
    const tween = gsap.fromTo(
      el.children,
      { opacity: 0, x: -12 },
      { opacity: 1, x: 0, duration: 0.35, stagger: 0.04, ease: "power2.out", delay: 0.1,
        clearProps: "transform" }
    );
    return () => {
      tween.kill();
    };
  }, []);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard" || pathname === "/";
    return pathname.startsWith(href);
  };

  const initials = user?.full_name
    ? user.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <aside className="fixed inset-y-0 start-0 z-40 hidden w-[220px] flex-col border-e border-[var(--border)] bg-[var(--bg-sidebar)] lg:flex">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-white font-extrabold text-sm">
          B
        </div>
        <span className="text-[15px] font-bold text-[var(--text-primary)]">
          {t("app.name")}
        </span>
      </div>

      {/* Main Nav */}
      <nav ref={navRef} className="flex-1 space-y-0.5 px-3 pt-2">
        {mainNav.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                active
                  ? "bg-[var(--accent)] text-[var(--primary)] border-s-[3px] border-[var(--primary)] -ms-px"
                  : "text-[var(--text-secondary)] hover:bg-[var(--secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <item.icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0 transition-colors",
                  active ? "text-[var(--primary)]" : "text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]"
                )}
                strokeWidth={active ? 2 : 1.75}
              />
              <span>{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Nav */}
      <div className="space-y-0.5 px-3 pb-2">
        <div className="mx-3 mb-2 border-t border-[var(--border)]" />
        {bottomNav.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                active
                  ? "bg-[var(--accent)] text-[var(--primary)] border-s-[3px] border-[var(--primary)] -ms-px"
                  : "text-[var(--text-secondary)] hover:bg-[var(--secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <item.icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  active ? "text-[var(--primary)]" : "text-[var(--text-muted)]"
                )}
                strokeWidth={1.75}
              />
              <span>{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </div>

      {/* User Block */}
      <div className="border-t border-[var(--border)] px-3 py-3">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-start hover:bg-[var(--secondary)] transition-colors cursor-pointer">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user?.avatar_url || undefined} />
                <AvatarFallback className="bg-[var(--primary)] text-white text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {user?.full_name || t("common.user")}
                </p>
                <p className="truncate text-xs text-[var(--text-muted)]">
                  {user?.email || ""}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem>
              <Link href="/settings" className="flex items-center w-full">
                <Settings className="me-2 h-4 w-4" />
                {t("common.settings")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onSignOut} className="text-[var(--expense)]">
              <LogOut className="me-2 h-4 w-4" />
              {t("common.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
