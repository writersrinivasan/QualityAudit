import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Bot, Lightbulb, Wand2 } from "lucide-react";
import { DAYS, getDay } from "@/data/days";
import { getPrompt } from "@/data/prompts";
import { Icon } from "@/components/Icon";
import { Infographic } from "@/components/infographics/Infographic";
import { ResourceCard, UseCaseCard } from "@/components/cards";
import { DayDoneToggle, ExerciseToggle } from "@/components/widgets";
import { SectionTitle } from "@/components/SectionTitle";

export function generateStaticParams() {
  return DAYS.map((d) => ({ id: String(d.id) }));
}

export async function generateMetadata(props: PageProps<"/days/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const d = getDay(Number(id));
  return { title: d ? `Day ${d.id} — ${d.theme}` : "Day not found" };
}

const SECTIONS = [
  ["modules", "Modules"],
  ["takeaways", "Takeaways"],
  ["visuals", "Infographics"],
  ["labs", "Hands-on labs"],
  ["use-cases", "Industry use cases"],
  ["resources", "Resources"],
  ["next", "Implement next"],
] as const;

export default async function DayPage(props: PageProps<"/days/[id]">) {
  const { id } = await props.params;
  const day = getDay(Number(id));
  if (!day) notFound();
  const prev = getDay(day.id - 1);
  const next = getDay(day.id + 1);
  const totalMin = day.modules.reduce((s, m) => s + m.minutes, 0);

  return (
    <div className="space-y-12">
      {/* Day switcher */}
      <nav className="no-print flex flex-wrap items-center gap-2" aria-label="Days">
        {DAYS.map((d) => (
          <Link
            key={d.id}
            href={`/days/${d.id}`}
            className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
              d.id === day.id ? `bg-gradient-to-r ${d.gradient} text-white shadow-md` : "bg-white text-[var(--ink-2)] ring-1 ring-[var(--line)] hover:bg-violet-50"
            }`}
          >
            Day {d.id}
          </Link>
        ))}
      </nav>

      {/* Hero */}
      <header className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${day.gradient} p-8 text-white shadow-2xl sm:p-10`}>
        <div className="absolute -right-16 -top-16 size-80 rounded-full bg-white/15 blur-2xl" />
        <Icon name={day.icon} className="absolute -bottom-6 right-6 size-48 text-white/10" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <span className="chip bg-white/20 text-white ring-1 ring-white/30">Day {day.id}</span>
            <span className="chip bg-white/20 text-white ring-1 ring-white/30">
              <Icon name="Calendar" className="size-3.5" /> {day.weekday}, {day.date}
            </span>
            <span className="chip bg-white/20 text-white ring-1 ring-white/30">
              <Icon name="Clock" className="size-3.5" /> {day.time} · {day.hours}h
            </span>
            {Object.entries(day.hoursByProgramme).map(([p, h]) => (
              <span key={p} className="chip bg-black/15 text-white">
                {p === "10h" ? "10-hour programme" : "6-hour programme"} · {h}h
              </span>
            ))}
          </div>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{day.theme}</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/90">{day.tagline}</p>
          <div className="no-print mt-6 flex flex-wrap gap-3">
            <DayDoneToggle day={day.id} />
            <Link href={`/assistant?day=${day.id}`} className="btn bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/25">
              <Bot className="size-4" /> Ask the AI coach about Day {day.id}
            </Link>
          </div>
        </div>
      </header>

      {/* In-page nav */}
      <nav className="no-print sticky top-16 z-30 -mx-4 flex gap-2 overflow-x-auto border-b border-[var(--line)] bg-[var(--bg)]/85 px-4 py-2 backdrop-blur">
        {SECTIONS.map(([idd, label]) => (
          <a key={idd} href={`#${idd}`} className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold text-[var(--ink-2)] hover:bg-violet-100 hover:text-violet-800">
            {label}
          </a>
        ))}
      </nav>

      {/* Modules */}
      <section id="modules" className="scroll-mt-32">
        <SectionTitle kicker="Table of contents" title="Modules & topics" sub={`${totalMin} minutes of content across ${day.modules.length} module blocks.`} />
        {/* time bar */}
        <div className="mb-6 flex h-4 w-full overflow-hidden rounded-full bg-slate-100" role="img" aria-label="Minutes per module">
          {day.modules.map((m, i) => (
            <div
              key={i}
              title={`Module ${m.number}: ${m.minutes} min`}
              style={{ width: `${(m.minutes / totalMin) * 100}%` }}
              className={`h-full border-r-2 border-white last:border-r-0 ${m.programme === "10h" ? "bg-[var(--series-1)]" : "bg-[var(--series-2)]"} ${i % 2 ? "opacity-70" : ""}`}
            />
          ))}
        </div>
        <div className="space-y-6">
          {day.modules.map((m) => (
            <article key={`${m.programme}-${m.number}`} className="card overflow-hidden">
              <div className="flex flex-wrap items-center gap-3 border-b border-[var(--line)] p-5">
                <div
                  className={`grid size-12 place-items-center rounded-2xl text-lg font-extrabold text-white shadow-md ${
                    m.programme === "10h" ? "bg-gradient-to-br from-blue-500 to-indigo-600" : "bg-gradient-to-br from-orange-400 to-rose-500"
                  }`}
                >
                  M{m.number}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)]">
                    {m.programme === "10h" ? "10-hour programme" : "6-hour programme"} · Module {m.number}
                  </div>
                  <h3 className="text-lg font-extrabold leading-snug">{m.title}</h3>
                </div>
                <span className="chip bg-violet-100 text-violet-800">
                  <Icon name="Clock" className="size-3.5" /> {m.minutes} min
                </span>
              </div>
              <div className="grid gap-4 p-5 md:grid-cols-2">
                {m.topics.map((t) => (
                  <div key={t.code} className="rounded-2xl border border-[var(--line)] bg-white p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-2 py-0.5 font-mono text-xs font-bold text-white">{t.code}</span>
                      <h4 className="font-bold">{t.title}</h4>
                    </div>
                    <ul className="space-y-1.5 text-sm">
                      {t.points.map((p) => (
                        <li key={p} className="flex gap-2">
                          <Icon name="CheckCircle2" className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                          {p}
                        </li>
                      ))}
                    </ul>
                    {t.insight && (
                      <p className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-900">
                        <Lightbulb className="size-4 shrink-0" /> {t.insight}
                      </p>
                    )}
                  </div>
                ))}
              </div>
              {m.exercise && (
                <div className="flex items-center gap-2 border-t border-[var(--line)] bg-gradient-to-r from-sky-50 to-violet-50 px-5 py-3 text-sm font-semibold text-sky-900">
                  <Icon name="Wrench" className="size-4" /> Hands-on: {m.exercise}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Takeaways */}
      <section id="takeaways" className="scroll-mt-32">
        <SectionTitle kicker="Remember this" title="Key takeaways" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {day.takeaways.map((t, i) => (
            <div key={t} className="card relative overflow-hidden p-5">
              <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${day.gradient}`} />
              <div className="text-gradient text-4xl font-extrabold">{i + 1}</div>
              <p className="mt-2 text-sm font-medium">{t}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Infographics */}
      <section id="visuals" className="scroll-mt-32">
        <SectionTitle kicker="Visual learning" title="Infographics" />
        <div className="grid gap-6">
          {day.infographics.map((g) => (
            <Infographic key={g.title} data={g} />
          ))}
        </div>
      </section>

      {/* Labs */}
      <section id="labs" className="scroll-mt-32">
        <SectionTitle kicker="Practice" title="Hands-on labs" sub="Do these during the session — and repeat them on your own projects." />
        <div className="grid gap-6 lg:grid-cols-2">
          {day.exercises.map((ex, i) => {
            const exId = `d${day.id}-e${i}`;
            return (
              <article key={ex.title} className="card flex flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-fuchsia-600">Lab {i + 1} · {ex.minutes} min</div>
                    <h3 className="text-lg font-extrabold">{ex.title}</h3>
                  </div>
                  <ExerciseToggle id={exId} />
                </div>
                <ol className="mt-4 space-y-2">
                  {ex.steps.map((s, j) => (
                    <li key={s} className="flex gap-3 text-sm">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">{j + 1}</span>
                      <span className="pt-0.5">{s}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
                  <span className="font-bold">Deliverable: </span>
                  {ex.deliverable}
                </div>
                {ex.promptIds && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--line)] pt-4">
                    {ex.promptIds.map((pid) => {
                      const p = getPrompt(pid);
                      if (!p) return null;
                      return (
                        <Link key={pid} href={`/assistant?prompt=${pid}`} className="chip bg-fuchsia-50 text-fuchsia-800 ring-1 ring-fuchsia-200 hover:bg-fuchsia-100">
                          <Wand2 className="size-3.5" /> {p.title}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Use cases */}
      <section id="use-cases" className="scroll-mt-32">
        <SectionTitle kicker="Industry" title="Industrial use cases" sub="Illustrative scenarios showing how today's ideas apply in real sectors." />
        <div className="grid gap-6 lg:grid-cols-3">
          {day.useCases.map((u) => (
            <UseCaseCard key={u.title} u={u} />
          ))}
        </div>
      </section>

      {/* Resources */}
      <section id="resources" className="scroll-mt-32">
        <SectionTitle kicker="Keep learning" title="Learning resources" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {day.resources.map((r) => (
            <ResourceCard key={r.url} r={r} />
          ))}
        </div>
      </section>

      {/* Implement next */}
      <section id="next" className="scroll-mt-32">
        <div className={`rounded-[2rem] bg-gradient-to-br ${day.gradient} p-[2px]`}>
          <div className="rounded-[calc(2rem-2px)] bg-white p-6 sm:p-8">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-600">After the session</div>
            <h2 className="mt-1 text-2xl font-extrabold">Implement on your project next week</h2>
            <ul className="mt-5 grid gap-3 md:grid-cols-3">
              {day.implementNext.map((t, i) => (
                <li key={t} className="flex gap-3 rounded-2xl bg-slate-50 p-4 text-sm">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${day.gradient} font-bold text-white`}>{i + 1}</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Prev / next */}
      <nav className="no-print flex items-center justify-between gap-4">
        {prev ? (
          <Link href={`/days/${prev.id}`} className="btn-ghost">
            <ArrowLeft className="size-4" /> Day {prev.id}: {prev.theme}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/days/${next.id}`} className="btn-primary">
            Day {next.id}: {next.theme} <ArrowRight className="size-4" />
          </Link>
        )}
      </nav>
    </div>
  );
}
