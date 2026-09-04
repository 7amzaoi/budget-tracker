"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JOD: "JOD ",
  AED: "AED ",
  TRY: "₺",
};

const STORAGE_KEY = "bt-currency";
const DEFAULT_CURRENCY = "USD";

export function symbolFor(code: string) {
  return CURRENCY_SYMBOLS[code] ?? `${code} `;
}

/** Format a number as money for the given currency code. */
export function formatMoney(
  value: number,
  code: string,
  opts: { minimumFractionDigits?: number; maximumFractionDigits?: number } = {}
) {
  const { minimumFractionDigits = 2, maximumFractionDigits = 2 } = opts;
  return `${symbolFor(code)}${value.toLocaleString("en-US", {
    minimumFractionDigits,
    maximumFractionDigits,
  })}`;
}

interface CurrencyContextValue {
  currency: string;
  symbol: string;
  setCurrency: (code: string) => void;
  /** Format a value as money in the active currency. */
  format: (
    value: number,
    opts?: { minimumFractionDigits?: number; maximumFractionDigits?: number }
  ) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({
  children,
  initialCurrency = DEFAULT_CURRENCY,
}: {
  children: React.ReactNode;
  initialCurrency?: string;
}) {
  const [currency, setCurrencyState] = useState<string>(initialCurrency);

  // Hydrate from storage (client-only preference)
  useEffect(() => {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v && v !== currency) setCurrencyState(v);
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCurrency = useCallback((code: string) => {
    setCurrencyState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
      document.cookie = `${STORAGE_KEY}=${code}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      symbol: symbolFor(currency),
      setCurrency,
      format: (v, opts) => formatMoney(v, currency, opts),
    }),
    [currency, setCurrency]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within a CurrencyProvider");
  return ctx;
}
