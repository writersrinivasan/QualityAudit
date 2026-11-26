import type { Metadata } from "next";
import { RESOURCES } from "@/data/days";
import { SectionTitle } from "@/components/SectionTitle";
import { ResourceCard } from "@/components/cards";
import { Glossary } from "./Glossary";
import type { Resource } from "@/lib/types";

export const metadata: Metadata = { title: "Resources & glossary" };

const ORDER: Resource["kind"][] = ["Course", "Video", "Interactive", "Guide", "Docs", "Standard", "Tool"];
const LABEL: Record<Resource["kind"], string> = {
  Course: "Free courses",
  Video: "Videos",
  Interactive: "Interactive explainers & playgrounds",
  Guide: "Guides & articles",
  Docs: "Product documentation",
  Standard: "Standards & frameworks",
  Tool: "Tools",
};

export default function ResourcesPage() {
  const all = Object.values(RESOURCES) as Resource[];
  return (
    <div className="space-y-12">
      <SectionTitle
        kicker="Library"
        title="Learning resources"
        sub={`${all.length} curated links — courses, standards and docs to keep growing after the programme. External links open in a new tab.`}
      />
      {ORDER.map((k) => {
        const items = all.filter((r) => r.kind === k);
        if (!items.length) return null;
        return (
          <section key={k}>
            <h3 className="mb-3 text-lg font-extrabold">
              {LABEL[k]} <span className="text-sm font-semibold text-[var(--ink-2)]">({items.length})</span>
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((r) => (
                <ResourceCard key={r.url} r={r} />
              ))}
            </div>
          </section>
        );
      })}
      <section id="glossary" className="scroll-mt-24">
        <SectionTitle kicker="Plain-English" title="Glossary" />
        <Glossary />
      </section>
    </div>
  );
}
