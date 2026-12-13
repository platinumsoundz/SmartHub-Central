const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_AGE_DAYS = 180;
const ENTRY_KEYS = ["route", "criterion", "method", "evidenceDate", "reviewerRole", "result"];
const ROLE_VALUES = new Set(["accessibility-reviewer", "qa-reviewer", "developer-reviewer", "independent-auditor", "automated-checker"]);
const METHODS = new Set(["automated", "manual"]);
const RESULTS = new Set(["pass", "fail", "unverified"]);
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function parseDate(value, label) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new TypeError(`${label} must be an explicit YYYY-MM-DD date`);
  const time = Date.parse(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) throw new TypeError(`${label} must be a real calendar date`);
  return time;
}
function exactKeys(record, expected, label) {
  const actual = Object.keys(record).sort(), wanted = [...expected].sort();
  if (actual.length !== wanted.length || actual.some((key, index) => key !== wanted[index])) throw new TypeError(`${label} has missing or unknown fields`);
}
function nonEmptyString(value, label) {
  if (typeof value !== "string" || value.trim() !== value || value.length === 0 || value.length > 240) throw new TypeError(`${label} must be a non-empty bounded string`);
}
function validateEntry(entry, index, asOfMs) {
  const label = `entries[${index}]`;
  if (!isRecord(entry)) throw new TypeError(`${label} must be an object`);
  exactKeys(entry, ENTRY_KEYS, label);
  nonEmptyString(entry.route, `${label}.route`);
  if (!entry.route.startsWith("/") || entry.route.startsWith("//") || /[?#\\\\]/.test(entry.route)) throw new TypeError(`${label}.route must be a local path without query, fragment or backslash`);
  nonEmptyString(entry.criterion, `${label}.criterion`);
  if (!/^\d+\.\d+\.\d+$/.test(entry.criterion)) throw new TypeError(`${label}.criterion must be a WCAG success-criterion identifier`);
  if (!METHODS.has(entry.method)) throw new TypeError(`${label}.method must be automated or manual`);
  const evidenceMs = parseDate(entry.evidenceDate, `${label}.evidenceDate`);
  if (evidenceMs > asOfMs) throw new TypeError(`${label}.evidenceDate cannot be in the future`);
  const ageDays = Math.floor((asOfMs - evidenceMs) / DAY_MS);
  if (ageDays > MAX_AGE_DAYS) throw new RangeError(`${label}.evidenceDate is stale (older than ${MAX_AGE_DAYS} days)`);
  if (!ROLE_VALUES.has(entry.reviewerRole)) throw new TypeError(`${label}.reviewerRole must be a generic approved role`);
  if (entry.method === "manual" && entry.reviewerRole === "automated-checker") throw new TypeError(`${label}.manual evidence cannot name an automated reviewer role`);
  if (entry.method === "automated" && entry.reviewerRole !== "automated-checker") throw new TypeError(`${label}.automated evidence must use the automated-checker role`);
  if (!RESULTS.has(entry.result)) throw new TypeError(`${label}.result must be pass, fail or unverified`);
  return { route: entry.route, criterion: entry.criterion, method: entry.method, evidenceDate: entry.evidenceDate, reviewerRole: entry.reviewerRole, result: entry.result, ageDays, stale: ageDays > MAX_AGE_DAYS };
}
export function validateAccessibilityEvidenceRegister(input) {
  if (!isRecord(input)) throw new TypeError("input must be an object");
  exactKeys(input, ["schema", "asOfDate", "entries"], "input");
  if (input.schema !== "central-accessibility-evidence/v1") throw new TypeError("unsupported evidence schema");
  const asOfMs = parseDate(input.asOfDate, "asOfDate");
  if (!Array.isArray(input.entries)) throw new TypeError("entries must be an array");
  const entries = input.entries.map((entry, index) => validateEntry(entry, index, asOfMs));
  const staleCount = entries.filter((entry) => entry.stale).length;
  const manualEvidencePresent = entries.some((entry) => entry.method === "manual" && !entry.stale);
  return { schema: "central-accessibility-evidence-report/v1", asOfDate: input.asOfDate, maxAgeDays: MAX_AGE_DAYS, entryCount: entries.length, staleCount, allEntriesFresh: staleCount === 0, entries, manualEvidencePresent, humanAuditStatus: manualEvidencePresent ? "MANUAL_EVIDENCE_RECORDED" : "UNVERIFIED", humanVerified: false, anonymousOnly: true, authRequired: false, accountDataIncluded: false };
}
