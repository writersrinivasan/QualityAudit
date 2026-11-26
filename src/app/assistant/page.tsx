import type { Metadata } from "next";
import { Suspense } from "react";
import { Assistant } from "./Assistant";

export const metadata: Metadata = { title: "AI assistant" };

export default function AssistantPage() {
  return (
    <Suspense fallback={<div className="card p-10 text-center text-[var(--ink-2)]">Loading assistant…</div>}>
      <Assistant />
    </Suspense>
  );
}
