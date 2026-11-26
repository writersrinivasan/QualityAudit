"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { GLOSSARY } from "@/data/glossary";

const DAY_COLORS = ["", "bg-violet-100 text-violet-800", "bg-blue-100 text-blue-800", "bg-teal-100 text-teal-800", "bg-rose-100 text-rose-800", "bg-amber-100 text-amber-900", "bg-sky-100 text-sky-800", "bg-emerald-100 text-emerald-800"];

export function Glossary() {
  const [q, setQ] = useState("");
  const shown = GLOSSARY.filter((g) => `${g.term} ${g.def}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.term.localeCompare(b.term));
  return (
    <div className="space-y-4">
      <label className="relative block max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Search ${GLOSSARY.length} terms…`}
          className="w-full rounded-xl border border-[var(--line)] bg-white py-2.5 pl-9 pr-3 outline-none focus:ring-2 focus:ring-violet-300"
        />
      </label>
      <dl className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((g) => (
          <div key={g.term} className="card p-4">
            <dt className="flex items-start justify-between gap-2 font-extrabold">
              {g.term}
              <span className={`chip shrink-0 !px-2 !py-0.5 !text-[10px] ${DAY_COLORS[g.day]}`}>Day {g.day}</span>
            </dt>
            <dd className="mt-1 text-sm text-[var(--ink-2)]">{g.def}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
