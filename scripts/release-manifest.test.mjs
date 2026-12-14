import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateReleaseManifest } from "./validate-release-manifest.mjs";

const readJson = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const manifest = readJson("../assets/release-manifest.json");
const catalogue = readJson("../assets/catalogue.json");
const runtime = readJson("../assets/runtime-config.json");
const clone = (v) => JSON.parse(JSON.stringify(v));

test("current manifest: canonical apps, all pending, no downloads", () => {
  const entries = validateReleaseManifest(clone(manifest), clone(catalogue), clone(runtime));
  assert.equal(entries.length, 2);
  assert.ok(entries.every((e) => e.status === "pending" && e.downloadUrl === null && e.sha256 === null));
});

test("pending entry with a download URL is rejected", () => {
  const fixture = clone(manifest);
  fixture.entries[0].downloadUrl = "https://github.com/platinumsoundz/SmartHub-Central/releases/download/v1/app.apk";
  assert.throws(() => validateReleaseManifest(fixture, clone(catalogue), clone(runtime)), /pending is no-download/);
});

test("published entry without SHA-256 is rejected", () => {
  const fixture = clone(manifest);
  Object.assign(fixture.entries[0], { status: "published", sha256: null,
    signingCertificateSha256: "b".repeat(64),
    downloadUrl: "https://github.com/platinumsoundz/SmartHub-Central/releases/download/v1/app.apk" });
  assert.throws(() => validateReleaseManifest(fixture, clone(catalogue), clone(runtime)), /published requires a SHA-256/);
});

test("published entry on an untrusted origin is rejected", () => {
  const fixture = clone(manifest);
  Object.assign(fixture.entries[0], {
    status: "published", sha256: "a".repeat(64), signingCertificateSha256: "b".repeat(64),
    githubReleaseTag: "v1.0.8", assetFilename: "sanctuary-1.0.8.apk", sourceCommitSha: "c".repeat(40),
    ownerApprovalRef: "https://github.com/platinumsoundz/The-Sanctuary/issues/999",
    verifiedAt: "2026-12-12T20:00:00Z",
    downloadUrl: "https://example.invalid/releases/download/v1.0.8/sanctuary-1.0.8.apk"
  });
  assert.throws(() => validateReleaseManifest(fixture, clone(catalogue), clone(runtime)), /Central-hosted or on an allow-listed origin/);
});

test("legacy package ID and duplicate app+channel are rejected", () => {
  const legacy = clone(manifest);
  legacy.entries[0].packageId = "com.guildsanctuary.app";
  assert.throws(() => validateReleaseManifest(legacy, clone(catalogue), clone(runtime)), /legacy package ID|canonical/);
  const dup = clone(manifest);
  dup.entries.push(clone(dup.entries[0]));
  assert.throws(() => validateReleaseManifest(dup, clone(catalogue), clone(runtime)), /duplicate/);
});

test("manifest/catalogue version drift is rejected", () => {
  const fixture = clone(manifest);
  fixture.entries.find((e) => e.app === "sanctuary").versionName = "9.9.9";
  assert.throws(() => validateReleaseManifest(fixture, clone(catalogue), clone(runtime)), /version must match catalogue/);
});

test("pending provenance is explicitly null and cannot be partially asserted", () => {
  for (const field of ["githubReleaseTag", "assetFilename", "sourceCommitSha", "ownerApprovalRef", "verifiedAt"]) {
    const fixture = clone(manifest);
    fixture.entries[0][field] = "unverified";
    assert.throws(() => validateReleaseManifest(fixture, clone(catalogue), clone(runtime)), new RegExp("pending " + field));
  }
});

test("published release provenance rejects malformed metadata", () => {
  const fields = [["githubReleaseTag", "../v1"], ["assetFilename", "../app.apk"], ["sourceCommitSha", "c".repeat(7)],
    ["ownerApprovalRef", "https://example.invalid/approval"], ["verifiedAt", "yesterday"]];
  for (const [field, value] of fields) {
    const fixture = clone(manifest);
    Object.assign(fixture.entries[0], {
      status: "published", versionCode: 9, sha256: "a".repeat(64), signingCertificateSha256: "b".repeat(64),
      githubReleaseTag: "v1.0.8", assetFilename: "sanctuary-1.0.8.apk", sourceCommitSha: "c".repeat(40),
      ownerApprovalRef: "https://github.com/platinumsoundz/The-Sanctuary/issues/999",
      verifiedAt: "2026-12-12T20:00:00Z",
      downloadUrl: "https://github.com/platinumsoundz/SmartHub-Central/releases/download/v1.0.8/sanctuary-1.0.8.apk"
    });
    fixture.entries[0][field] = value;
    assert.throws(() => validateReleaseManifest(fixture, clone(catalogue), clone(runtime)));
  }
});

test("complete published provenance shape is accepted when catalogue evidence agrees", () => {
  const fixture = clone(manifest);
  const catalogueFixture = clone(catalogue);
  const entry = fixture.entries[0];
  const downloadUrl = "https://github.com/platinumsoundz/SmartHub-Central/releases/download/v1.0.8/sanctuary-1.0.8.apk";
  Object.assign(entry, {
    status: "published", versionCode: 9, sha256: "a".repeat(64), signingCertificateSha256: "b".repeat(64),
    githubReleaseTag: "v1.0.8", assetFilename: "sanctuary-1.0.8.apk", sourceCommitSha: "c".repeat(40),
    ownerApprovalRef: "https://github.com/platinumsoundz/The-Sanctuary/issues/999",
    verifiedAt: "2026-12-12T20:00:00Z", downloadUrl
  });
  const project = catalogueFixture.projects.find((item) => item.id === "sanctuary");
  Object.assign(project.android, { releaseStatus: "available", downloadUrl, sha256: entry.sha256, versionCode: 9 });
  const accepted = validateReleaseManifest(fixture, catalogueFixture, clone(runtime));
  assert.equal(accepted[0].githubReleaseTag, "v1.0.8");
});

test("published provenance rejects credential/query/fragment URLs and impossible UTC dates", () => {
  for (const suffix of ["?download=1", "#fragment"]) {
    const fixture = clone(manifest);
    Object.assign(fixture.entries[0], { status:"published", versionCode:9, sha256:"a".repeat(64), signingCertificateSha256:"b".repeat(64), githubReleaseTag:"v1.0.8", assetFilename:"sanctuary-1.0.8.apk", sourceCommitSha:"c".repeat(40), ownerApprovalRef:"https://github.com/platinumsoundz/The-Sanctuary/issues/999", verifiedAt:"2026-12-12T20:00:00Z", downloadUrl:"https://github.com/platinumsoundz/SmartHub-Central/releases/download/v1.0.8/sanctuary-1.0.8.apk"+suffix });
    assert.throws(() => validateReleaseManifest(fixture, clone(catalogue), clone(runtime)), /credentials, query or fragment/);
  }
  const impossible=clone(manifest);impossible.entries[0].releasedAt="2026-02-30";
  assert.throws(()=>validateReleaseManifest(impossible,clone(catalogue),clone(runtime)),/releasedAt/);
  const invalidVerified=clone(manifest);Object.assign(invalidVerified.entries[0],{status:"published",versionCode:9,sha256:"a".repeat(64),signingCertificateSha256:"b".repeat(64),githubReleaseTag:"v1.0.8",assetFilename:"sanctuary-1.0.8.apk",sourceCommitSha:"c".repeat(40),ownerApprovalRef:"https://github.com/platinumsoundz/The-Sanctuary/issues/999",verifiedAt:"2026-02-30T20:00:00Z",downloadUrl:"https://github.com/platinumsoundz/SmartHub-Central/releases/download/v1.0.8/sanctuary-1.0.8.apk"});
  assert.throws(()=>validateReleaseManifest(invalidVerified,clone(catalogue),clone(runtime)),/UTC verification timestamp/);
});
test("published provenance rejects supersedes values that are not older versions",()=>{
  const fixture=clone(manifest);fixture.entries[0].supersedes="2.0.0";
  assert.throws(()=>validateReleaseManifest(fixture,clone(catalogue),clone(runtime)),/supersedes/);
});
