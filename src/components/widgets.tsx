"use client";

import { useState } from "react";
import { Check, Copy, CheckCircle2, Circle, Download } from "lucide-react";
import { progressStore } from "@/lib/store";

export function CopyButton({ text, label = "Copy", className = "" }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={`btn-ghost !px-3 !py-1.5 text-xs ${className}`}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
      {done ? "Copied" : label}
    </button>
  );
}

export function downloadText(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([mime === "text/csv" ? "﻿" + content : content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function DownloadButton({ filename, content, mime, label = "Download" }: { filename: string; content: string; mime: string; label?: string }) {
  return (
    <button type="button" className="btn-primary !px-3 !py-1.5 text-xs" onClick={() => downloadText(filename, content, mime)}>
      <Download className="size-3.5" /> {label}
    </button>
  );
}

export function DayDoneToggle({ day }: { day: number }) {
  const [p, setP] = progressStore.use();
  const done = p.days.includes(day);
  return (
    <button
      type="button"
      onClick={() => setP({ ...p, days: done ? p.days.filter((d) => d !== day) : [...p.days, day] })}
      className={`btn ${done ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-white/90 text-slate-800 hover:bg-white"}`}
    >
      {done ? <CheckCircle2 className="size-4" /> : <Circle className="size-4" />}
      {done ? "Day completed" : "Mark day complete"}
    </button>
  );
}

export function ExerciseToggle({ id }: { id: string }) {
  const [p, setP] = progressStore.use();
  const done = p.exercises.includes(id);
  return (
    <button
      type="button"
      onClick={() => setP({ ...p, exercises: done ? p.exercises.filter((e) => e !== id) : [...p.exercises, id] })}
      className={`chip ${done ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
    >
      {done ? <CheckCircle2 className="size-3.5" /> : <Circle className="size-3.5" />}
      {done ? "Done" : "Mark done"}
    </button>
  );
}

export function ProgressRing({ total }: { total: number }) {
  const [p] = progressStore.use();
  const done = p.days.length;
  const pct = total ? done / total : 0;
  const r = 42;
  const circ = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 100 100" className="size-24 -rotate-90" role="img" aria-label={`${done} of ${total} days complete`}>
        <defs>
          <linearGradient id="pg" x1="0" x2="1">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="#ede9fe" strokeWidth="10" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="url(#pg)" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${circ * pct} ${circ}`} />
      </svg>
      <div>
        <div className="text-3xl font-extrabold">
          {done}
          <span className="text-lg text-[var(--ink-2)]">/{total}</span>
        </div>
        <div className="text-sm text-[var(--ink-2)]">days completed</div>
        <div className="text-xs text-[var(--ink-2)]">{p.exercises.length} exercises done</div>
      </div>
    </div>
  );
}
