import { ExternalLink } from "lucide-react";
import { Icon, type IconName } from "@/components/Icon";
import type { Resource, UseCase } from "@/lib/types";

const KIND_STYLE: Record<Resource["kind"], { cls: string; icon: IconName }> = {
  Docs: { cls: "bg-sky-100 text-sky-800", icon: "FileText" },
  Course: { cls: "bg-violet-100 text-violet-800", icon: "GraduationCap" },
  Video: { cls: "bg-rose-100 text-rose-800", icon: "Presentation" },
  Standard: { cls: "bg-amber-100 text-amber-900", icon: "Scale" },
  Guide: { cls: "bg-emerald-100 text-emerald-800", icon: "Compass" },
  Tool: { cls: "bg-slate-100 text-slate-800", icon: "Wrench" },
  Interactive: { cls: "bg-fuchsia-100 text-fuchsia-800", icon: "Sparkles" },
};

export function ResourceCard({ r }: { r: Resource }) {
  const k = KIND_STYLE[r.kind];
  return (
    <a
      href={r.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group card flex h-full flex-col gap-2 p-4 transition hover:-translate-y-0.5 hover:border-violet-300"
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`chip !py-0.5 ${k.cls}`}>
          <Icon name={k.icon} className="size-3.5" /> {r.kind}
        </span>
        <ExternalLink className="size-4 text-slate-400 group-hover:text-violet-600" />
      </div>
      <div className="font-bold leading-snug group-hover:text-violet-700">{r.title}</div>
      <div className="text-xs font-semibold text-[var(--ink-2)]">{r.source}</div>
      {r.note && <p className="text-sm text-[var(--ink-2)]">{r.note}</p>}
    </a>
  );
}

const STEPS: { key: keyof UseCase; label: string; icon: IconName; cls: string }[] = [
  { key: "scenario", label: "Situation", icon: "AlertTriangle", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  { key: "aiApproach", label: "AI-assisted QA approach", icon: "Sparkles", cls: "bg-violet-50 text-violet-700 border-violet-200" },
  { key: "qaCheckpoint", label: "Audit checkpoint", icon: "ClipboardCheck", cls: "bg-sky-50 text-sky-700 border-sky-200" },
  { key: "outcome", label: "Outcome", icon: "CheckCircle2", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
];

export function UseCaseCard({ u, day }: { u: UseCase; day?: number }) {
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="flex items-center gap-3 border-b border-[var(--line)] bg-gradient-to-r from-violet-50 via-white to-orange-50 p-4">
        <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-md">
          <Icon name={u.icon} className="size-5" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-fuchsia-600">
            {u.industry}
            {day ? ` · Day ${day}` : ""}
          </div>
          <h3 className="font-extrabold leading-snug">{u.title}</h3>
        </div>
      </div>
      <ol className="relative flex-1 space-y-3 p-4">
        {STEPS.map((s) => (
          <li key={s.key} className={`rounded-xl border p-3 ${s.cls}`}>
            <div className="mb-0.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
              <Icon name={s.icon} className="size-3.5" /> {s.label}
            </div>
            <p className="text-sm text-[var(--ink)]">{u[s.key] as string}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}
