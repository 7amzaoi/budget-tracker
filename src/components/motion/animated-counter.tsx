"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useCurrency } from "@/lib/i18n/currency-context";

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  formatter?: (value: number) => string;
  className?: string;
}

export function AnimatedCounter({
  value,
  duration = 1.2,
  formatter,
  className,
}: AnimatedCounterProps) {
  const { format, currency } = useCurrency();
  const fmt = formatter ?? ((v: number) => format(v));
  const spanRef = useRef<HTMLSpanElement>(null);
  const counterObj = useRef({ val: 0 });
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      el.textContent = fmt(value);
      return;
    }

    if (tweenRef.current) tweenRef.current.kill();

    tweenRef.current = gsap.to(counterObj.current, {
      val: value,
      duration,
      ease: "power2.out",
      onUpdate: () => {
        if (el) el.textContent = fmt(counterObj.current.val);
      },
    });

    return () => {
      if (tweenRef.current) tweenRef.current.kill();
    };
    // Re-run (re-animate) when the value, duration, or active currency changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration, currency]);

  return (
    <span ref={spanRef} className={className}>
      {fmt(0)}
    </span>
  );
}
