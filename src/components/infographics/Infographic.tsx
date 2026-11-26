"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/components/Icon";
import type { Infographic as InfographicT, InfoItem } from "@/lib/types";

/* Decorative palette for illustrative (non-data) infographics. */
const DECOR = [
  { solid: "bg-violet-500", soft: "bg-violet-50", text: "text-violet-700", border: "border-violet-200", hex: "#8b5cf6" },
  { solid: "bg-fuchsia-500", soft: "bg-fuchsia-50", text: "text-fuchsia-700", border: "border-fuchsia-200", hex: "#d946ef" },
  { solid: "bg-sky-500", soft: "bg-sky-50", text: "text-sky-700", border: "border-sky-200", hex: "#0ea5e9" },
  { solid: "bg-emerald-500", soft: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", hex: "#10b981" },
  { solid: "bg-amber-500", soft: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", hex: "#f59e0b" },
  { solid: "bg-rose-500", soft: "bg-rose-50", text: "text-rose-700", border: "border-rose-200", hex: "#f43f5e" },
  { solid: "bg-indigo-500", soft: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200", hex: "#6366f1" },
  { solid: "bg-teal-500", soft: "bg-teal-50", text: "text-teal-700", border: "border-teal-200", hex: "#14b8a6" },
];
const c = (i: number) => DECOR[i % DECOR.length];

const fade = (i: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: i * 0.07, duration: 0.4 },
});

export function Infographic({ data }: { data: InfographicT }) {
  return (
    <figure className="card @container overflow-hidden p-5 sm:p-7">
      <figcaption className="mb-5">
        <h3 className="text-lg font-extrabold tracking-tight sm:text-xl">{data.title}</h3>
        {data.caption && <p className="mt-1 text-sm text-[var(--ink-2)]">{data.caption}</p>}
      </figcaption>
      {data.kind === "flow" && <Flow steps={data.steps} />}
      {data.kind === "wheel" && <Wheel center={data.center} items={data.items} />}
      {data.kind === "cycle" && <Cycle items={data.items} />}
      {data.kind === "compare" && <Compare columns={data.columns} />}
      {data.kind === "pyramid" && <Pyramid levels={data.levels} />}
      {data.kind === "matrix" && <Matrix cells={data.cells} />}
    </figure>
  );
}

function Flow({ steps }: { steps: InfoItem[] }) {
  return (
    <ol className="grid gap-4 @lg:grid-cols-2 @3xl:grid-cols-3 @5xl:flex @5xl:flex-row @5xl:items-stretch @5xl:gap-2">
      {steps.map((s, i) => (
        <li key={s.label} className="flex flex-col items-center gap-2 @5xl:flex-1 @5xl:flex-row">
          <motion.div {...fade(i)} className={`relative h-full w-full rounded-2xl border ${c(i).border} ${c(i).soft} p-4`}>
            <span className={`absolute -top-2.5 left-4 rounded-full ${c(i).solid} px-2 py-0.5 text-[11px] font-bold text-white`}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className={`mb-2 mt-1 grid size-10 place-items-center rounded-xl ${c(i).solid} text-white shadow-md`}>
              <Icon name={s.icon} className="size-5" />
            </div>
            <div className="font-bold leading-tight">{s.label}</div>
            <div className="mt-1 text-[13px] leading-snug text-[var(--ink-2)]">{s.desc}</div>
          </motion.div>
          {i < steps.length - 1 && (
            <>
              <ArrowRight className="hidden size-5 shrink-0 text-slate-300 @5xl:block" aria-hidden />
            </>
          )}
        </li>
      ))}
    </ol>
  );
}

function radial(items: InfoItem[], radius: number) {
  return items.map((_, i) => {
    const a = (i / items.length) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + radius * Math.cos(a), y: 50 + radius * Math.sin(a) };
  });
}

function Wheel({ center, items }: { center: string; items: InfoItem[] }) {
  const pos = radial(items, 38);
  return (
    <>
      <div className="relative mx-auto hidden aspect-square w-full max-w-[640px] md:block">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
          <circle cx="50" cy="50" r="38" fill="none" stroke="#ede9fe" strokeWidth="0.6" strokeDasharray="1.5 1.5" />
          {pos.map((p, i) => (
            <line key={i} x1="50" y1="50" x2={p.x} y2={p.y} stroke={c(i).hex} strokeOpacity="0.35" strokeWidth="0.5" />
          ))}
        </svg>
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute left-1/2 top-1/2 grid size-32 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-violet-600 via-fuchsia-500 to-orange-400 p-3 text-center text-lg font-extrabold text-white shadow-2xl shadow-fuchsia-500/30"
        >
          {center}
        </motion.div>
        {items.map((it, i) => (
          <motion.div
            key={it.label}
            {...fade(i)}
            style={{ left: `${pos[i].x}%`, top: `${pos[i].y}%` }}
            className="absolute w-36 -translate-x-1/2 -translate-y-1/2 text-center"
          >
            <div className={`mx-auto mb-1 grid size-11 place-items-center rounded-2xl ${c(i).solid} text-white shadow-lg ring-4 ring-white`}>
              <Icon name={it.icon} className="size-5" />
            </div>
            <div className="text-sm font-bold leading-tight">{it.label}</div>
            <div className="text-[12px] leading-snug text-[var(--ink-2)]">{it.desc}</div>
          </motion.div>
        ))}
      </div>
      <MobileGrid items={items} />
    </>
  );
}

function Cycle({ items }: { items: InfoItem[] }) {
  const pos = radial(items, 36);
  return (
    <>
      <div className="relative mx-auto hidden aspect-square w-full max-w-[600px] md:block">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="#c4b5fd" />
            </marker>
          </defs>
          {pos.map((p, i) => {
            const n = pos[(i + 1) % pos.length];
            // arc segment between nodes, trimmed so it doesn't overlap the icons
            const a1 = Math.atan2(p.y - 50, p.x - 50) + 0.28;
            const a2 = Math.atan2(n.y - 50, n.x - 50) - 0.28;
            const x1 = 50 + 36 * Math.cos(a1), y1 = 50 + 36 * Math.sin(a1);
            const x2 = 50 + 36 * Math.cos(a2), y2 = 50 + 36 * Math.sin(a2);
            return <path key={i} d={`M ${x1} ${y1} A 36 36 0 0 1 ${x2} ${y2}`} fill="none" stroke="#c4b5fd" strokeWidth="0.8" markerEnd="url(#arrow)" />;
          })}
        </svg>
        <div className="absolute left-1/2 top-1/2 w-40 -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-violet-500">Continuous</div>
          <div className="text-gradient text-2xl font-extrabold">Quality loop</div>
        </div>
        {items.map((it, i) => (
          <motion.div
            key={it.label}
            {...fade(i)}
            style={{ left: `${pos[i].x}%`, top: `${pos[i].y}%` }}
            className="absolute w-36 -translate-x-1/2 -translate-y-1/2 text-center"
          >
            <div className={`relative mx-auto mb-1 grid size-14 place-items-center rounded-full ${c(i).solid} text-white shadow-lg ring-4 ring-white`}>
              <Icon name={it.icon} className="size-6" />
              <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-white text-[10px] font-bold text-slate-700 shadow">
                {i + 1}
              </span>
            </div>
            <div className="text-sm font-bold leading-tight">{it.label}</div>
            <div className="text-[12px] leading-snug text-[var(--ink-2)]">{it.desc}</div>
          </motion.div>
        ))}
      </div>
      <MobileGrid items={items} numbered />
    </>
  );
}

function MobileGrid({ items, numbered }: { items: InfoItem[]; numbered?: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 md:hidden">
      {items.map((it, i) => (
        <li key={it.label} className={`flex gap-3 rounded-2xl border ${c(i).border} ${c(i).soft} p-3`}>
          <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${c(i).solid} text-white`}>
            <Icon name={it.icon} className="size-5" />
          </div>
          <div>
            <div className="font-bold">
              {numbered && `${i + 1}. `}
              {it.label}
            </div>
            <div className="text-[13px] text-[var(--ink-2)]">{it.desc}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

const HEADER_GRADS = [
  "from-violet-500 to-fuchsia-500",
  "from-sky-500 to-indigo-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
];

function Compare({ columns }: { columns: { heading: string; icon: InfoItem["icon"]; points: string[] }[] }) {
  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${columns.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
      {columns.map((col, i) => (
        <motion.div key={col.heading} {...fade(i)} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
          <div className={`flex items-center gap-2 bg-gradient-to-r ${HEADER_GRADS[i % 4]} px-4 py-3 font-bold text-white`}>
            <Icon name={col.icon} className="size-5" /> {col.heading}
          </div>
          <ul className="space-y-2 p-4 text-sm">
            {col.points.map((p) => (
              <li key={p} className="flex gap-2">
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${c(i).solid}`} />
                {p}
              </li>
            ))}
          </ul>
        </motion.div>
      ))}
    </div>
  );
}

function Pyramid({ levels }: { levels: { label: string; desc: string }[] }) {
  const n = levels.length;
  return (
    <div className="space-y-2">
      {levels.map((l, i) => {
        const width = 38 + (62 * i) / Math.max(1, n - 1);
        return (
          <motion.div key={l.label} {...fade(i)} className="grid items-center gap-2 sm:grid-cols-[1fr_1fr] sm:gap-6">
            <div className="flex justify-center">
              <div
                style={{ width: `${width}%` }}
                className={`rounded-xl ${c(i).solid} px-3 py-3 text-center text-sm font-bold text-white shadow-md`}
              >
                {l.label}
              </div>
            </div>
            <p className="text-center text-sm text-[var(--ink-2)] sm:text-left">{l.desc}</p>
          </motion.div>
        );
      })}
    </div>
  );
}

function Matrix({ cells }: { cells: InfoItem[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {cells.map((cell, i) => (
        <motion.div key={cell.label} {...fade(i)} className={`flex gap-4 rounded-2xl border ${c(i * 2).border} ${c(i * 2).soft} p-5`}>
          <div className={`grid size-12 shrink-0 place-items-center rounded-2xl ${c(i * 2).solid} text-white shadow-md`}>
            <Icon name={cell.icon} className="size-6" />
          </div>
          <div>
            <div className={`text-lg font-extrabold ${c(i * 2).text}`}>{cell.label}</div>
            <div className="text-sm text-[var(--ink-2)]">{cell.desc}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
