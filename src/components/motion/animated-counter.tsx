"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  formatter?: (value: number) => string;
  className?: string;
}

const defaultFormatter = (v: number) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function AnimatedCounter({
  value,
  duration = 1.2,
  formatter = defaultFormatter,
  className,
}: AnimatedCounterProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const counterObj = useRef({ val: 0 });
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      el.textContent = formatter(value);
      return;
    }

    if (tweenRef.current) tweenRef.current.kill();

    tweenRef.current = gsap.to(counterObj.current, {
      val: value,
      duration,
      ease: "power2.out",
      onUpdate: () => {
        if (el) el.textContent = formatter(counterObj.current.val);
      },
    });

    return () => {
      if (tweenRef.current) tweenRef.current.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  return (
    <span ref={spanRef} className={className}>
      {formatter(0)}
    </span>
  );
}
