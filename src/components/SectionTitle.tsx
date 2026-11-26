export function SectionTitle({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <div className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-600">{kicker}</div>
      <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
      {sub && <p className="mt-1 max-w-3xl text-[var(--ink-2)]">{sub}</p>}
    </div>
  );
}
