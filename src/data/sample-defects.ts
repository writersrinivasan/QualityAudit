// Synthetic defect register for practice. Deliberately contains data-quality
// problems (label variants, blanks, a duplicate ID) for participants to find.

const MODULES = ["Login", "Payments", "Loan Application", "Chatbot", "Notifications", "Reports", "Profile"];
const TITLES: Record<string, string[]> = {
  Login: ["Session timeout not enforced", "OTP accepted after expiry", "Error message reveals user exists", "Remember-me ignores logout"],
  Payments: ["GST rate hard-coded", "Duplicate charge on retry", "Refund amount rounding error", "Currency symbol wrong for INR"],
  "Loan Application": ["Income field accepts negative values", "EMI calculation off by one month", "Upload fails for PDFs over 5MB", "Missing validation on PAN format"],
  Chatbot: ["Chatbot quotes outdated interest rate", "Chatbot answers outside approved topics", "Hidden text in uploaded PDF changes bot behaviour", "Bot does not escalate to human agent"],
  Notifications: ["SMS sent twice", "Email template shows placeholder text", "Push notification missing deep link"],
  Reports: ["Monthly report totals mismatch", "Export to Excel truncates rows", "Date filter ignores time zone"],
  Profile: ["Address update not saved", "Profile photo upload crashes on large image", "Phone number validation too strict"],
};
const SEV = ["Critical", "High", "High", "Medium", "Medium", "Medium", "Low", "Low"];
const STATUS = ["Open", "In Progress", "Closed", "Closed", "Resolved", "Reopened", "Closed", "Open"];
const OWNERS = ["Team Alpha", "Team Beta", "Team Gamma", "AI Platform"];

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function sampleDefects(asOf: Date): Record<string, string>[] {
  const r = rng(42);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const rows: Record<string, string>[] = [];
  for (let i = 1; i <= 64; i++) {
    let mod = pick(MODULES);
    const title = pick(TITLES[mod]);
    const severity = mod === "Chatbot" && r() < 0.5 ? "Critical" : pick(SEV);
    const status = pick(STATUS);
    const raised = new Date(asOf);
    raised.setDate(asOf.getDate() - Math.floor(r() * 75) - 1);
    const closedState = /closed|resolved/i.test(status);
    const closed = new Date(raised);
    closed.setDate(raised.getDate() + Math.floor(r() * 20) + 1);
    if (closed > asOf) closed.setTime(asOf.getTime());

    // Inject realistic data-quality problems
    if (i === 7 || i === 23) mod = mod.toLowerCase() + " ";
    if (i === 31) mod = mod.toUpperCase();
    if (i === 15) mod = mod.replace(" ", "-").toLowerCase();
    let sev = severity;
    if (i === 12) sev = "high";
    if (i === 40) sev = "CRITICAL";
    if (i === 52) sev = "";

    rows.push({
      "Defect ID": `DEF-${String(i).padStart(3, "0")}`,
      Title: title,
      Module: mod,
      Severity: sev,
      Status: status,
      "Raised Date": iso(raised),
      "Closed Date": closedState ? iso(closed) : "",
      Owner: i === 18 ? "" : pick(OWNERS),
    });
  }
  // A duplicated row
  rows.push({ ...rows[9] });
  return rows;
}

export function toCSV(rows: Record<string, string>[]) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h] ?? "")).join(","))].join("\n");
}
