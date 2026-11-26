// Defect-register analysis used by the Analytics Lab. Pure functions, no AI:
// every number shown in the Lab can be re-checked in Excel.

export type RawRow = Record<string, string>;

export const SEVERITIES = ["Critical", "High", "Medium", "Low", "Unspecified"] as const;
export type Severity = (typeof SEVERITIES)[number];
export const AGE_BUCKETS = ["0–7 days", "8–14 days", "15–30 days", ">30 days", "No date"] as const;

export type Defect = {
  id: string;
  title: string;
  module: string;
  severity: Severity;
  status: string;
  isOpen: boolean;
  raised: Date | null;
  closed: Date | null;
  ageDays: number | null;
};

export type DataIssue = { kind: "Missing value" | "Duplicate ID" | "Label variants" | "Bad date"; detail: string };

export type Analysis = {
  columns: Record<keyof typeof FIELD_ALIASES, string | null>;
  defects: Defect[];
  issues: DataIssue[];
  totals: { total: number; open: number; closed: number; openCritHigh: number; over30: number };
  bySeverity: { severity: Severity; Open: number; Closed: number }[];
  byModuleOpen: { module: string; open: number; total: number }[];
  ageing: { bucket: string; count: number }[];
  weekly: { week: string; Raised: number; Closed: number }[];
  recurring: { title: string; count: number }[];
};

const FIELD_ALIASES = {
  id: ["id", "defect id", "bug id", "key", "issue key", "issue id", "ticket", "defect"],
  title: ["title", "summary", "description", "name", "defect title"],
  module: ["module", "component", "area", "feature", "functional area"],
  severity: ["severity", "priority", "sev", "criticality"],
  status: ["status", "state"],
  raised: ["raised", "raised date", "created", "created date", "opened", "date raised", "reported", "logged date", "date"],
  closed: ["closed", "closed date", "resolved", "resolved date", "date closed", "fixed date"],
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function mapColumns(headers: string[]) {
  const out = {} as Record<keyof typeof FIELD_ALIASES, string | null>;
  for (const field of Object.keys(FIELD_ALIASES) as (keyof typeof FIELD_ALIASES)[]) {
    const aliases = FIELD_ALIASES[field];
    out[field] =
      headers.find((h) => aliases.includes(norm(h))) ??
      headers.find((h) => aliases.some((a) => norm(h).includes(a))) ??
      null;
  }
  return out;
}

export function normSeverity(v: string): Severity {
  const s = norm(v);
  if (!s) return "Unspecified";
  if (/^(critical|crit|blocker|s1|p1|sev 1|1 critical|urgent|showstopper)/.test(s)) return "Critical";
  if (/^(high|major|s2|p2|sev 2|2 high)/.test(s)) return "High";
  if (/^(medium|med|moderate|normal|s3|p3|sev 3|3 medium)/.test(s)) return "Medium";
  if (/^(low|minor|trivial|cosmetic|s4|p4|s5|p5|sev 4|4 low)/.test(s)) return "Low";
  return "Unspecified";
}

const CLOSED_RE = /^(closed|resolved|done|fixed|verified|rejected|duplicate|won t fix|wont fix|cancelled|canceled|not a bug)/;
export const isClosedStatus = (v: string) => CLOSED_RE.test(norm(v));

export function parseDate(v: string): Date | null {
  const s = v?.trim();
  if (!s) return null;
  // ISO yyyy-mm-dd
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  // dd/mm/yyyy or dd-mm-yyyy (assume day first, common outside the US)
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (m) {
    const y = +m[3] < 100 ? 2000 + +m[3] : +m[3];
    let d = +m[1];
    let mo = +m[2];
    if (mo > 12 && d <= 12) [d, mo] = [mo, d];
    return new Date(y, mo - 1, d);
  }
  // Excel serial number
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    const t = Math.round((parseFloat(s) - 25569) * 86400 * 1000);
    const dt = new Date(t);
    return new Date(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
  }
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : new Date(t);
}

const DAY = 86_400_000;
const dayDiff = (a: Date, b: Date) => Math.floor((a.getTime() - b.getTime()) / DAY);

function weekKey(d: Date) {
  const monday = new Date(d);
  monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return monday.toISOString().slice(0, 10);
}

export function analyze(rows: RawRow[], asOf: Date): Analysis {
  const headers = rows.length ? Object.keys(rows[0]) : [];
  const columns = mapColumns(headers);
  const get = (r: RawRow, f: keyof typeof FIELD_ALIASES) => (columns[f] ? (r[columns[f]!] ?? "").trim() : "");
  const issues: DataIssue[] = [];

  // Missing-value counts on the important fields
  for (const f of ["id", "title", "module", "severity", "status", "raised"] as const) {
    if (!columns[f]) {
      issues.push({ kind: "Missing value", detail: `No "${f}" column found — related metrics are limited.` });
      continue;
    }
    const missing = rows.filter((r) => !get(r, f)).length;
    if (missing) issues.push({ kind: "Missing value", detail: `${missing} row(s) have a blank ${columns[f]}.` });
  }

  // Duplicate IDs
  const idCounts = new Map<string, number>();
  rows.forEach((r) => {
    const id = get(r, "id");
    if (id) idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
  });
  const dups = [...idCounts].filter(([, c]) => c > 1);
  if (dups.length)
    issues.push({
      kind: "Duplicate ID",
      detail: `${dups.length} ID(s) appear more than once: ${dups.slice(0, 6).map(([id, c]) => `${id} (×${c})`).join(", ")}${dups.length > 6 ? "…" : ""}`,
    });

  // Label variants (same meaning, different spelling)
  const variantCheck = (f: "module" | "severity" | "status", keyFn: (v: string) => string) => {
    const groups = new Map<string, Set<string>>();
    rows.forEach((r) => {
      const raw = get(r, f);
      if (!raw) return;
      const k = keyFn(raw);
      if (!groups.has(k)) groups.set(k, new Set());
      groups.get(k)!.add(raw);
    });
    for (const [, set] of groups)
      if (set.size > 1)
        issues.push({ kind: "Label variants", detail: `${columns[f]}: ${[...set].map((s) => `"${s}"`).join(", ")} look like the same value.` });
  };
  const looseKey = (v: string) => norm(v).replace(/\s+/g, "");
  variantCheck("module", looseKey);
  variantCheck("severity", (v) => (normSeverity(v) === "Unspecified" ? looseKey(v) : normSeverity(v)));
  variantCheck("status", looseKey);

  // Canonical module label = most common raw spelling in its group
  const moduleCanon = new Map<string, string>();
  {
    const counts = new Map<string, Map<string, number>>();
    rows.forEach((r) => {
      const raw = get(r, "module");
      if (!raw) return;
      const k = looseKey(raw);
      if (!counts.has(k)) counts.set(k, new Map());
      const m = counts.get(k)!;
      m.set(raw, (m.get(raw) ?? 0) + 1);
    });
    for (const [k, m] of counts) moduleCanon.set(k, [...m].sort((a, b) => b[1] - a[1])[0][0]);
  }

  let badDates = 0;
  const seen = new Set<string>();
  const defects: Defect[] = [];
  rows.forEach((r, i) => {
    const id = get(r, "id") || `row-${i + 2}`;
    if (seen.has(id)) return; // count duplicates once
    seen.add(id);
    const rawRaised = get(r, "raised");
    const rawClosed = get(r, "closed");
    const raised = parseDate(rawRaised);
    const closed = parseDate(rawClosed);
    if ((rawRaised && !raised) || (rawClosed && !closed)) badDates++;
    const status = get(r, "status") || "Unknown";
    const isOpen = !isClosedStatus(status) && !(closed && !get(r, "status"));
    const modRaw = get(r, "module");
    defects.push({
      id,
      title: get(r, "title"),
      module: modRaw ? moduleCanon.get(looseKey(modRaw)) ?? modRaw : "(blank)",
      severity: normSeverity(get(r, "severity")),
      status,
      isOpen,
      raised,
      closed,
      ageDays: raised ? Math.max(0, dayDiff(isOpen ? asOf : closed ?? asOf, raised)) : null,
    });
  });
  if (badDates) issues.push({ kind: "Bad date", detail: `${badDates} row(s) have a date that could not be read.` });

  const open = defects.filter((d) => d.isOpen);
  const bySeverity = SEVERITIES.map((severity) => ({
    severity,
    Open: open.filter((d) => d.severity === severity).length,
    Closed: defects.filter((d) => !d.isOpen && d.severity === severity).length,
  })).filter((s) => s.severity !== "Unspecified" || s.Open + s.Closed > 0);

  const modMap = new Map<string, { open: number; total: number }>();
  defects.forEach((d) => {
    const m = modMap.get(d.module) ?? { open: 0, total: 0 };
    m.total++;
    if (d.isOpen) m.open++;
    modMap.set(d.module, m);
  });
  const byModuleOpen = [...modMap]
    .map(([module, v]) => ({ module, ...v }))
    .sort((a, b) => b.open - a.open || b.total - a.total)
    .slice(0, 10);

  const bucketOf = (d: Defect) =>
    d.ageDays == null ? AGE_BUCKETS[4] : d.ageDays <= 7 ? AGE_BUCKETS[0] : d.ageDays <= 14 ? AGE_BUCKETS[1] : d.ageDays <= 30 ? AGE_BUCKETS[2] : AGE_BUCKETS[3];
  const ageing = AGE_BUCKETS.map((bucket) => ({ bucket, count: open.filter((d) => bucketOf(d) === bucket).length })).filter(
    (b) => b.bucket !== "No date" || b.count > 0,
  );

  const wk = new Map<string, { Raised: number; Closed: number }>();
  defects.forEach((d) => {
    if (d.raised) {
      const k = weekKey(d.raised);
      wk.set(k, { ...(wk.get(k) ?? { Raised: 0, Closed: 0 }), Raised: (wk.get(k)?.Raised ?? 0) + 1 });
    }
    if (d.closed && !d.isOpen) {
      const k = weekKey(d.closed);
      wk.set(k, { ...(wk.get(k) ?? { Raised: 0, Closed: 0 }), Closed: (wk.get(k)?.Closed ?? 0) + 1 });
    }
  });
  const weekly = [...wk].sort((a, b) => a[0].localeCompare(b[0])).slice(-16).map(([week, v]) => ({ week, ...v }));

  const titleMap = new Map<string, number>();
  defects.forEach((d) => {
    const k = norm(d.title).split(" ").slice(0, 5).join(" ");
    if (k) titleMap.set(k, (titleMap.get(k) ?? 0) + 1);
  });
  const recurring = [...titleMap].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([title, count]) => ({ title, count }));

  return {
    columns,
    defects,
    issues,
    totals: {
      total: defects.length,
      open: open.length,
      closed: defects.length - open.length,
      openCritHigh: open.filter((d) => d.severity === "Critical" || d.severity === "High").length,
      over30: open.filter((d) => (d.ageDays ?? 0) > 30).length,
    },
    bySeverity,
    byModuleOpen,
    ageing,
    weekly,
    recurring,
  };
}
