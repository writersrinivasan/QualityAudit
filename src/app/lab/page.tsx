import type { Metadata } from "next";
import { SectionTitle } from "@/components/SectionTitle";
import { DefectLab } from "./DefectLab";

export const metadata: Metadata = { title: "Defect analytics lab" };

export default function LabPage() {
  return (
    <div>
      <SectionTitle
        kicker="Day 2 · Day 6 · Day 7"
        title="Defect analytics lab"
        sub="Load the practice workbook or upload your own defect register (CSV — in Excel use File → Save As → CSV). The file is processed entirely in your browser; nothing is uploaded unless you click “Generate AI insights”, which sends only the summary numbers."
      />
      <DefectLab />
    </div>
  );
}
