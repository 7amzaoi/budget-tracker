"use client";

import { useEffect, useId, useRef } from "react";
import { gsap } from "gsap";

export interface ProgressRingProps {
  /** percentage 0-100. Accepts both `percentage` and `value` as alias */
  percentage?: number;
  value?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  /** Two colors [from, to] to blend the arc between (overrides `color`). */
  gradient?: [string, string];
  trackColor?: string;
  showLabel?: boolean;
  labelClassName?: string;
  className?: string;
  children?: React.ReactNode;
}

export function ProgressRing({
  percentage,
  value,
  size = 80,
  strokeWidth = 6,
  color = "var(--primary)",
  gradient,
  trackColor = "var(--border)",
  showLabel = true,
  labelClassName,
  className,
  children,
}: ProgressRingProps) {
  const pct = percentage ?? value ?? 0;
  const gradId = useId().replace(/:/g, "");
  const stroke = gradient ? `url(#${gradId})` : color;
  const circleRef = useRef<SVGCircleElement>(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(pct, 100) / 100) * circumference;

  useEffect(() => {
    const circle = circleRef.current;
    if (!circle) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      circle.style.strokeDashoffset = `${offset}`;
      return;
    }

    gsap.fromTo(
      circle,
      { strokeDashoffset: circumference },
      { strokeDashoffset: offset, duration: 1, delay: 0.3, ease: "power2.out" }
    );
  }, [offset, circumference]);

  return (
    <div className={className} style={{ width: size, height: size, position: "relative" }}>
      <svg width={size} height={size} className="-rotate-90">
        {gradient && (
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={gradient[0]} />
              <stop offset="100%" stopColor={gradient[1]} />
            </linearGradient>
          </defs>
        )}
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children ? (
          children
        ) : showLabel ? (
          <span className={labelClassName || "text-sm font-bold text-[var(--text-primary)]"}>
            {Math.round(pct)}%
          </span>
        ) : null}
      </div>
    </div>
  );
}
