// Suspense boundary for the day page: lets navigation between days render
// instantly while the page reads its URL params.
export default function DayLoading() {
  return (
    <div className="animate-pulse space-y-10" aria-busy="true" aria-label="Loading day">
      <div className="flex gap-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-8 w-16 rounded-full bg-violet-100" />
        ))}
      </div>
      <div className="h-64 rounded-[2rem] bg-gradient-to-br from-violet-300 via-fuchsia-300 to-orange-200" />
      <div className="space-y-4">
        <div className="h-8 w-64 rounded-xl bg-violet-100" />
        <div className="h-4 w-full rounded-full bg-slate-100" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-48 rounded-3xl bg-white/80 ring-1 ring-[var(--line)]" />
          <div className="h-48 rounded-3xl bg-white/80 ring-1 ring-[var(--line)]" />
        </div>
      </div>
    </div>
  );
}
