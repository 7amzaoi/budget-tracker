import { TopBar } from "@/components/layout/topbar";

export default function WalletPage() {
  return (
    <div className="min-h-screen">
      <TopBar title="Wallet" subtitle="Manage your accounts and cards" showAddTransaction={false} />
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-[var(--accent)] mb-4">
            <svg className="h-8 w-8 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3" /></svg>
          </div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Coming in Phase 4</h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">This page will be built in a future phase.</p>
        </div>
      </div>
    </div>
  );
}
