// Distribution prep (Slice A, 2026-12-17): manifest expiry watch,
// store-listing readiness and tester-channel rules as pure code.
// Central stays anonymous/public-downloads only: no accounts, tokens,
// entitlements or personal data here. Nothing is published by this file;
// Play fee and release signing remain parked/owner-gated.
export const EXPIRY_WARN_MS = 72 * 60 * 60 * 1000; // warn 3 days ahead
export function expiryReport(manifest, nowMs = Date.now()) {
  const rows = [];
  const reviewBy = Date.parse(manifest?.reviewBy ?? "");
  rows.push({ id: "manifest-reviewBy", expiresAt: manifest?.reviewBy ?? null,
    state: !(reviewBy > nowMs) ? "expired" : reviewBy - nowMs <= EXPIRY_WARN_MS ? "expiring-soon" : "ok" });
  for (const i of manifest?.items ?? []) {
    if (i.status !== "published") { rows.push({ id: i.id, expiresAt: null, state: "pending" }); continue; }
    const exp = Date.parse(i.expiresAt ?? "");
    rows.push({ id: i.id, version: i.version ?? null, expiresAt: i.expiresAt ?? null,
      state: !(exp > nowMs) ? "expired" : exp - nowMs <= EXPIRY_WARN_MS ? "expiring-soon" : "ok" });
  }
  return { rows, actionNeeded: rows.filter((r) => r.state === "expired" || r.state === "expiring-soon").map((r) => r.id) };
}
/** Store listing readiness: every field must be evidenced; a debug-signed
 *  tester build can never satisfy a store/stable listing. */
export const LISTING_REQUIRED = ["playFeeApproved", "releaseSignedAabWithSha256",
  "privacyPolicyUrlLive", "dataSafetyFormComplete", "ageRatingComplete",
  "screenshotsFromRealBuild", "closedTestPassed", "supportContactRecorded"];
export function evaluateListingReadiness(evidence = {}, item = {}) {
  const blockers = LISTING_REQUIRED.filter((k) => evidence[k] !== true).map((k) => `unmet: ${k}`);
  if (item.debugSigned === true || item.signing === "debug-signed" || item.channel === "tester")
    blockers.push("debug-signed tester build cannot be a store/stable listing");
  if (/cards/i.test(`${item.id ?? ""} ${item.name ?? ""}`)) blockers.push("Cards & Puzzles excluded (Playfield replaces it)");
  return { ready: blockers.length === 0, blockers };
}
/** Tester channel: labelled, expiring, owner-approved, no personal data. */
export function validateTesterChannel(item, nowMs = Date.now()) {
  const errors = [];
  if (item?.channel !== "tester") errors.push("channel must be tester");
  if (!/tester/i.test(item?.label ?? "") || !/debug-signed/i.test(item?.label ?? "")) errors.push("label must say tester + debug-signed");
  if (!(Date.parse(item?.expiresAt ?? "") > nowMs)) errors.push("tester item needs a future expiry");
  if (!item?.ownerApproval?.approvedBy || !item?.ownerApproval?.scope) errors.push("recorded owner approval required");
  if (JSON.stringify(item ?? {}).match(/[\w.+-]+@[\w-]+\.[\w.]+/)) errors.push("no personal email addresses in public manifest");
  return { ok: errors.length === 0, errors };
}
