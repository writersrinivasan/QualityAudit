"use client";

import { useState } from "react";
import { UseCaseCard } from "@/components/cards";
import type { UseCase } from "@/lib/types";

export function UseCaseExplorer({ items }: { items: (UseCase & { day: number })[] }) {
  const industries = [...new Set(items.map((u) => u.industry))].sort();
  const [industry, setIndustry] = useState<string | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const shown = items.filter((u) => (!industry || u.industry === industry) && (!day || u.day === day));

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2">
        <Pill active={!industry} onClick={() => setIndustry(null)}>
          All industries ({items.length})
        </Pill>
        {industries.map((i) => (
          <Pill key={i} active={industry === i} onClick={() => setIndustry(industry === i ? null : i)}>
            {i} ({items.filter((u) => u.industry === i).length})
          </Pill>
        ))}
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        <Pill active={!day} onClick={() => setDay(null)} tone="orange">
          All days
        </Pill>
        {[1, 2, 3, 4, 5, 6, 7].map((d) => (
          <Pill key={d} active={day === d} onClick={() => setDay(day === d ? null : d)} tone="orange">
            Day {d}
          </Pill>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((u) => (
          <UseCaseCard key={u.title} u={u} day={u.day} />
        ))}
      </div>
      {!shown.length && <p className="text-[var(--ink-2)]">No use cases match these filters.</p>}
    </>
  );
}

function Pill({ active, onClick, children, tone = "violet" }: { active: boolean; onClick: () => void; children: React.ReactNode; tone?: "violet" | "orange" }) {
  const on = tone === "violet" ? "bg-violet-600 text-white" : "bg-orange-500 text-white";
  return (
    <button type="button" onClick={onClick} className={`chip transition ${active ? on : "bg-white text-[var(--ink-2)] ring-1 ring-[var(--line)] hover:bg-violet-50"}`}>
      {children}
    </button>
  );
}
