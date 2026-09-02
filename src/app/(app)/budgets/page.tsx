import { TopBar } from "@/components/layout/topbar";

export default function BudgetsPage() {
  return (
    <div className="min-h-screen">
      <TopBar title="Budgets" subtitle="Track and manage your spending budgets" showAddTransaction={false} />
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-[var(--accent)] mb-4">
            <svg className="h-8 w-8 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" /><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" /></svg>
          </div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Coming in Phase 4</h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">This page will be built in Phase 4.</p>
        </div>
      </div>
    </div>
  );
}
