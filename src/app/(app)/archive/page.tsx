import { TopBar } from "@/components/layout/topbar";

export default function ArchivePage() {
  return (
    <div className="min-h-screen">
      <TopBar title="Monthly Archive" subtitle="Browse past months and yearly summaries" showAddTransaction={false} />
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-[var(--accent)] mb-4">
            <svg className="h-8 w-8 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" /></svg>
          </div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Coming in Phase 6</h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">This page will be built in Phase 6.</p>
        </div>
      </div>
    </div>
  );
}
