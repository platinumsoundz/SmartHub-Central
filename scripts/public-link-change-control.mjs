const CANONICAL_ORIGIN = "https://smarthub-central-v1.pages.dev";
const REVIEW_KEYS = ["reviewer", "reason", "issueUrl", "reviewedAt", "approved"];
function validReviewTimestamp(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,3})?(?:Z|[+-]\\d{2}:\\d{2})$/.test(value) || !Number.isFinite(Date.parse(value))) return false;
  const match = /^(\\d{4})-(\\d{2})-(\\d{2})T/.exec(value);
  if (!match) return false;
  const date = new Date(0); date.setUTCHours(0, 0, 0, 0); date.setUTCFullYear(+match[1], +match[2] - 1, +match[3]);
  return date.getUTCFullYear() === +match[1] && date.getUTCMonth() === +match[2] - 1 && date.getUTCDate() === +match[3];
}
const exactOrigin = (value) => {
  if (typeof value !== "string" || !value.trim()) throw new Error("origin must be non-empty text");
  let parsed;
  try { parsed = new URL(value); } catch { throw new Error("origin must be a valid absolute URL"); }
  if (parsed.protocol !== "https:") throw new Error("origin must use HTTPS");
  if (parsed.username || parsed.password) throw new Error("origin must not contain credentials");
  if (parsed.origin !== value || parsed.pathname !== "/" || parsed.search || parsed.hash) {
    throw new Error("allow-list values must be exact origins without path, query or fragment");
  }
  return parsed.origin;
};

export function buildPublicLinkChangeProposal({ currentOrigins, add = [], remove = [], review = null, now = Date.now() }) {
  const blockers = [];
  if (typeof now !== "number" || !Number.isFinite(now)) blockers.push("proposal clock must be a finite timestamp");
  if (!Array.isArray(currentOrigins) || !Array.isArray(add) || !Array.isArray(remove)) {
    throw new Error("currentOrigins, add and remove must be arrays");
  }
  const normalizeList = (values, label) => {
    const seen = new Set();
    return values.map((value) => {
      const origin = exactOrigin(value);
      if (seen.has(origin)) blockers.push(`${label} contains duplicate origin ${origin}`);
      seen.add(origin);
      return origin;
    }).sort();
  };
  const current = normalizeList(currentOrigins, "current allow-list");
  const additions = normalizeList(add, "additions");
  const removals = normalizeList(remove, "removals");
  if (!current.includes(CANONICAL_ORIGIN)) blockers.push("canonical Central origin must remain trusted");
  for (const origin of additions) if (current.includes(origin)) blockers.push(`addition already exists: ${origin}`);
  for (const origin of removals) if (!current.includes(origin)) blockers.push(`removal does not exist: ${origin}`);
  if (removals.includes(CANONICAL_ORIGIN)) blockers.push("canonical Central origin cannot be removed");
  const proposed = [...new Set([...current.filter((origin) => !removals.includes(origin)), ...additions])].sort();

  if (!review || typeof review !== "object") {
    blockers.push("independent human review record is required");
  } else {
    if (Object.keys(review).sort().join(",") !== [...REVIEW_KEYS].sort().join(",")) blockers.push("review record must contain exactly reviewer, reason, issueUrl, reviewedAt and approved");
    if (typeof review.reviewer !== "string" || !review.reviewer.trim() || review.reviewer.length > 200) blockers.push("reviewer identity is required and bounded");
    if (typeof review.reason !== "string" || review.reason.trim().length < 12) blockers.push("review rationale must contain at least 12 characters");
    if (typeof review.issueUrl !== "string" || !/^https:\/\/github\.com\/platinumsoundz\/SmartHub-Central\/issues\/\d+$/.test(review.issueUrl)) blockers.push("a Central issue URL is required");
    const reviewedAt = Date.parse(review.reviewedAt ?? "");
    if (!validReviewTimestamp(review.reviewedAt) || !Number.isFinite(reviewedAt) || reviewedAt > now + 5 * 60 * 1000) blockers.push("review timestamp must be a real RFC3339 date and not in the future");
    if (review.approved !== true) blockers.push("review must explicitly approve this exact allow-list proposal");
  }
  return {
    schema: "central-public-link-change/v1",
    state: blockers.length ? "blocked" : "ready-for-owner-approval",
    currentOrigins: current,
    additions,
    removals,
    proposedOrigins: proposed,
    redirects: "not-followed; destination redirect behaviour is not verified by this offline proposal",
    networkRequestsPerformed: false,
    runtimeConfigWritten: false,
    blockers: [...new Set(blockers)],
    note: "A ready proposal is not an instruction to update runtime-config.json. Owner approval and a separate issue-linked source change are required.",
  };
}
