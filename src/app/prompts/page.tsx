import type { Metadata } from "next";
import { SectionTitle } from "@/components/SectionTitle";
import { PromptLibrary } from "./PromptLibrary";

export const metadata: Metadata = { title: "Prompt library" };

export default function PromptsPage() {
  return (
    <div>
      <SectionTitle
        kicker="Reusable"
        title="Quality audit prompt library"
        sub="Copy a prompt, replace the {{placeholders}}, and run it in ChatGPT, Claude, Copilot, AgentVerse — or straight in this app's AI assistant. Every prompt demands evidence and labels its own confidence."
      />
      <PromptLibrary />
    </div>
  );
}
