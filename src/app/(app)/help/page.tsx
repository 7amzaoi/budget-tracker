import { TopBar } from "@/components/layout/topbar";

export default function HelpPage() {
  return (
    <div className="min-h-screen">
      <TopBar title="Help & Support" subtitle="Get help with using Budget Tracker" showAddTransaction={false} />
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-[var(--accent)] mb-4">
            <svg className="h-8 w-8 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" /></svg>
          </div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Coming Soon</h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">Help documentation will be available soon.</p>
        </div>
      </div>
    </div>
  );
}
