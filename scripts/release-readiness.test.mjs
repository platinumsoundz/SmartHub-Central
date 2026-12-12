// Release readiness tests (round 3, 2026-12-12). Pending stays
// no-download; guidance only for integrity-complete entries; tester is
// never stable; sorting never grants a download.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  deriveInstallGuidance, deriveReleaseReadiness,
  sortCatalogueProjects, summariseReleaseReadiness,
} from "../assets/release-readiness.mjs";

const manifest = JSON.parse(readFileSync(
  new URL("../assets/release-manifest.json", import.meta.url), "utf8"));

test("canonical manifest: all pending, readiness honest, next step named", () => {
  const summary = summariseReleaseReadiness(manifest.entries);
  assert.equal(summary.total, 4);
  assert.equal(summary.downloadable, 0);
  assert.equal(summary.pending, 4);
  assert.match(summary.summary, /0 of 4 .* downloadable; 4 pending with no download/);
  assert.ok(summary.closestToReady.nextOwnerStep.length > 10);
  for (const item of summary.entries) {
    assert.equal(item.downloadable, false);
    assert.ok(item.readinessPercent < 100);
    assert.ok(item.nextOwnerStep);
    assert.match(item.summary, /no download yet/);
  }
  // Sanctuary/Guild assert a version code; Studio/SmartHub do not yet.
  const byApp = Object.fromEntries(summary.entries.map((e) => [e.app, e]));
  assert.equal(byApp.sanctuary.steps[0].done, true);
  assert.equal(byApp["platinum-studio"].steps[0].done, false);
  assert.match(byApp["platinum-studio"].nextOwnerStep, /version code/i);
});

test("pending guidance is an explicit no-download explanation", () => {
  for (const entry of manifest.entries) {
    const guidance = deriveInstallGuidance(entry);
    assert.equal(guidance.downloadable, false);
    assert.equal(guidance.heading, "No download yet");
    assert.ok(guidance.steps.some((s) => /not public downloads/.test(s)));
    assert.ok(!guidance.steps.some((s) => /matches [a-f0-9]{64}/.test(s)),
      "pending guidance must not invent hashes");
  }
});

const published = {
  app: "fixture", name: "Fixture", packageId: "com.example.fixture",
  versionName: "1.0.0", versionCode: 1, channel: "stable",
  status: "published",
  downloadUrl: "https://github.com/platinumsoundz/SmartHub-Central/releases/download/v1/fixture.apk",
  sha256: "a".repeat(64), signingCertificateSha256: "b".repeat(64),
  releasedAt: "2026-12-12", supersedes: null,
};

test("published fixture: full readiness and hash-verification guidance", () => {
  const readiness = deriveReleaseReadiness(published);
  assert.equal(readiness.downloadable, true);
  assert.equal(readiness.readinessPercent, 100);
  assert.equal(readiness.nextOwnerStep, null);
  const guidance = deriveInstallGuidance(published);
  assert.equal(guidance.downloadable, true);
  assert.ok(guidance.steps.some((s) => s.includes("a".repeat(64))));
  assert.ok(guidance.steps.some((s) => s.includes("b".repeat(64))));
  assert.ok(guidance.steps.some((s) => /do not install/i.test(s)));
});

test("tester published entry keeps its warning, never called stable", () => {
  const tester = { ...published, channel: "tester" };
  const guidance = deriveInstallGuidance(tester);
  assert.ok(guidance.steps.some((s) => /Tester build/.test(s)));
  assert.equal(deriveReleaseReadiness(tester).channelLabel, "Tester");
});

test("malformed entries fail closed", () => {
  for (const bad of [null, {}, { status: "published" },
    { ...published, sha256: "xyz" }, { ...published, versionCode: 0 }]) {
    assert.equal(deriveReleaseReadiness(bad).downloadable, false);
    assert.equal(deriveInstallGuidance(bad).downloadable, false);
  }
  assert.match(summariseReleaseReadiness([]).summary, /nothing is downloadable/);
  assert.match(summariseReleaseReadiness(null).summary, /nothing is downloadable/);
});

test("catalogue sorting is presentation only and stable by name", () => {
  const projects = [
    { name: "Zeta", category: "B", ready: false },
    { name: "Alpha", category: "B", ready: true },
    { name: "Mid", category: "A", ready: false },
  ];
  assert.deepEqual(sortCatalogueProjects(projects, "name").map((p) => p.name),
    ["Alpha", "Mid", "Zeta"]);
  assert.deepEqual(
    sortCatalogueProjects(projects, "download-ready", (p) => p.ready).map((p) => p.name),
    ["Alpha", "Mid", "Zeta"]);
  assert.deepEqual(sortCatalogueProjects(projects, "category").map((p) => p.name),
    ["Mid", "Alpha", "Zeta"]);
  assert.deepEqual(sortCatalogueProjects(projects, "bogus").map((p) => p.name),
    ["Alpha", "Mid", "Zeta"], "unknown sort falls back to name");
  assert.equal(projects[0].name, "Zeta", "input not mutated");
});

test("UI wiring: readiness summary, per-card checklist, accessible sort", () => {
  const app = readFileSync(new URL("../assets/app.js", import.meta.url), "utf8");
  const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(app, /release-readiness\.mjs/);
  assert.match(app, /summariseReleaseReadiness/);
  assert.match(app, /deriveInstallGuidance/);
  assert.match(app, /sortCatalogueProjects/);
  assert.match(index, /id="project-sort"/);
  assert.match(index, /Sort public apps/);
  assert.match(index, /id="release-readiness-status" role="status" aria-live="polite"/);
  assert.match(index, /docs\/BENCHMARK\.md|Benchmark notes/);
});
