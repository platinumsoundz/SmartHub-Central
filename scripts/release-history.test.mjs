import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CHANNEL_METADATA, deriveReleaseHistory, isIntegrityComplete,
  releaseBlockers, summariseReleaseHistory,
} from "../assets/release-history.mjs";
import { validateReleaseManifest } from "./validate-release-manifest.mjs";

const readJson = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const manifest = readJson("../assets/release-manifest.json");
const catalogue = readJson("../assets/catalogue.json");
const runtime = readJson("../assets/runtime-config.json");
const clone = (v) => JSON.parse(JSON.stringify(v));

test("channel metadata: tester is labelled and never stable", () => {
  assert.equal(CHANNEL_METADATA.stable.label, "Stable");
  assert.equal(CHANNEL_METADATA.stable.warning, null);
  assert.match(CHANNEL_METADATA.tester.warning, /not a stable/);
  assert.deepEqual(manifest.channels, CHANNEL_METADATA);
});

test("current manifest history: 4 pending groups, blockers, no downloads", () => {
  const groups = deriveReleaseHistory(manifest.entries);
  assert.deepEqual(groups.map((g) => g.app),
    ["guild", "platinum-studio", "sanctuary", "smarthub"]);
  for (const group of groups) {
    assert.equal(group.entries.length, 1);
    const [entry] = group.entries;
    assert.equal(entry.downloadable, false);
    assert.equal(entry.isLatest, true);
    assert.equal(entry.releasedAt, null);
    assert.ok(entry.blockers.some((b) => /Not published/.test(b)));
    assert.ok(entry.blockers.some((b) => /SHA-256/.test(b)));
  }
  const summary = summariseReleaseHistory(manifest.entries);
  assert.equal(summary.total, 4);
  assert.equal(summary.downloadable, 0);
  assert.equal(summary.pending, 4);
  assert.equal(summary.byChannel.stable.pending, 4);
  assert.equal(summary.byChannel.tester.total, 0);
  assert.match(summary.summary, /0 downloadable, 4 pending/);
});

test("history sorts newest first per channel and marks latest/supersedes", () => {
  const base = clone(manifest.entries.find((e) => e.app === "sanctuary"));
  const older = { ...clone(base), versionName: "1.0.7", versionCode: 8 };
  const tester = { ...clone(base), channel: "tester", versionName: "1.0.9", versionCode: 10 };
  const [group] = deriveReleaseHistory([older, tester, base]);
  assert.deepEqual(group.entries.map((e) => `${e.channel}/${e.versionName}`),
    ["stable/1.0.8", "stable/1.0.7", "tester/1.0.9"]);
  assert.deepEqual(group.entries.map((e) => e.isLatest), [true, false, true]);
  assert.match(group.entries[2].channelWarning, /not a stable/);
});

test("published integrity-complete entry has no blockers; incomplete does", () => {
  const published = {
    ...clone(manifest.entries[0]), status: "published",
    downloadUrl: "https://github.com/platinumsoundz/SmartHub-Central/releases/download/v1/app.apk",
    sha256: "a".repeat(64), signingCertificateSha256: "b".repeat(64),
    releasedAt: "2026-12-12", supersedes: "1.0.7",
  };
  assert.equal(isIntegrityComplete(published), true);
  assert.deepEqual(releaseBlockers(published), []);
  assert.ok(releaseBlockers({ ...published, sha256: null })
    .some((b) => /SHA-256/.test(b)));
});

test("validator: history versions allowed, duplicates and invented dates rejected", () => {
  const withHistory = clone(manifest);
  const older = clone(withHistory.entries.find((e) => e.app === "sanctuary"));
  older.versionName = "1.0.7"; older.versionCode = 8;
  withHistory.entries.push(older);
  assert.equal(validateReleaseManifest(withHistory, clone(catalogue), clone(runtime)).length, 5);

  const dup = clone(manifest);
  dup.entries.push(clone(dup.entries[0]));
  assert.throws(() => validateReleaseManifest(dup, clone(catalogue), clone(runtime)),
    /duplicate app\+channel\+version/);

  const inventedDate = clone(manifest);
  inventedDate.entries[0].releasedAt = "2026-12-12";
  assert.throws(() => validateReleaseManifest(inventedDate, clone(catalogue), clone(runtime)),
    /pending releasedAt must be null/);

  const relabelled = clone(manifest);
  relabelled.channels.tester.label = "Stable";
  assert.throws(() => validateReleaseManifest(relabelled, clone(catalogue), clone(runtime)),
    /channels must match/);
});

test("UI wiring: history, legend, clear filters, module import, live regions", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../assets/app.js", import.meta.url), "utf8");
  assert.match(html, /<script type="module" src="assets\/app\.js"><\/script>/);
  assert.match(html, /id="release-history-heading"/);
  assert.match(html, /id="channel-legend"/);
  assert.match(html, /id="release-history-status" role="status" aria-live="polite"/);
  assert.match(html, /id="project-clear" type="button" disabled>Clear search and filters/);
  assert.match(app, /from "\.\/release-history\.mjs"/);
  assert.match(app, /renderReleaseHistory\(state\.releaseEntries\)/);
  assert.match(app, /Pending, no download: /);
  assert.doesNotMatch(app, /release-history-entry[\s\S]{0,400}makeAction/);
});
