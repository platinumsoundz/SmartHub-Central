import test from "node:test";
import assert from "node:assert/strict";
import { buildCatalogueRefreshPacket } from "./catalogue-refresh-proposal.mjs";

const commit = "a".repeat(40);
const generatedAt = "2026-12-12T12:00:00.000Z";
const manifest = {
  schemaVersion: 1, kind: "smarthub-central-public-catalogue-manifest", authoritative: false,
  sourceRepository: "platinumsoundz/SmartHub", sourceCommit: commit, generatedAt,
  projects: [{ id: "sanctuary" }, { id: "guild" }],
};
const catalogue = {
  schemaVersion: 1, sourceStatus: "reviewed-manifest-snapshot", authoritative: false,
  provenance: { sourceRepository: manifest.sourceRepository, sourceCommit: commit, generatedAt, manifestSchemaVersion: 1, manifestPath: "assets/central-catalogue-manifest.json" },
  projects: [
    { id: "sanctuary", intendedAudience: "public", web: { url: "https://sanctuary.example" } },
    { id: "guild", intendedAudience: "public", web: { url: "https://guild.example" } },
  ],
};
const releaseManifest = { schema: "central-release-manifest/v1", entries: [
  { app: "sanctuary", status: "pending", downloadUrl: null, sha256: null, signingCertificateSha256: null, versionCode: 1 },
  { app: "guild", status: "pending", downloadUrl: null, sha256: null, signingCertificateSha256: null, versionCode: 1 },
] };
const inputs = {
  manifestText: JSON.stringify(manifest),
  catalogueText: JSON.stringify(catalogue),
  releaseManifestText: JSON.stringify(releaseManifest),
  now: Date.parse("2026-12-12T13:00:00.000Z"),
};

test("builds deterministic offline review packet without changing or publishing snapshot", () => {
  const first = buildCatalogueRefreshPacket(inputs);
  const second = buildCatalogueRefreshPacket(inputs);
  assert.deepEqual(first, second);
  assert.equal(first.state, "ready-for-owner-review");
  assert.equal(first.projectCount, 2);
  assert.equal(first.pendingReleaseCount, 2);
  assert.equal(first.publishedReleaseCount, 0);
  assert.match(first.manifestSha256, /^[a-f0-9]{64}$/);
  assert.match(first.catalogueSha256, /^[a-f0-9]{64}$/);
  assert.equal(first.writesPerformed, false);
  assert.equal(first.networkRequestsPerformed, false);
});

test("stale or mismatched provenance fails closed", () => {
  const stale = { ...inputs, now: Date.parse("2026-12-22T13:00:00.000Z") };
  assert.equal(buildCatalogueRefreshPacket(stale).state, "blocked");
  const mismatched = { ...manifest, sourceCommit: "b".repeat(40) };
  const result = buildCatalogueRefreshPacket({ ...inputs, manifestText: JSON.stringify(mismatched) });
  assert.equal(result.state, "blocked");
  assert.ok(result.blockers.some((reason) => /provenance do not match/.test(reason)));
});

test("private catalogue fields and inconsistent project projections fail closed", () => {
  const privateProject = { ...catalogue, projects: [{ ...catalogue.projects[0], accessTier: "developer" }] };
  const result = buildCatalogueRefreshPacket({ ...inputs, catalogueText: JSON.stringify(privateProject) });
  assert.equal(result.state, "blocked");
  assert.ok(result.blockers.some((reason) => /forbidden accessTier/.test(reason)));
  const mismatch = { ...catalogue, projects: [catalogue.projects[0]] };
  assert.ok(buildCatalogueRefreshPacket({ ...inputs, catalogueText: JSON.stringify(mismatch) }).blockers.some((reason) => /IDs do not match/.test(reason)));
});

test("pending releases cannot carry downloads; published releases need full signed evidence", () => {
  const badPending = { ...releaseManifest, entries: [{ ...releaseManifest.entries[0], downloadUrl: "https://example.invalid/a.apk" }] };
  assert.ok(buildCatalogueRefreshPacket({ ...inputs, releaseManifestText: JSON.stringify(badPending) }).blockers.some((reason) => /pending release/.test(reason)));
  const badPublished = { ...releaseManifest, entries: [{ app: "guild", status: "published", downloadUrl: "https://example.invalid/a.apk", sha256: "a".repeat(64), signingCertificateSha256: null, versionCode: 1 }] };
  assert.ok(buildCatalogueRefreshPacket({ ...inputs, releaseManifestText: JSON.stringify(badPublished) }).blockers.some((reason) => /complete signed-download evidence/.test(reason)));
});

test("invalid JSON is rejected rather than converted into a partial proposal", () => {
  assert.throws(() => buildCatalogueRefreshPacket({ ...inputs, manifestText: "{" }), /valid JSON/);
});
