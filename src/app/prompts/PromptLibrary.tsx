"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Bot, ChevronDown, Search } from "lucide-react";
import { PROMPTS, PROMPT_CATEGORIES, type PromptCategory } from "@/data/prompts";
import { CopyButton, downloadText } from "@/components/widgets";

const CAT_COLORS: Record<PromptCategory, string> = {
  Requirements: "from-violet-500 to-fuchsia-500",
  Code: "from-sky-500 to-indigo-500",
  "Test evidence": "from-emerald-500 to-teal-500",
  "Defects & risk": "from-rose-500 to-orange-500",
  "Traceability & docs": "from-amber-500 to-yellow-500",
  "Excel & data": "from-green-500 to-emerald-600",
  Reporting: "from-pink-500 to-rose-500",
  Agents: "from-indigo-500 to-violet-600",
  Governance: "from-slate-600 to-slate-800",
};

export function PromptLibrary() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<PromptCategory | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const shown = useMemo(
    () =>
      PROMPTS.filter(
        (p) => (!cat || p.category === cat) && (!q || `${p.title} ${p.description} ${p.template}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [q, cat],
  );

  const exportAll = () =>
    downloadText(
      "quality-audit-prompt-library.md",
      `# Quality Audit Prompt Library\n\n` +
        PROMPTS.map((p) => `## ${p.title}\n_Category: ${p.category} · Technique: ${p.technique} · Days: ${p.days.join(", ")}_\n\n${p.description}\n\n\`\`\`text\n${p.template}\n\`\`\`\n`).join("\n"),
      "text/markdown",
    );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search prompts…"
            className="w-full rounded-xl border border-[var(--line)] bg-white py-2.5 pl-9 pr-3 outline-none focus:ring-2 focus:ring-violet-300"
          />
        </label>
        <button type="button" onClick={exportAll} className="btn-ghost">
          Download whole library (.md)
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setCat(null)} className={`chip ${!cat ? "bg-violet-600 text-white" : "bg-white ring-1 ring-[var(--line)]"}`}>
          All ({PROMPTS.length})
        </button>
        {PROMPT_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(cat === c ? null : c)}
            className={`chip ${cat === c ? `bg-gradient-to-r ${CAT_COLORS[c]} text-white` : "bg-white ring-1 ring-[var(--line)] hover:bg-violet-50"}`}
          >
            {c} ({PROMPTS.filter((p) => p.category === c).length})
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {shown.map((p) => {
          const isOpen = open === p.id;
          return (
            <article key={p.id} id={p.id} className="card scroll-mt-24 overflow-hidden">
              <div className={`h-1.5 bg-gradient-to-r ${CAT_COLORS[p.category]}`} />
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                  <span className={`rounded-md bg-gradient-to-r ${CAT_COLORS[p.category]} px-2 py-0.5 text-white`}>{p.category}</span>
                  <span className="text-[var(--ink-2)]">{p.technique}</span>
                  <span className="ml-auto text-[var(--ink-2)]">Day {p.days.join(", ")}</span>
                </div>
                <h3 className="mt-2 text-lg font-extrabold">{p.title}</h3>
                <p className="text-sm text-[var(--ink-2)]">{p.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <CopyButton text={p.template} label="Copy prompt" />
                  <Link href={`/assistant?prompt=${p.id}`} className="btn-primary !px-3 !py-1.5 text-xs">
                    <Bot className="size-3.5" /> Use in assistant
                  </Link>
                  <button type="button" onClick={() => setOpen(isOpen ? null : p.id)} className="btn-ghost !px-3 !py-1.5 text-xs">
                    <ChevronDown className={`size-3.5 transition ${isOpen ? "rotate-180" : ""}`} /> {isOpen ? "Hide" : "Preview"}
                  </button>
                </div>
                {isOpen && (
                  <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-900 p-4 font-mono text-[12.5px] leading-relaxed text-slate-100">
                    {p.template}
                  </pre>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
