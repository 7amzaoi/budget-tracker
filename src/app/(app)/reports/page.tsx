import { TopBar } from "@/components/layout/topbar";

export default function ReportsPage() {
  return (
    <div className="min-h-screen">
      <TopBar title="Reports" subtitle="Generate and download financial reports" showAddTransaction={false} />
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-[var(--accent)] mb-4">
            <svg className="h-8 w-8 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
          </div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Coming in Phase 4</h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">This page will be built in a future phase.</p>
        </div>
      </div>
    </div>
  );
}
