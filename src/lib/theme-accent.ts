export interface AccentDef {
  key: string;
  label: string;
  primary: string;
}

export const ACCENTS: AccentDef[] = [
  { key: "purple", label: "Purple", primary: "#6C5CE7" },
  { key: "blue", label: "Blue", primary: "#3B82F6" },
  { key: "green", label: "Green", primary: "#00B894" },
  { key: "red", label: "Red", primary: "#E74C3C" },
];

const STORAGE_KEY = "bt-accent";
const DEFAULT_ACCENT = "purple";

export function getStoredAccent(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_ACCENT;
  } catch {
    return DEFAULT_ACCENT;
  }
}

/** Apply an accent by overriding the primary/accent CSS variables on <html>. */
export function applyAccent(key: string, persist = false) {
  const accent = ACCENTS.find((a) => a.key === key) ?? ACCENTS[0];
  const root = document.documentElement;
  if (key === DEFAULT_ACCENT) {
    // Fall back to the stylesheet defaults (which differ per light/dark theme).
    root.style.removeProperty("--primary");
    root.style.removeProperty("--accent-foreground");
    root.style.removeProperty("--accent");
  } else {
    root.style.setProperty("--primary", accent.primary);
    root.style.setProperty("--accent-foreground", accent.primary);
    root.style.setProperty("--accent", `color-mix(in srgb, ${accent.primary} 14%, transparent)`);
  }
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, key);
    } catch {
      /* ignore */
    }
  }
}
