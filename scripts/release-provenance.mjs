import assert from "node:assert/strict";

const PROVENANCE_FIELDS = [
  "releaseTag", "assetName", "sourceCommit",
  "ownerApprovalRef", "verifiedAt", "artifactSizeBytes",
];

export function validateReleaseProvenance(entries) {
  assert.ok(Array.isArray(entries), "release provenance entries must be an array");
  for (const entry of entries) {
    const label = entry?.app + "/" + entry?.channel + "/" + entry?.versionName;
    if (entry?.status === "pending") {
      for (const field of PROVENANCE_FIELDS) {
        assert.ok(entry[field] === undefined || entry[field] === null,
          label + ": pending entry must not assert " + field);
      }
      continue;
    }
    assert.equal(entry?.status, "published", label + ": status must be pending or published");
    assert.match(entry.releaseTag ?? "", /^v?[0-9]+\.[0-9]+\.[0-9]+(?:[-+][A-Za-z0-9.-]+)?$/,
      label + ": published requires a concrete releaseTag");
    assert.match(entry.assetName ?? "", /^[A-Za-z0-9][A-Za-z0-9._-]*\.apk$/,
      label + ": published requires an exact APK assetName, not a path");
    assert.match(entry.sourceCommit ?? "", /^[a-f0-9]{40}$/,
      label + ": published requires the exact 40-character sourceCommit SHA");
    let approvalUrl;
    try { approvalUrl = new URL(entry.ownerApprovalRef); } catch { approvalUrl = null; }
    assert.ok(approvalUrl && approvalUrl.protocol === "https:" &&
      approvalUrl.hostname === "github.com" &&
      /^\/platinumsoundz\/SmartHub-Central\/(?:issues|pull)\/[1-9][0-9]*$/.test(approvalUrl.pathname),
      label + ": published requires a traceable Central issue/PR ownerApprovalRef");
    assert.match(entry.verifiedAt ?? "", /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/,
      label + ": published requires a UTC verifiedAt timestamp");
    assert.ok(Number.isSafeInteger(Date.parse(entry.verifiedAt)),
      label + ": verifiedAt must be a real timestamp");
    assert.ok(Number.isSafeInteger(entry.artifactSizeBytes) && entry.artifactSizeBytes > 0,
      label + ": published requires a positive artifactSizeBytes");
  }
  return entries;
}
