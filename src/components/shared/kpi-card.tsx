"use client";

import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { AnimatedCounter } from "@/components/motion/animated-counter";
import { useCurrency } from "@/lib/i18n/currency-context";

interface KpiCardProps {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  change?: number; // percentage
  changeLabel?: string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  sparkline?: React.ReactNode;
  format?: "currency" | "number" | "percent";
  className?: string;
}

export function KpiCard({
  label,
  value,
  prefix,
  suffix = "",
  change,
  changeLabel = "vs last month",
  icon: Icon,
  iconColor,
  iconBg,
  sparkline,
  format = "currency",
  className,
}: KpiCardProps) {
  const { symbol } = useCurrency();
  const isPositiveChange = change !== undefined && change >= 0;
  // Default the money prefix to the active currency symbol; callers pass
  // prefix="" for plain-number KPIs.
  const pre = prefix ?? symbol;

  const formatValue = (v: number) => {
    if (format === "percent") return `${v}%`;
    if (format === "number") return `${v.toLocaleString("en-US")}${suffix}`;
    return `${pre}${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div
      className={cn(
        "card-interactive rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 md:p-5",
        className
      )}
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <div className="flex items-start gap-3 md:gap-4">
        {/* Icon */}
        <div
          className="flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: iconBg }}
        >
          <Icon className="h-4 w-4 md:h-5 md:w-5" style={{ color: iconColor }} strokeWidth={1.75} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-xs md:text-sm font-medium text-[var(--text-secondary)] truncate">{label}</p>
          <p className="mt-1 text-lg md:text-2xl font-bold text-[var(--text-primary)] tabular-nums truncate">
            <AnimatedCounter value={value} formatter={formatValue} />
          </p>

          {/* Change */}
          {change !== undefined && (
            <div className="mt-1.5 flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center text-xs font-medium",
                  isPositiveChange ? "text-[var(--income)]" : "text-[var(--expense)]"
                )}
              >
                <svg
                  className={cn("h-3 w-3 me-0.5", !isPositiveChange && "rotate-180")}
                  viewBox="0 0 12 12"
                  fill="none"
                >
                  <path d="M6 2.5L9.5 6.5H2.5L6 2.5Z" fill="currentColor" />
                </svg>
                {Math.abs(change).toFixed(1)}%
              </span>
              <span className="text-xs text-[var(--text-muted)]">{changeLabel}</span>
            </div>
          )}
        </div>
      </div>

      {/* Sparkline */}
      {sparkline && <div className="mt-3 h-10">{sparkline}</div>}
    </div>
  );
}
