"use client";

import Link from "next/link";
import Papa from "papaparse";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useMemo, useRef, useState } from "react";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { AlertTriangle, Download, FileSpreadsheet, Loader2, Sparkles, Upload } from "lucide-react";
import { analyze, type RawRow } from "@/lib/analyze";
import { sampleDefects, toCSV } from "@/data/sample-defects";
import { groqKeyStore, groqModelStore } from "@/lib/store";
import { streamChat } from "@/lib/groq";
import { downloadText } from "@/components/widgets";

const AGE_COLORS = ["#84b9f3", "#519ced", "#257de0", "#1757ac", "#b8b8b8"]; // ordinal blue ramp (+ gray = no date)
const SEV_COLORS: Record<string, string> = {
  Critical: "var(--sev-critical)",
  High: "var(--sev-high)",
  Medium: "var(--sev-medium)",
  Low: "var(--sev-low)",
  Unspecified: "#b8b8b8",
};
const tooltipStyle = { borderRadius: 12, border: "1px solid #e9e5f5", fontSize: 13 };
const axisTick = { fill: "#5b5675", fontSize: 12 };

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function DefectLab() {
  const [rows, setRows] = useState<RawRow[] | null>(null);
  const [source, setSource] = useState("");
  const [asOf, setAsOf] = useState(""); // set on first data load (avoids reading the clock during prerender)
  const [error, setError] = useState("");
  const [showTable, setShowTable] = useState(false);
  const [ai, setAi] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [key] = groqKeyStore.use();
  const [model] = groqModelStore.use();
  const fileRef = useRef<HTMLInputElement>(null);

  const toDate = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  const a = useMemo(() => (rows && asOf ? analyze(rows, toDate(asOf)) : null), [rows, asOf]);
  const ensureAsOf = () => {
    const v = asOf || todayISO();
    if (!asOf) setAsOf(v);
    return toDate(v);
  };

  const loadSample = () => {
    setRows(sampleDefects(ensureAsOf()));
    setSource("Practice workbook (synthetic data)");
    setError("");
    setAi("");
  };

  const onFile = (f: File) => {
    if (/\.xlsx?$/i.test(f.name)) {
      setError("Please save the Excel sheet as CSV first (File → Save As → CSV UTF-8), then upload the .csv file.");
      return;
    }
    Papa.parse<RawRow>(f, {
      header: true,
      skipEmptyLines: "greedy",
      complete: (res) => {
        if (!res.data.length) return setError("No rows found in that file.");
        ensureAsOf();
        setRows(res.data);
        setSource(f.name);
        setError("");
        setAi("");
      },
      error: (e) => setError(e.message),
    });
  };

  const runAI = async () => {
    if (!a) return;
    setAi("");
    setAiBusy(true);
    const summary = {
      asOf,
      totals: a.totals,
      bySeverity: a.bySeverity,
      openByModule: a.byModuleOpen,
      ageingOfOpen: a.ageing,
      weeklyRaisedClosed: a.weekly,
      recurringTitles: a.recurring,
      dataQualityIssues: a.issues.map((i) => `${i.kind}: ${i.detail}`),
    };
    try {
      await streamChat({
        key,
        model,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You are a senior quality data analyst helping a non-technical Quality auditor. Use ONLY the numbers given. Never invent numbers. Be concise and use markdown headings and bullet points.",
          },
          {
            role: "user",
            content: `Here are pre-computed metrics from a defect register (JSON):\n\n${JSON.stringify(summary, null, 2)}\n\nWrite:\n## Headline (1 sentence)\n## 3 key insights (each citing the numbers)\n## 3 risks for release readiness\n## 3 prioritised recommendations (with suggested owner type)\n## Data quality notes (what to clean before reporting)\n## What a human should verify in the source data`,
          },
        ],
        onToken: (t) => setAi((p) => p + t),
      });
    } catch (e) {
      setAi(`**Error:** ${(e as Error).message}`);
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="card flex flex-wrap items-end gap-3 p-5">
        <button type="button" className="btn-primary" onClick={loadSample}>
          <FileSpreadsheet className="size-4" /> Load practice workbook
        </button>
        <button type="button" className="btn-ghost" onClick={() => fileRef.current?.click()}>
          <Upload className="size-4" /> Upload CSV
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv,.xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
        <button type="button" className="btn-ghost" onClick={() => downloadText("practice-defect-register.csv", toCSV(sampleDefects(ensureAsOf())), "text/csv")}>
          <Download className="size-4" /> Download practice CSV
        </button>
        <label className="ml-auto text-sm font-semibold">
          <span className="mb-1 block text-xs uppercase tracking-wider text-[var(--ink-2)]">Ageing as of</span>
          <input type="date" value={asOf} onChange={(e) => e.target.value && setAsOf(e.target.value)} className="rounded-xl border border-[var(--line)] px-3 py-2" />
        </label>
      </div>
      {error && <p className="rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-800">{error}</p>}

      {!a && (
        <div className="card grid place-items-center gap-3 p-12 text-center">
          <div className="grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-lg">
            <FileSpreadsheet className="size-8" />
          </div>
          <h3 className="text-xl font-extrabold">Load data to build your quality dashboard</h3>
          <p className="max-w-xl text-sm text-[var(--ink-2)]">
            Columns are detected automatically — e.g. <em>ID / Key</em>, <em>Title / Summary</em>, <em>Module / Component</em>, <em>Severity / Priority</em>, <em>Status</em>,{" "}
            <em>Created / Raised</em>, <em>Resolved / Closed</em>. Works with Jira, Azure DevOps and spreadsheet exports.
          </p>
        </div>
      )}

      {a && (
        <>
          <p className="text-sm text-[var(--ink-2)]">
            Source: <span className="font-semibold text-[var(--ink)]">{source}</span> · {rows?.length} rows read · {a.totals.total} unique defects
          </p>

          {/* KPI tiles */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            <Kpi label="Total defects" value={a.totals.total} grad="from-violet-500 to-fuchsia-500" />
            <Kpi label="Open" value={a.totals.open} sub={`${pct(a.totals.open, a.totals.total)} of total`} grad="from-sky-500 to-indigo-500" />
            <Kpi label="Closed" value={a.totals.closed} sub={`${pct(a.totals.closed, a.totals.total)} of total`} grad="from-emerald-500 to-teal-500" />
            <Kpi label="Open Critical + High" value={a.totals.openCritHigh} grad="from-rose-500 to-orange-500" />
            <Kpi label="Open > 30 days" value={a.totals.over30} grad="from-amber-500 to-orange-500" />
            <Kpi label="Data-quality flags" value={a.issues.length} grad="from-slate-600 to-slate-800" />
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Defects by severity" sub="Open vs. closed — stacked">
              <ResponsiveContainer>
                <BarChart data={a.bySeverity} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barCategoryGap="30%">
                  <CartesianGrid vertical={false} stroke="#efedf5" />
                  <XAxis dataKey="severity" tickLine={false} axisLine={false} tick={axisTick} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={axisTick} />
                  <Tooltip cursor={{ fill: "rgb(124 58 237 / 0.06)" }} contentStyle={tooltipStyle} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Open" stackId="s" fill="#257de0" stroke="#fff" strokeWidth={2} />
                  <Bar dataKey="Closed" stackId="s" fill="#f47230" stroke="#fff" strokeWidth={2} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Open defects by module" sub="Top 10 modules, labels cleaned">
              <ResponsiveContainer>
                <BarChart data={a.byModuleOpen} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }} barCategoryGap="24%">
                  <CartesianGrid horizontal={false} stroke="#efedf5" />
                  <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={axisTick} />
                  <YAxis type="category" dataKey="module" width={120} tickLine={false} axisLine={false} tick={axisTick} />
                  <Tooltip cursor={{ fill: "rgb(124 58 237 / 0.06)" }} contentStyle={tooltipStyle} formatter={(v, n) => [v, n === "open" ? "Open" : n]} />
                  <Bar dataKey="open" name="Open" fill="#257de0" radius={[0, 4, 4, 0]} label={{ position: "right", fill: "#5b5675", fontSize: 12 }} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Ageing of open defects" sub={`Days open as of ${asOf}`}>
              <ResponsiveContainer>
                <BarChart data={a.ageing} margin={{ top: 16, right: 8, left: -20, bottom: 0 }} barCategoryGap="30%">
                  <CartesianGrid vertical={false} stroke="#efedf5" />
                  <XAxis dataKey="bucket" tickLine={false} axisLine={false} tick={axisTick} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={axisTick} />
                  <Tooltip cursor={{ fill: "rgb(124 58 237 / 0.06)" }} contentStyle={tooltipStyle} />
                  <Bar dataKey="count" name="Open defects" radius={[4, 4, 0, 0]} label={{ position: "top", fill: "#5b5675", fontSize: 12 }}>
                    {a.ageing.map((b, i) => (
                      <Cell key={b.bucket} fill={b.bucket === "No date" ? AGE_COLORS[4] : AGE_COLORS[i]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Weekly trend" sub="Defects raised vs. closed per week">
              <ResponsiveContainer>
                <LineChart data={a.weekly} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#efedf5" />
                  <XAxis dataKey="week" tickLine={false} axisLine={false} tick={axisTick} tickFormatter={(w: string) => w.slice(5)} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={axisTick} />
                  <Tooltip contentStyle={tooltipStyle} labelFormatter={(w) => `Week of ${w}`} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="Raised" stroke="#257de0" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: "#fff" }} />
                  <Line type="monotone" dataKey="Closed" stroke="#f47230" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: "#fff" }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Data quality + recurring */}
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="card p-5">
              <h3 className="flex items-center gap-2 font-extrabold">
                <AlertTriangle className="size-5 text-amber-500" /> Data-quality findings
              </h3>
              <p className="mb-3 text-sm text-[var(--ink-2)]">Fix these in the source before you report numbers to management.</p>
              {a.issues.length ? (
                <ul className="space-y-2">
                  {a.issues.map((i, k) => (
                    <li key={k} className="flex gap-3 rounded-xl bg-amber-50 p-3 text-sm">
                      <span className="chip h-fit shrink-0 bg-amber-200 !py-0.5 text-amber-900">{i.kind}</span>
                      <span>{i.detail}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">No data-quality issues detected.</p>
              )}
            </div>
            <div className="card p-5">
              <h3 className="font-extrabold">Recurring issues</h3>
              <p className="mb-3 text-sm text-[var(--ink-2)]">Titles that repeat (first 5 words) — candidates for root-cause analysis.</p>
              {a.recurring.length ? (
                <ul className="space-y-2">
                  {a.recurring.map((r) => (
                    <li key={r.title} className="flex items-center gap-3 text-sm">
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-100 font-bold text-violet-800">×{r.count}</span>
                      <span className="capitalize">{r.title}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[var(--ink-2)]">No repeating titles found.</p>
              )}
            </div>
          </div>

          {/* AI insights */}
          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 p-5 text-white">
              <Sparkles className="size-6" />
              <div className="flex-1">
                <h3 className="font-extrabold">AI insights (Groq)</h3>
                <p className="text-sm text-white/85">Sends only the summary numbers above — never the raw rows. Verify every statement against the charts.</p>
              </div>
              {key ? (
                <button type="button" onClick={runAI} disabled={aiBusy} className="btn bg-white text-violet-700 hover:bg-violet-50">
                  {aiBusy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} Generate AI insights
                </button>
              ) : (
                <Link href="/assistant" className="btn bg-white text-violet-700">
                  Add your Groq key first →
                </Link>
              )}
            </div>
            {ai && (
              <div className="prose-chat p-5">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{ai}</ReactMarkdown>
              </div>
            )}
          </div>

          {/* Table view */}
          <div className="card p-5">
            <button type="button" className="btn-ghost" onClick={() => setShowTable((s) => !s)}>
              {showTable ? "Hide" : "Show"} cleaned data table ({a.defects.length} rows)
            </button>
            {showTable && (
              <div className="mt-4 max-h-[480px] overflow-auto rounded-xl border border-[var(--line)]">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-violet-50 text-xs uppercase tracking-wider">
                    <tr>
                      {["ID", "Title", "Module", "Severity", "Status", "Open?", "Age (days)"].map((h) => (
                        <th key={h} className="px-3 py-2">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {a.defects.map((d) => (
                      <tr key={d.id} className="border-t border-[var(--line)]">
                        <td className="px-3 py-1.5 font-mono text-xs">{d.id}</td>
                        <td className="px-3 py-1.5">{d.title}</td>
                        <td className="px-3 py-1.5">{d.module}</td>
                        <td className="px-3 py-1.5">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="size-2.5 rounded-full" style={{ background: SEV_COLORS[d.severity] }} />
                            {d.severity}
                          </span>
                        </td>
                        <td className="px-3 py-1.5">{d.status}</td>
                        <td className="px-3 py-1.5">{d.isOpen ? "Open" : "Closed"}</td>
                        <td className="px-3 py-1.5 tabular-nums">{d.ageDays ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "—");

function Kpi({ label, value, sub, grad }: { label: string; value: number; sub?: string; grad: string }) {
  return (
    <div className="card relative overflow-hidden p-4">
      <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${grad}`} />
      <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)]">{label}</div>
      <div className="mt-1 text-3xl font-extrabold tabular-nums">{value}</div>
      {sub && <div className="text-xs text-[var(--ink-2)]">{sub}</div>}
    </div>
  );
}

function ChartCard({ title, sub, children }: { title: string; sub: string; children: React.ReactElement }) {
  return (
    <div className="card p-5">
      <h3 className="font-extrabold">{title}</h3>
      <p className="mb-3 text-sm text-[var(--ink-2)]">{sub}</p>
      <div className="h-72 w-full">{children}</div>
    </div>
  );
}
