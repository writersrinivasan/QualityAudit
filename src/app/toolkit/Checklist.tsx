"use client";

import { useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { LIFECYCLE_CHECKLIST } from "@/data/toolkit";
import { checklistStore, createLocalStore } from "@/lib/store";
import { Icon } from "@/components/Icon";
import { downloadText } from "@/components/widgets";

const customStore = createLocalStore<Record<string, string[]>>("qa-academy:checklist-custom", {});
const GRADS = ["from-violet-500 to-fuchsia-500", "from-sky-500 to-indigo-500", "from-emerald-500 to-teal-500", "from-amber-500 to-orange-500", "from-rose-500 to-pink-500", "from-cyan-500 to-blue-500"];

export function Checklist() {
  const [ticks, setTicks] = checklistStore.use();
  const [custom, setCustom] = customStore.use();
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const stages = LIFECYCLE_CHECKLIST.map((s) => ({ ...s, all: [...s.items, ...(custom[s.id] ?? [])] }));
  const total = stages.reduce((n, s) => n + s.all.length, 0);
  const done = stages.reduce((n, s) => n + s.all.filter((_, i) => ticks[`${s.id}:${i}`]).length, 0);

  const exportMd = () =>
    downloadText(
      "lifecycle-audit-checklist.md",
      `# Lifecycle Audit Checklist\n\nProgress: ${done}/${total}\n\n` +
        stages.map((s) => `## ${s.stage}\n` + s.all.map((it, i) => `- [${ticks[`${s.id}:${i}`] ? "x" : " "}] ${it}`).join("\n")).join("\n\n"),
      "text/markdown",
    );

  return (
    <div className="space-y-5">
      <div className="card flex flex-wrap items-center gap-4 p-5">
        <div className="min-w-48 flex-1">
          <div className="mb-1 flex justify-between text-sm font-bold">
            <span>Overall progress</span>
            <span>
              {done}/{total}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-400 transition-all" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
          </div>
        </div>
        <button type="button" onClick={exportMd} className="btn-primary">
          Export Markdown
        </button>
        <button type="button" onClick={() => setTicks({})} className="btn-ghost">
          <RotateCcw className="size-4" /> Reset ticks
        </button>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {stages.map((s, si) => {
          const sDone = s.all.filter((_, i) => ticks[`${s.id}:${i}`]).length;
          return (
            <div key={s.id} className="card overflow-hidden">
              <div className={`flex items-center gap-3 bg-gradient-to-r ${GRADS[si]} p-4 text-white`}>
                <Icon name={s.icon} className="size-6" />
                <div className="flex-1 font-extrabold">
                  {si + 1}. {s.stage}
                </div>
                <span className="chip bg-white/20 text-white">
                  {sDone}/{s.all.length}
                </span>
              </div>
              <ul className="space-y-1 p-3">
                {s.all.map((it, i) => {
                  const k = `${s.id}:${i}`;
                  const isCustom = i >= s.items.length;
                  return (
                    <li key={k} className="flex items-start gap-2 rounded-lg p-2 hover:bg-violet-50">
                      <input
                        id={k}
                        type="checkbox"
                        checked={!!ticks[k]}
                        onChange={() => setTicks({ ...ticks, [k]: !ticks[k] })}
                        className="mt-0.5 size-4 accent-violet-600"
                      />
                      <label htmlFor={k} className={`flex-1 text-sm ${ticks[k] ? "text-slate-400 line-through" : ""}`}>
                        {it}
                      </label>
                      {isCustom && (
                        <button
                          type="button"
                          aria-label="Remove custom check"
                          onClick={() => {
                            const ci = i - s.items.length;
                            setCustom({ ...custom, [s.id]: (custom[s.id] ?? []).filter((_, j) => j !== ci) });
                            // drop ticks for this stage's custom items to avoid shifting
                            const t = { ...ticks };
                            for (let j = s.items.length; j < s.all.length; j++) delete t[`${s.id}:${j}`];
                            setTicks(t);
                          }}
                        >
                          <Trash2 className="size-3.5 text-slate-400 hover:text-rose-600" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <form
                className="flex gap-2 border-t border-[var(--line)] p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const v = drafts[s.id]?.trim();
                  if (!v) return;
                  setCustom({ ...custom, [s.id]: [...(custom[s.id] ?? []), v] });
                  setDrafts({ ...drafts, [s.id]: "" });
                }}
              >
                <input
                  value={drafts[s.id] ?? ""}
                  onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })}
                  placeholder="Add a project-specific check…"
                  className="min-w-0 flex-1 rounded-lg border border-[var(--line)] px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-violet-300"
                />
                <button type="submit" className="btn-ghost !px-2 !py-1.5" aria-label="Add check">
                  <Plus className="size-4" />
                </button>
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}
