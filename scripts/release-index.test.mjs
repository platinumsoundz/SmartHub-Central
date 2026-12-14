import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildReleaseIndex, checkReleaseIndex, renderReleaseIndex } from "./release-index.mjs";

const readJson = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const manifest = readJson("../assets/release-manifest.json");
const catalogue = readJson("../assets/catalogue.json");
const runtime = readJson("../assets/runtime-config.json");
const clone = (v) => JSON.parse(JSON.stringify(v));

test("current index: deterministic, all pending, no download fields", () => {
  const index = buildReleaseIndex(clone(manifest), clone(catalogue), clone(runtime));
  assert.equal(index.schema, "central-release-index/v1");
  assert.equal(index.entries.length, 2);
  assert.ok(index.entries.every((e) => e.status === "pending" && e.downloadable === false &&
    !("downloadUrl" in e) && !("sha256" in e) && !("signingCertificateSha256" in e)));
  assert.equal(renderReleaseIndex(clone(manifest), clone(catalogue), clone(runtime)),
    renderReleaseIndex(clone(manifest), clone(catalogue), clone(runtime)));
  const committed = readFileSync(new URL("../assets/release-index.json", import.meta.url), "utf8");
  assert.equal(checkReleaseIndex(committed, clone(manifest), clone(catalogue), clone(runtime)).length, 2);
});

test("drifted index is rejected", () => {
  const drifted = renderReleaseIndex(clone(manifest), clone(catalogue), clone(runtime))
    .replace('"versionName": "1.0.8"', '"versionName": "9.9.9"');
  assert.throws(() => checkReleaseIndex(drifted, clone(manifest), clone(catalogue), clone(runtime)), /drifted/);
});

test("published entry carries the full integrity set; incomplete published is rejected", () => {
  const fixture = clone(manifest);
  const cat = clone(catalogue);
  const url = "https://github.com/platinumsoundz/SmartHub-Central/releases/download/sanctuary-v1.0.8/app.apk";
  Object.assign(fixture.entries[0], {
    status: "published", downloadUrl: url, sha256: "a".repeat(64), signingCertificateSha256: "b".repeat(64),
    githubReleaseTag: "sanctuary-v1.0.8", assetFilename: "app.apk", sourceCommitSha: "c".repeat(40),
    ownerApprovalRef: "https://github.com/platinumsoundz/The-Sanctuary/issues/999",
    verifiedAt: "2026-12-12T20:00:00Z"
  });
  const project = cat.projects.find((p) => p.id === "sanctuary");
  if (project?.android) Object.assign(project.android,
    { releaseStatus: "available", downloadUrl: url, sha256: "a".repeat(64) });
  const entry = buildReleaseIndex(fixture, cat, clone(runtime)).entries.find((e) => e.app === "sanctuary");
  assert.equal(entry.downloadable, true);
  assert.equal(entry.downloadUrl, url);
  assert.equal(entry.sha256, "a".repeat(64));
  const incomplete = clone(fixture);
  incomplete.entries[0].sha256 = null;
  assert.throws(() => buildReleaseIndex(incomplete, clone(cat), clone(runtime)), /published requires a SHA-256/);
});

test("pending entry with invented download data is rejected before indexing", () => {
  const fixture = clone(manifest);
  fixture.entries[0].sha256 = "a".repeat(64);
  assert.throws(() => buildReleaseIndex(fixture, clone(catalogue), clone(runtime)), /pending sha256 must be null/);
});
