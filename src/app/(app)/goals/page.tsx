import { TopBar } from "@/components/layout/topbar";

export default function GoalsPage() {
  return (
    <div className="min-h-screen">
      <TopBar title="Financial Goals" subtitle="Track progress toward your financial goals" showAddTransaction={false} />
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-[var(--accent)] mb-4">
            <svg className="h-8 w-8 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Coming in Phase 4</h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">This page will be built in Phase 4.</p>
        </div>
      </div>
    </div>
  );
}
