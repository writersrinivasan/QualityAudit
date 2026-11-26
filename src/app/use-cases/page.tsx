import type { Metadata } from "next";
import { DAYS } from "@/data/days";
import { SectionTitle } from "@/components/SectionTitle";
import { UseCaseExplorer } from "./UseCaseExplorer";

export const metadata: Metadata = { title: "Industry use cases" };

export default function UseCasesPage() {
  const all = DAYS.flatMap((d) => d.useCases.map((u) => ({ ...u, day: d.id })));
  return (
    <div>
      <SectionTitle
        kicker="Industry"
        title="AI quality audit use cases"
        sub="Illustrative scenarios (not real client case studies) showing how each day's techniques apply across sectors. Use them as discussion starters and as patterns for your own audits."
      />
      <UseCaseExplorer items={all} />
    </div>
  );
}
