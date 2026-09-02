"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  showLabel?: boolean;
  labelClassName?: string;
  className?: string;
}

export function ProgressRing({
  percentage,
  size = 80,
  strokeWidth = 6,
  color = "var(--primary)",
  trackColor = "var(--border)",
  showLabel = true,
  labelClassName,
  className,
}: ProgressRingProps) {
  const circleRef = useRef<SVGCircleElement>(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(percentage, 100) / 100) * circumference;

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
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={
              labelClassName ||
              "text-sm font-bold text-[var(--text-primary)]"
            }
          >
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
}
