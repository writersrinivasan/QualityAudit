import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { DAYS, TOTAL_HOURS } from "@/data/days";
import { PROMPTS } from "@/data/prompts";
import { TEMPLATES } from "@/data/toolkit";
import { Icon, type IconName } from "@/components/Icon";
import { HoursChart } from "@/components/charts/HoursChart";
import { ProgressRing } from "@/components/widgets";
import { Infographic } from "@/components/infographics/Infographic";
import { SectionTitle } from "@/components/SectionTitle";

const TOOLS: { href: string; title: string; desc: string; icon: IconName; grad: string }[] = [
  { href: "/prompts", title: "Prompt library", desc: `${PROMPTS.length} ready-to-use audit prompts`, icon: "Wand2", grad: "from-violet-500 to-fuchsia-500" },
  { href: "/lab", title: "Defect analytics lab", desc: "Upload a CSV → instant quality dashboard", icon: "BarChart3", grad: "from-sky-500 to-indigo-500" },
  { href: "/toolkit", title: "Audit toolkit", desc: `${TEMPLATES.length} templates + lifecycle checklist`, icon: "Briefcase", grad: "from-emerald-500 to-teal-500" },
  { href: "/use-cases", title: "Industry use cases", desc: "21 scenarios across 15+ industries", icon: "Factory", grad: "from-amber-500 to-orange-500" },
  { href: "/resources", title: "Resources & glossary", desc: "Curated courses, standards, docs", icon: "Library", grad: "from-rose-500 to-pink-500" },
  { href: "/assistant", title: "AI assistant (Groq)", desc: "Bring your own key — chat, review, draft", icon: "Bot", grad: "from-fuchsia-500 to-orange-400" },
];

export default function Home() {
  const moduleCount = DAYS.reduce((s, d) => s + d.modules.length, 0);
  const exerciseCount = DAYS.reduce((s, d) => s + d.exercises.length, 0);
  const hoursData = DAYS.map((d) => ({
    day: `Day ${d.id}`,
    "10-hour programme": d.hoursByProgramme["10h"] ?? 0,
    "6-hour programme": d.hoursByProgramme["6h"] ?? 0,
  }));

  return (
    <div className="space-y-14">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-700 via-fuchsia-600 to-orange-500 p-8 text-white shadow-2xl shadow-fuchsia-500/25 sm:p-12">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-32 left-1/3 size-96 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="relative grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <span className="chip bg-white/15 text-white ring-1 ring-white/30">
              <Sparkles className="size-3.5" /> 03 – 11 December 2026 · {TOTAL_HOURS}-hour programme
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              AI-Powered Quality Auditing & Assurance
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-white/85">
              Your permanent companion for auditing the Agentic AI software lifecycle — day-wise lessons, infographics,
              industry use cases, prompts, templates, a data lab and an AI assistant you can keep using after the workshop.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/days/1" className="btn bg-white text-violet-700 hover:bg-violet-50">
                Start with Day 1 <ArrowRight className="size-4" />
              </Link>
              <Link href="/assistant" className="btn bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/25">
                <Icon name="Bot" className="size-4" /> Open AI assistant
              </Link>
            </div>
          </div>
          <div className="rounded-3xl bg-white/95 p-6 text-[var(--ink)] shadow-xl">
            <div className="mb-3 text-sm font-bold uppercase tracking-wider text-violet-600">Your progress</div>
            <ProgressRing total={DAYS.length} />
            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              {[
                [String(TOTAL_HOURS), "hours"],
                [String(moduleCount), "module blocks"],
                [String(exerciseCount), "hands-on labs"],
              ].map(([n, l]) => (
                <div key={l} className="rounded-2xl bg-violet-50 p-3">
                  <div className="text-2xl font-extrabold text-violet-700">{n}</div>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-2)]">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* JOURNEY */}
      <section>
        <SectionTitle kicker="Learning journey" title="Seven days, two programmes, one outcome" />
        <div className="mb-6 flex flex-wrap gap-3 text-sm">
          <span className="chip bg-blue-100 text-blue-800">
            <span className="size-2.5 rounded-full bg-[var(--series-1)]" /> 10-hour programme · Days 1–5
          </span>
          <span className="chip bg-orange-100 text-orange-800">
            <span className="size-2.5 rounded-full bg-[var(--series-2)]" /> 6-hour foundations programme · Days 5–7
          </span>
        </div>
        <ol className="relative grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {DAYS.map((d) => (
            <li key={d.id}>
              <Link href={`/days/${d.id}`} className="group card flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-2xl">
                <div className={`relative bg-gradient-to-br ${d.gradient} p-5 text-white`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Day {d.id}</div>
                      <div className="text-sm font-semibold">
                        {d.weekday}, {d.date}
                      </div>
                    </div>
                    <div className="grid size-11 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/30">
                      <Icon name={d.icon} className="size-6" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-white/90">
                    <Icon name="Clock" className="size-3.5" /> {d.time} · {d.hours}h
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-extrabold leading-snug">{d.theme}</h3>
                  <p className="mt-1 text-sm text-[var(--ink-2)]">{d.tagline}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {d.modules.map((m) => (
                      <span
                        key={`${m.programme}-${m.number}`}
                        className={`chip !px-2 !py-0.5 !text-[11px] ${m.programme === "10h" ? "bg-blue-50 text-blue-800" : "bg-orange-50 text-orange-800"}`}
                      >
                        M{m.number} · {m.minutes}m
                      </span>
                    ))}
                  </div>
                  <span className="mt-auto pt-4 text-sm font-bold text-violet-700 group-hover:underline">
                    Open day <ArrowRight className="inline size-4" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
          <li className="card flex flex-col justify-center bg-gradient-to-br from-slate-900 to-violet-950 p-6 text-white">
            <Icon name="Award" className="size-10 text-amber-300" />
            <h3 className="mt-3 text-xl font-extrabold">Final deliverable</h3>
            <p className="mt-1 text-sm text-white/75">
              An End-to-End Quality Audit Review Pack: findings register, dashboard, quality summary, developer handover and presentation.
            </p>
            <Link href="/toolkit" className="mt-4 text-sm font-bold text-amber-300 hover:underline">
              Get the templates →
            </Link>
          </li>
        </ol>
      </section>

      {/* HOURS + HOW TO USE */}
      <section className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="card p-6">
          <h3 className="text-lg font-extrabold">Programme hours by day</h3>
          <p className="mb-4 text-sm text-[var(--ink-2)]">Day 5 is shared: the 10-hour programme closes and the 6-hour programme begins.</p>
          <HoursChart data={hoursData} />
        </div>
        <Infographic
          data={{
            kind: "flow",
            title: "How to use this app after the workshop",
            caption: "A repeatable loop for every audit you run.",
            steps: [
              { label: "Learn", desc: "Revisit the day's lesson & infographics", icon: "GraduationCap" },
              { label: "Prompt", desc: "Copy a proven audit prompt", icon: "Wand2" },
              { label: "Analyse", desc: "Drop your defect CSV in the lab", icon: "BarChart3" },
              { label: "Document", desc: "Fill the register & handover", icon: "FileText" },
              { label: "Ask AI", desc: "Draft & critique with Groq", icon: "Bot" },
            ],
          }}
        />
      </section>

      {/* TOOLS */}
      <section>
        <SectionTitle kicker="One-stop toolkit" title="Everything you need to implement on Monday" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.href} href={t.href} className="group card flex items-center gap-4 p-5 transition hover:-translate-y-0.5">
              <div className={`grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${t.grad} text-white shadow-lg`}>
                <Icon name={t.icon} className="size-7" />
              </div>
              <div>
                <div className="font-extrabold group-hover:text-violet-700">{t.title}</div>
                <div className="text-sm text-[var(--ink-2)]">{t.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
