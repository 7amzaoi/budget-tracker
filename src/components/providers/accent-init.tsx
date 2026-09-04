"use client";

import { useEffect } from "react";
import { applyAccent, getStoredAccent } from "@/lib/theme-accent";

/** Applies the viewer's saved accent color as early as possible on mount. */
export function AccentInit() {
  useEffect(() => {
    applyAccent(getStoredAccent());
  }, []);
  return null;
}
