// Central public persistence boundary (Slice C, 2026-12-16).
//
// SmartHub Central is public distribution only: anonymous catalogue,
// download links, manifests and public docs. It has no account, profile,
// settings, payments or database, and it must never persist a visitor's
// story progress, unlocks, saves or identity — that state belongs to
// SmartHub (system of record) and the Guild/games, reached through their
// own origins. This contract makes that boundary executable:
//
// - `classifyPersistenceRequest` refuses every user-state domain here and
//   names the owning surface; only public catalogue/release snapshots
//   are Central's to hold, and only in memory for the page session.
// - `decidePublicSnapshot` is the offline-first freshness rule for those
//   public snapshots: identical revision+checksum is an exactly-once
//   duplicate no-op, a newer revision replaces, an older revision is
//   refused (never rewinds the catalogue), and same-revision divergence
//   is a conflict that keeps the current snapshot and flags review —
//   never a silent overwrite.
// - Nothing here reads or writes browser storage, sends credentials, or
//   accepts account/token/paid fields; a snapshot carrying them is
//   rejected whole.
export const CENTRAL_PERSISTENCE = Object.freeze({
  scope: "anonymous-public-catalogue",
  storesUserState: false,
  browserStorage: false,
  credentials: "omit",
  database: null,
  userStateOwner: "smarthub",
  progressSurface: "guild",
});

const USER_STATE_DOMAINS = new Set([
  "account", "profile", "settings", "save", "story-progress", "unlock",
  "achievement", "entitlement", "rank", "currency", "morality", "house",
  "inventory", "mod", "message", "notification", "payment",
]);
const PUBLIC_DOMAINS = new Set(["catalogue", "release-manifest", "public-docs"]);
const FORBIDDEN_KEYS = new Set([
  "token", "accesstoken", "refreshtoken", "sessiontoken", "password",
  "secret", "apikey", "accountid", "userid", "email", "paidbalance",
  "entitlementsendpoint", "signinurl", "registerurl",
]);

function hasForbiddenKey(value, depth = 0) {
  if (depth > 6 || value === null || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some((v) => hasForbiddenKey(v, depth + 1));
  return Object.entries(value).some(([k, v]) =>
    FORBIDDEN_KEYS.has(k.toLowerCase().replace(/[^a-z]/g, "")) ||
    hasForbiddenKey(v, depth + 1));
}

/** Decide whether Central may hold a persistence domain at all. */
export function classifyPersistenceRequest(domain) {
  if (typeof domain !== "string") {
    return Object.freeze({ allowed: false, reason: "unknown_domain",
      owner: null, storesUserState: false });
  }
  if (USER_STATE_DOMAINS.has(domain)) {
    return Object.freeze({ allowed: false, reason: "user_state_not_on_central",
      owner: CENTRAL_PERSISTENCE.userStateOwner,
      surface: CENTRAL_PERSISTENCE.progressSurface, storesUserState: false });
  }
  if (PUBLIC_DOMAINS.has(domain)) {
    return Object.freeze({ allowed: true, reason: "public_snapshot_session_only",
      owner: "central", storesUserState: false, browserStorage: false });
  }
  return Object.freeze({ allowed: false, reason: "unknown_domain",
    owner: null, storesUserState: false });
}

const isRevision = (v) => Number.isSafeInteger(v) && v >= 0;
const isChecksum = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);

/** Whitelist-parse a public snapshot header; null rejects it whole. */
export function parsePublicSnapshot(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  if (hasForbiddenKey(raw)) return null;
  if (!PUBLIC_DOMAINS.has(raw.domain) || !isRevision(raw.revision) ||
      !isChecksum(raw.checksumSha256)) return null;
  return Object.freeze({ domain: raw.domain, revision: raw.revision,
    checksumSha256: raw.checksumSha256,
    generatedAt: isRevision(raw.generatedAt) ? raw.generatedAt : 0 });
}

/**
 * Freshness decision for a public snapshot refresh. Exactly-once:
 * re-delivering the same revision+checksum changes nothing.
 */
export function decidePublicSnapshot(currentRaw, incomingRaw) {
  const incoming = parsePublicSnapshot(incomingRaw);
  if (!incoming) {
    return Object.freeze({ outcome: "rejected_invalid", snapshot: null,
      keepCurrent: true });
  }
  const current = currentRaw === null || currentRaw === undefined
    ? null : parsePublicSnapshot(currentRaw);
  if (currentRaw != null && !current) {
    return Object.freeze({ outcome: "rejected_invalid_current",
      snapshot: null, keepCurrent: true });
  }
  if (!current) {
    return Object.freeze({ outcome: "accept_first", snapshot: incoming,
      keepCurrent: false });
  }
  if (current.domain !== incoming.domain) {
    return Object.freeze({ outcome: "rejected_domain_mismatch",
      snapshot: current, keepCurrent: true });
  }
  if (incoming.revision === current.revision) {
    return incoming.checksumSha256 === current.checksumSha256
      ? Object.freeze({ outcome: "duplicate_noop", snapshot: current,
          keepCurrent: true })
      : Object.freeze({ outcome: "conflict_needs_review", snapshot: current,
          keepCurrent: true });
  }
  if (incoming.revision < current.revision) {
    return Object.freeze({ outcome: "refused_older", snapshot: current,
      keepCurrent: true });
  }
  return Object.freeze({ outcome: "accept_newer", snapshot: incoming,
    keepCurrent: false });
}
