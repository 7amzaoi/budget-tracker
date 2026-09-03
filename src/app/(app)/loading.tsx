export default function Loading() {
  return (
    <div className="min-h-screen animate-pulse">
      {/* Top bar */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--bg-card)]/80 px-6">
        <div className="space-y-2">
          <div className="h-5 w-40 rounded bg-[var(--secondary)]" />
          <div className="h-3 w-56 rounded bg-[var(--secondary)]" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-9 w-48 rounded-lg bg-[var(--secondary)]" />
          <div className="h-9 w-9 rounded-full bg-[var(--secondary)]" />
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* KPI row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-[var(--secondary)]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 rounded bg-[var(--secondary)]" />
                  <div className="h-6 w-28 rounded bg-[var(--secondary)]" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Content blocks */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 rounded-xl border border-[var(--border)] bg-[var(--bg-card)]" />
          <div className="h-72 rounded-xl border border-[var(--border)] bg-[var(--bg-card)]" />
        </div>
        <div className="h-64 rounded-xl border border-[var(--border)] bg-[var(--bg-card)]" />
      </div>
    </div>
  );
}
