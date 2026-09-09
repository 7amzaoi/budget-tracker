// Shown while a route's server data is loading. Generic enough for any page:
// a header line + a grid of pulsing cards.
export default function Loading() {
  return (
    <div className="p-4 md:p-6 animate-pulse">
      <div className="mb-6 h-7 w-40 rounded-lg bg-[var(--secondary)]" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]">
            <div className="p-4 space-y-3">
              <div className="h-3 w-2/3 rounded bg-[var(--secondary)]" />
              <div className="h-6 w-1/2 rounded bg-[var(--secondary)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
