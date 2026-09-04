import type { Metadata } from "next";
import { Inter, Cairo } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { LocaleProvider } from "@/lib/i18n/locale-context";
import { CurrencyProvider } from "@/lib/i18n/currency-context";
import { AccentInit } from "@/components/providers/accent-init";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const cairo = Cairo({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Budget Tracker",
  description: "Track your spending, set budgets, and reach your financial goals.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${cairo.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full bg-[var(--bg-page)] text-[var(--text-primary)] antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <LocaleProvider>
            <CurrencyProvider>
              <AccentInit />
              <QueryProvider>
                <TooltipProvider>
                  {children}
                </TooltipProvider>
              </QueryProvider>
            </CurrencyProvider>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
