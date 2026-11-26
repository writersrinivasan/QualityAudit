# AI Quality Audit Academy

Companion web app for the **AI-Powered Quality Auditing & Assurance** programme (10-hour + 6-hour tracks, 03–11 Dec 2026).
Participants keep using it after the workshop: lessons, infographics, use cases, prompts, templates, a defect analytics lab and a BYOK Groq AI assistant.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production
```

## What's inside

| Route | What it does |
|---|---|
| `/` | Programme overview, 7-day journey, hours chart, progress ring |
| `/days/1` … `/days/7` | Modules & topics, takeaways, infographics, hands-on labs, industry use cases, resources, "implement next" |
| `/use-cases` | All 21 industry scenarios, filter by industry/day |
| `/prompts` | 23 audit prompts — copy, preview, download as Markdown, or open in the assistant |
| `/lab` | Upload a defect CSV (Jira / Azure DevOps / Excel export) → KPIs, charts, data-quality checks, AI insights |
| `/toolkit` | Findings register, risk register, action tracker, issue log (CSV) + handover pack, report, agent instructions, evidence card (MD) + interactive lifecycle checklist |
| `/resources` | Curated courses, standards, docs + searchable glossary |
| `/assistant` | Groq chat with 6 modes (QA Coach, Requirement Reviewer, Code Explainer, Test Evidence Reviewer, Report Writer, Quality Review Agent); `?day=N` adds that day's syllabus as context, `?prompt=id` preloads a library prompt |

## Editing content

All content is plain TypeScript data — no CMS needed:

- `src/data/days.ts` — days, modules, topics, infographics, labs, use cases, resources
- `src/data/prompts.ts` — prompt library
- `src/data/toolkit.ts` — downloadable templates and the lifecycle checklist
- `src/data/glossary.ts` — glossary terms
- `src/data/sample-defects.ts` — synthetic practice data (contains deliberate data-quality problems)

Infographics are declared as data (`flow`, `wheel`, `cycle`, `compare`, `pyramid`, `matrix`) and rendered by `src/components/infographics/Infographic.tsx`.

## AI assistant (BYOK Groq)

- Each participant creates a free key at <https://console.groq.com/keys> and pastes it into **AI settings**.
- The key is stored in the participant's browser (localStorage) and sent per request to `/api/chat`, which streams from Groq. The server never stores or logs it.
- The model list is fetched live from Groq for that key, so new Groq models appear automatically.
- The Analytics Lab sends only aggregated metrics to the AI — never raw rows.

## Deploy (permanent access)

Recommended: **Vercel** (free tier is enough).

1. Push this folder to a GitHub repository.
2. Import it at <https://vercel.com/new> → Deploy. No environment variables are needed (keys are BYOK).
3. Share the URL with participants. Add a custom domain if you like.

Alternatives: Netlify, Render, Azure Static Web Apps + Functions, or any Node host (`npm run build && npm start`). The `/api/*` routes need a Node runtime, so a pure static export won't work.

## Before each cohort

- Click through `/resources` and the day pages to confirm external links still work.
- Update dates/times in `src/data/days.ts`.
- AgentVerse is referenced as the organisation's in-house platform; no link is included.

## Tech stack

Next.js 16 (App Router, React 19) · TypeScript · Tailwind CSS v4 · Recharts (data charts) · Motion (animation) · Lucide icons · PapaParse (CSV) · react-markdown + remark-gfm · Groq OpenAI-compatible API.
