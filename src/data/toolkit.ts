import type { IconName } from "@/components/Icon";
import { getPrompt } from "./prompts";

export type Template = {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  filename: string;
  mime: string;
  days: number[];
  content: string;
};

const csv = (rows: string[][]) =>
  rows.map((r) => r.map((v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(",")).join("\n");

export const TEMPLATES: Template[] = [
  {
    id: "findings-register",
    title: "Audit Findings Register",
    description: "Evidence-based findings with interpretation, risk, severity, owner and closure — opens in Excel.",
    icon: "Table",
    filename: "audit-findings-register.csv",
    mime: "text/csv",
    days: [4, 5, 7],
    content: csv([
      ["Finding ID", "Date", "Lifecycle stage", "Artefact & version", "Reference (req/code/test)", "Evidence (what was observed)", "Interpretation", "Risk / impact", "Severity", "Classification", "Recommendation", "Receiving team", "Owner", "Due date", "Developer response", "Status", "Closure evidence", "AI tool / model used", "Prompt ref", "Verified by"],
      ["QA-001", "2026-12-08", "Requirements", "Loan BRD v1.3", "REQ-14", "REQ-14 says 'response should be fast' with no measure", "Requirement cannot be tested objectively", "Performance disputes at UAT; release delay", "Medium", "Confirmed defect", "Define target e.g. p95 ≤ 2s for 100 concurrent users", "Product", "", "", "", "Open", "", "Groq llama-3.3-70b", "req-completeness", ""],
      ["QA-002", "2026-12-08", "AI-assisted development", "payments.py @ commit abc123", "Line 42", "GST rate 0.18 typed directly in code", "Rate change requires a code release", "Wrong tax charged if rate changes", "High", "Needs specialist validation", "Move rate to governed configuration; add regression test", "Payments dev", "", "", "", "Open", "", "Claude", "code-explain", ""],
    ]),
  },
  {
    id: "risk-register",
    title: "Risk Register",
    description: "Potential risks with likelihood × impact scoring, owner and mitigation.",
    icon: "ShieldAlert",
    filename: "risk-register.csv",
    mime: "text/csv",
    days: [2, 7],
    content: csv([
      ["Risk ID", "Description (cause → event → consequence)", "Category", "Likelihood (1-5)", "Impact (1-5)", "Score", "Owner", "Mitigation", "Trigger to watch", "Status", "Review date"],
      ["R-01", "Chatbot uses ungrounded answers → quotes wrong rate → customer complaint & regulatory risk", "AI behaviour", "3", "5", "15", "", "Ground answers on approved rate sheet; cite source", "Rate questions failing in monitoring", "Open", ""],
    ]),
  },
  {
    id: "action-tracker",
    title: "Action Tracker",
    description: "Corrective actions with owner, due date and closure evidence.",
    icon: "ListChecks",
    filename: "action-tracker.csv",
    mime: "text/csv",
    days: [2, 4, 7],
    content: csv([
      ["Action ID", "Linked finding", "Action", "Owner", "Due date", "Status", "Last update", "Closure evidence", "Verified by QA (Y/N)"],
      ["A-01", "QA-002", "Move GST rate to configuration service", "", "", "Not started", "", "", "N"],
    ]),
  },
  {
    id: "issue-log",
    title: "Issue Log",
    description: "Issues that have already happened, with severity, status and linked evidence.",
    icon: "Bug",
    filename: "issue-log.csv",
    mime: "text/csv",
    days: [2, 7],
    content: csv([["Issue ID", "Date raised", "Raised by", "Description", "Severity", "Module", "Status", "Evidence link", "Owner", "Resolution", "Date closed"]]),
  },
  {
    id: "handover-pack",
    title: "Developer Handover Pack",
    description: "Ready-to-fill Markdown document for handing findings to a development team.",
    icon: "Handshake",
    filename: "developer-handover-pack.md",
    mime: "text/markdown",
    days: [3, 4, 7],
    content: `# Quality Audit — Developer Handover Pack

**Product / release:** _name, version_
**Review period:** _dates_
**Prepared by:** _name, role_   **Reviewed by:** _name_
**Receiving team(s):** _teams_

## 1. Purpose and scope
- What was reviewed: _requirements v…, code excerpts…, test report…, defect export dated…_
- What was NOT reviewed: _…_

## 2. Summary
| Priority | Finding ID | Title | Severity | Classification | Receiving team | Due date |
|---|---|---|---|---|---|---|
| 1 | QA-001 | | | Confirmed defect | | |

## 3. Critical & high findings (detail)
### QA-001 — _title_
- **Evidence:** _what was observed, artefact, version, location_
- **Interpretation:** _what it means against the requirement_
- **Impact:** _who/what is affected_
- **Recommendation:** _specific, testable fix_
- **Closure evidence required:** _e.g. passing test TC-…, config screenshot_

## 4. Items needing specialist validation
| Finding ID | Question | Specialist | Why AI/QA cannot confirm |
|---|---|---|---|

## 5. Tracking
- Tracker: _link_
- Review cadence: _e.g. twice weekly stand-up_
- Escalation path: _name_

## 6. Limitations
- _Scope limits, data limits, AI-assistance used and how it was verified_

## 7. Sign-off
| Role | Name | Date |
|---|---|---|
| QA reviewer | | |
| Dev lead (received) | | |
`,
  },
  {
    id: "audit-report",
    title: "Quality Audit Report",
    description: "One-page executive report structure (pyramid style).",
    icon: "FileText",
    filename: "quality-audit-report.md",
    mime: "text/markdown",
    days: [3, 5, 7],
    content: `# Quality Audit Report — _Product / Release_

**Headline:** _One sentence — overall quality position and release recommendation._

## Top 3 risks
1. _Risk — business impact in plain language (Finding ID)_
2. _…_
3. _…_

## Key metrics
- Open defects: _n_ (Critical _n_, High _n_)
- Open > 30 days: _n_
- Test pass rate: _x%_ of _n_ executed
- Requirements fully traced: _x / y_

## Decisions / support needed
- _…_

## Findings summary
| ID | Title | Severity | Classification | Owner |
|---|---|---|---|---|

## Limitations
- _What was out of scope, data limits, AI tools used and how outputs were verified._

## Approval
Reviewed and approved by: _name, date_
`,
  },
  {
    id: "agent-instructions",
    title: "Quality Review Agent instructions",
    description: "Paste into a Custom GPT, Claude Project, Copilot Studio, AgentVerse — or this app's Agent mode.",
    icon: "Bot",
    filename: "quality-review-agent-instructions.md",
    mime: "text/markdown",
    days: [3, 7],
    content: getPrompt("agent-instructions")?.template ?? "",
  },
  {
    id: "evidence-card",
    title: "AI Evidence Card",
    description: "Make every AI-assisted observation reproducible.",
    icon: "Fingerprint",
    filename: "ai-evidence-card.md",
    mime: "text/markdown",
    days: [5],
    content: `# AI Evidence Card

| Field | Value |
|---|---|
| Finding ID | |
| Source artefact(s) & version | |
| Date / time | |
| AI tool & model | |
| Prompt (or prompt-library ID) | |
| Input given to the AI | |
| AI output (summary) | |
| Human verification performed | |
| Result of verification | Confirmed / Changed / Rejected |
| Verified by | |
`,
  },
];

export type ChecklistStage = { id: string; stage: string; icon: IconName; items: string[] };

export const LIFECYCLE_CHECKLIST: ChecklistStage[] = [
  {
    id: "req",
    stage: "Requirements & planning",
    icon: "FileText",
    items: [
      "Every requirement has measurable acceptance criteria",
      "AI features state their allowed knowledge sources and topics",
      "Non-functional needs (performance, security, privacy) are specified",
      "Human-approval points for AI actions are defined",
      "Requirements are versioned and approved by an owner",
    ],
  },
  {
    id: "design",
    stage: "Design & architecture",
    icon: "Layers",
    items: [
      "Design traces back to requirement IDs",
      "Agent tools and permissions are listed and minimal",
      "Data flows show where sensitive data goes",
      "Untrusted inputs (uploads, web, email) are identified",
      "AI-generated design summaries were reviewed by a human",
    ],
  },
  {
    id: "dev",
    stage: "AI-assisted development",
    icon: "Code",
    items: [
      "AI-generated code is peer-reviewed by a developer",
      "No hard-coded secrets, rates or URLs",
      "Input validation and error handling exist for key functions",
      "Prompts / agent instructions are version-controlled",
      "Third-party models and libraries are approved",
    ],
  },
  {
    id: "test",
    stage: "Testing & validation",
    icon: "TestTube",
    items: [
      "Each acceptance criterion maps to at least one test",
      "Positive, negative, boundary and exception tests exist",
      "Every Pass/Fail has evidence attached",
      "AI behaviour tested: hallucination, off-topic, injection, bias",
      "Repeated failures analysed for root cause",
    ],
  },
  {
    id: "release",
    stage: "Release readiness",
    icon: "Rocket",
    items: [
      "No open Critical defects without documented acceptance",
      "Open High defects have owners and dates",
      "Untested requirements are listed and accepted by the owner",
      "Agent logs and monitoring are switched on",
      "Rollback plan exists",
    ],
  },
  {
    id: "monitor",
    stage: "Post-release monitoring",
    icon: "Activity",
    items: [
      "User feedback and incidents are tracked",
      "AI output quality is sampled and reviewed regularly",
      "Model / prompt changes go through change control",
      "Drift or degradation triggers re-testing",
      "Lessons learned feed back into requirements",
    ],
  },
];
