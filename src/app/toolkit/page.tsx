import type { Metadata } from "next";
import { TEMPLATES } from "@/data/toolkit";
import { SectionTitle } from "@/components/SectionTitle";
import { Icon } from "@/components/Icon";
import { CopyButton, DownloadButton } from "@/components/widgets";
import { Checklist } from "./Checklist";

export const metadata: Metadata = { title: "Audit toolkit" };

const GRADS = ["from-violet-500 to-fuchsia-500", "from-rose-500 to-orange-500", "from-emerald-500 to-teal-500", "from-sky-500 to-indigo-500"];

export default function ToolkitPage() {
  return (
    <div className="space-y-14">
      <section>
        <SectionTitle
          kicker="Templates"
          title="Audit toolkit"
          sub="Download, fill in and reuse. CSV files open directly in Excel; Markdown files open in any editor, Word (paste) or Confluence."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TEMPLATES.map((t, i) => (
            <article key={t.id} className="card flex flex-col p-5">
              <div className={`mb-3 grid size-12 place-items-center rounded-2xl bg-gradient-to-br ${GRADS[i % 4]} text-white shadow-md`}>
                <Icon name={t.icon} className="size-6" />
              </div>
              <h3 className="font-extrabold">{t.title}</h3>
              <p className="mt-1 flex-1 text-sm text-[var(--ink-2)]">{t.description}</p>
              <div className="mt-2 text-xs font-semibold text-[var(--ink-2)]">
                {t.filename.split(".").pop()?.toUpperCase()} · used on Day {t.days.join(", ")}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <DownloadButton filename={t.filename} content={t.content} mime={t.mime} />
                <CopyButton text={t.content} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="checklist" className="scroll-mt-24">
        <SectionTitle
          kicker="Interactive"
          title="Lifecycle audit checklist"
          sub="Tick items as you audit a project, add your own checks, and export to Markdown. Your ticks are saved in this browser."
        />
        <Checklist />
      </section>
    </div>
  );
}
