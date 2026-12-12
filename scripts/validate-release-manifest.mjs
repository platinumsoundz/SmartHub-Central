// Release-manifest catalogue validation (roadmap: signed-downloads).
// Pending = no-download (all integrity fields null). Published requires an
// HTTPS download URL on Central's GitHub Releases or an allow-listed origin,
// a SHA-256, a signing-certificate SHA-256 and a positive versionCode.
// Cross-checks the public catalogue so manifest and catalogue cannot drift.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CHANNEL_METADATA } from "../assets/release-history.mjs";

export const CANONICAL_APPS = {
  sanctuary: "com.thesanctuary.app",
  guild: "com.theguild.app",
  "platinum-studio": "com.platinumstudio.app",
  smarthub: "com.smarthub.app",
};
const LEGACY_IDS = ["com.guildsanctuary.app", "com.platinumsoundz.guild",
  "com.platinumsoundz.platinumstudio", "org.eu.smartecohub.app"];
const HEX64 = /^[a-f0-9]{64}$/;
const HEX40 = /^[a-f0-9]{40}$/;
const RELEASE_TAG = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const APK_FILENAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}\.apk$/i;
const OWNER_APPROVAL_URL = /^https:\/\/github\.com\/platinumsoundz\/[^/]+\/(?:issues|pull)\/[1-9][0-9]*$/;
const validDateOnly = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};
const validUtcTimestamp = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value) || !Number.isFinite(Date.parse(value))) return false;
  return validDateOnly(value.slice(0, 10));
};
const compareSemver = (a, b) => {
  const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
};

export function validateReleaseManifest(manifest, catalogue, runtime) {
  assert.equal(manifest.schema, "central-release-manifest/v1", "manifest schema must be central-release-manifest/v1");
  assert.ok(Array.isArray(manifest.entries) && manifest.entries.length > 0, "manifest entries must be a non-empty array");
  assert.ok(!LEGACY_IDS.some((id) => JSON.stringify(manifest).includes(id)), "manifest must not carry a legacy package ID");
  // Channel metadata is part of the manifest contract and must match the
  // shared UI/test metadata, so tester can never be relabelled as stable.
  assert.deepEqual(manifest.channels, CHANNEL_METADATA,
    "manifest channels must match assets/release-history.mjs CHANNEL_METADATA");
  const seen = new Set();
  // Release history: several versions per app+channel are allowed; the
  // catalogue cross-check applies to the latest stable entry per app.
  const latestStable = new Map();
  for (const entry of manifest.entries) {
    if (entry.channel !== "stable") continue;
    const current = latestStable.get(entry.app);
    const newer = !current ||
      (entry.versionCode ?? -1) > (current.versionCode ?? -1) ||
      ((entry.versionCode ?? -1) === (current.versionCode ?? -1) &&
        String(entry.versionName).localeCompare(String(current.versionName), undefined, { numeric: true }) > 0);
    if (newer) latestStable.set(entry.app, entry);
  }
  const byId = new Map((catalogue?.projects ?? []).map((p) => [p.id, p]));
  for (const entry of manifest.entries) {
    const label = `${entry.app}/${entry.channel}`;
    assert.equal(entry.schema, "central-release/v1", `${label}: entry schema`);
    assert.ok(entry.app in CANONICAL_APPS, `${label}: unknown app`);
    assert.equal(entry.packageId, CANONICAL_APPS[entry.app], `${label}: packageId must be the canonical ID`);
    assert.match(entry.versionName ?? "", /^[0-9]+\.[0-9]+\.[0-9]+$/, `${label}: versionName must be semver-like`);
    assert.ok(["tester", "stable"].includes(entry.channel), `${label}: channel must be tester or stable`);
    assert.ok(["pending", "published"].includes(entry.status), `${label}: status must be pending or published`);
    const historyKey = `${label}/${entry.versionName}`;
    assert.ok(!seen.has(historyKey), `${label}: duplicate app+channel+version entry`);
    seen.add(historyKey);
    assert.ok(entry.releasedAt === null || entry.releasedAt === undefined || validDateOnly(entry.releasedAt),
      `${label}: releasedAt must be null (unasserted) or an ISO date`);
    if (entry.status === "pending") {
      assert.equal(entry.releasedAt ?? null, null,
        `${label}: pending releasedAt must be null, never invented`);
    }
    assert.ok(entry.supersedes === null || entry.supersedes === undefined ||
      (/^[0-9]+\.[0-9]+\.[0-9]+$/.test(entry.supersedes) && compareSemver(entry.supersedes, entry.versionName) < 0),
      `${label}: supersedes must be null or an earlier semver-like version`);
    const provenance = ["githubReleaseTag", "assetFilename", "sourceCommitSha", "ownerApprovalRef", "verifiedAt"];
    if (entry.status === "pending") {
      for (const field of provenance) assert.equal(entry[field] ?? null, null, `${label}: pending ${field} must be null, never invented`);
      assert.equal(entry.downloadUrl, null, `${label}: pending is no-download (downloadUrl must be null)`);
      assert.equal(entry.sha256, null, `${label}: pending sha256 must be null, never invented`);
      assert.equal(entry.signingCertificateSha256 ?? null, null, `${label}: pending signing certificate must be null`);
      assert.ok(entry.versionCode === null || (Number.isInteger(entry.versionCode) && entry.versionCode >= 1),
        `${label}: pending versionCode is null (unasserted) or a positive integer`);
    } else {
      assert.ok(Number.isInteger(entry.versionCode) && entry.versionCode >= 1, `${label}: published requires a positive versionCode`);
      assert.match(entry.sha256 ?? "", HEX64, `${label}: published requires a SHA-256`);
      assert.match(entry.signingCertificateSha256 ?? "", HEX64, `${label}: published requires a signing-certificate SHA-256`);
      assert.match(entry.githubReleaseTag ?? "", RELEASE_TAG, `${label}: published requires a valid GitHub Release tag`);
      assert.match(entry.assetFilename ?? "", APK_FILENAME, `${label}: published requires an exact APK asset filename`);
      assert.match(entry.sourceCommitSha ?? "", HEX40, `${label}: published requires a full source commit SHA`);
      assert.match(entry.ownerApprovalRef ?? "", OWNER_APPROVAL_URL, `${label}: published requires a GitHub issue/PR owner-approval reference`);
      assert.ok(validUtcTimestamp(entry.verifiedAt), `${label}: published requires a UTC verification timestamp`);
      const url = new URL(entry.downloadUrl);
      assert.ok(url.pathname.endsWith(`/releases/download/${entry.githubReleaseTag}/${entry.assetFilename}`), `${label}: download URL must identify the exact recorded release tag and APK asset`);
      assert.equal(url.protocol, "https:", `${label}: published download must use HTTPS`);
      assert.ok(!url.username && !url.password && !url.search && !url.hash, `${label}: published download URL must not contain credentials, query or fragment`);
      assert.ok(!url.username && !url.password && !url.search && !url.hash, `${label}: published download URL must not contain credentials, query or fragment`);
      const centralHosted = url.origin === "https://github.com" &&
        url.pathname.startsWith("/platinumsoundz/SmartHub-Central/releases/download/");
      assert.ok(centralHosted || (runtime?.trustedOrigins ?? []).includes(url.origin),
        `${label}: published download must be Central-hosted or on an allow-listed origin`);
    }
    // Catalogue cross-check where the app is publicly listed: package,
    // version and (when asserted) versionCode must agree; a published
    // manifest entry must match an available catalogue download exactly.
    const project = byId.get(entry.app);
    if (project?.android?.packageId) {
      assert.equal(entry.packageId, project.android.packageId, `${label}: packageId must match catalogue`);
      if (entry.channel === "stable" && latestStable.get(entry.app) === entry) {
        assert.equal(entry.versionName, project.android.version, `${label}: version must match catalogue latest`);
        if (entry.versionCode !== null && project.android.versionCode !== null) {
          assert.equal(entry.versionCode, project.android.versionCode, `${label}: versionCode must match catalogue`);
        }
        if (entry.status === "published") {
          assert.equal(project.android.releaseStatus, "available", `${label}: published requires catalogue available`);
          assert.equal(entry.downloadUrl, project.android.downloadUrl, `${label}: downloadUrl must match catalogue`);
          assert.equal(entry.sha256, project.android.sha256, `${label}: sha256 must match catalogue`);
        } else {
          assert.notEqual(project.android.releaseStatus, "available", `${label}: pending must not be catalogue-available`);
          assert.equal(project.android.downloadUrl, null, `${label}: pending catalogue download must be null`);
        }
      }
    }
  }
  for (const app of Object.keys(CANONICAL_APPS)) {
    assert.ok(manifest.entries.some((e) => e.app === app && e.channel === "stable"),
      `manifest must carry a stable entry for ${app}`);
  }
  return manifest.entries;
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const readJson = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
  const entries = validateReleaseManifest(
    readJson("../assets/release-manifest.json"),
    readJson("../assets/catalogue.json"),
    readJson("../assets/runtime-config.json"),
  );
  const published = entries.filter((e) => e.status === "published").length;
  console.log(`check:release-manifest passed (${entries.length} entries, ${published} published, ${entries.length - published} pending no-download)`);
}
