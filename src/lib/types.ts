import type { IconName } from "@/components/Icon";

export type Programme = "10h" | "6h";

export type Topic = {
  code: string;
  title: string;
  points: string[];
  /** One-line "why it matters to an auditor" note. */
  insight?: string;
};

export type ModuleBlock = {
  programme: Programme;
  number: number;
  title: string;
  minutes: number;
  topics: Topic[];
  exercise?: string;
};

export type InfoItem = { label: string; desc: string; icon: IconName };

export type Infographic =
  | { kind: "flow"; title: string; caption?: string; steps: InfoItem[] }
  | { kind: "wheel"; title: string; caption?: string; center: string; items: InfoItem[] }
  | { kind: "cycle"; title: string; caption?: string; items: InfoItem[] }
  | {
      kind: "compare";
      title: string;
      caption?: string;
      columns: { heading: string; icon: IconName; points: string[] }[];
    }
  | { kind: "pyramid"; title: string; caption?: string; levels: { label: string; desc: string }[] }
  | { kind: "matrix"; title: string; caption?: string; cells: InfoItem[] };

export type ResourceKind = "Docs" | "Course" | "Video" | "Standard" | "Guide" | "Tool" | "Interactive";

export type Resource = {
  title: string;
  url: string;
  kind: ResourceKind;
  source: string;
  note?: string;
};

export type UseCase = {
  industry: string;
  icon: IconName;
  title: string;
  scenario: string;
  aiApproach: string;
  qaCheckpoint: string;
  outcome: string;
};

export type Exercise = {
  title: string;
  minutes: number;
  steps: string[];
  deliverable: string;
  /** id from the prompt library to try in the assistant */
  promptIds?: string[];
};

export type Day = {
  id: number;
  date: string;
  weekday: string;
  time: string;
  hours: number;
  hoursByProgramme: Partial<Record<Programme, number>>;
  theme: string;
  tagline: string;
  gradient: string; // tailwind gradient classes
  accent: string; // hex for small accents
  icon: IconName;
  modules: ModuleBlock[];
  takeaways: string[];
  infographics: Infographic[];
  exercises: Exercise[];
  useCases: UseCase[];
  resources: Resource[];
  implementNext: string[];
};
