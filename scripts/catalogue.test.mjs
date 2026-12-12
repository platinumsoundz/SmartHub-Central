import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const catalogue = JSON.parse(readFileSync(new URL("../assets/catalogue.json", import.meta.url), "utf8"));
const runtime = JSON.parse(readFileSync(new URL("../assets/runtime-config.json", import.meta.url), "utf8"));

test("only manifest public projects are exposed in the catalogue (C3)", () => {
  assert.deepEqual(catalogue.projects.map((project) => project.id), ["smarthub", "smarthub-central", "sanctuary", "guild"]);
  assert.ok(catalogue.projects.every((project) => project.intendedAudience === "public"));
  assert.equal(catalogue.sourceStatus, "reviewed-manifest-snapshot");
  assert.equal(catalogue.authoritative, false);
  const guild = catalogue.projects.find((project) => project.id === "guild");
  assert.equal(guild.accessTier, "basic");
  assert.equal(guild.web.status, "preview");
  assert.equal(guild.android.packageId, null);
});

test("the Sanctuary APK is listed only as a clearly labelled owner tester build", () => {
  const android = catalogue.projects.find((project) => project.id === "sanctuary").android;
  assert.equal(android.packageId, "com.guildsanctuary.app");
  assert.equal(android.releaseStatus, "available");
  assert.equal(android.distributionChannel, "owner-tester");
  assert.equal(android.debugSigned, true);
  assert.equal(android.version, "1.0");
  assert.equal(android.versionCode, 1);
  assert.match(android.sha256, /^[a-f0-9]{64}$/);
  assert.match(android.signingCertificateSha256, /^[a-f0-9]{64}$/);
  assert.equal(catalogue.releases[0].status, "tester");
  assert.equal(catalogue.releases[0].debugSigned, true);
  assert.equal(catalogue.releases[0].channel, "owner-tester");
});

test("verified Sanctuary website opens externally and embedding remains disabled", () => {
  const web = catalogue.projects.find((project) => project.id === "sanctuary").web;
  assert.equal(web.status, "verified");
  assert.equal(web.url, "https://sanctuary-home.vercel.app");
  assert.equal(web.embedAllowed, false);
});

test("developer catalogue stays unavailable until trusted entitlements are connected", () => {
  assert.equal(catalogue.developerCatalogue.status, "not-connected");
  assert.equal(runtime.entitlementsEndpoint, null);
});

test("auth handoff is exact and no catalogue, release or update endpoint is guessed", () => {
  for (const key of ["catalogueEndpoint", "entitlementsEndpoint", "releasesEndpoint", "updatesEndpoint"]) {
    assert.equal(runtime[key], null);
  }
  assert.equal(runtime.signInUrl, "https://smarthub-central.vercel.app/login");
  assert.equal(runtime.registerUrl, "https://smarthub-central.vercel.app/register");
  assert.ok(runtime.trustedOrigins.includes("https://smarthub-central.vercel.app"));
  assert.ok(runtime.trustedOrigins.includes("https://sanctuary-home.vercel.app"));
  assert.ok(runtime.trustedOrigins.includes("https://smarthub-central-v1.pages.dev"));
});

test("the catalogue models independent PWA, Android, iOS and desktop distribution", () => {
  const project = catalogue.projects.find((project) => project.id === "sanctuary");
  assert.equal(project.pwa.status, "not-verified");
  assert.equal(project.pwa.url, null);
  assert.equal(project.ios.status, "not-published");
  assert.equal(project.ios.storeUrl, null);
  assert.equal(project.desktop.status, "not-published");
  assert.equal(project.desktop.downloadUrl, null);
  assert.equal(project.android.packageId, "com.guildsanctuary.app");
});

test("every public project has a unique stable id and Android package id", () => {
  const ids = catalogue.projects.map((project) => project.id);
  assert.equal(new Set(ids).size, ids.length);
  const packageIds = catalogue.projects.map((project) => project.android?.packageId).filter(Boolean);
  assert.equal(new Set(packageIds).size, packageIds.length);
});

import { validateCatalogue } from "./validate-catalogue.mjs";
import { applyVerifiedReleases, buildReleaseRecord, isVerifiableManifest } from "./sync-approved-releases.mjs";

const clone = (value) => JSON.parse(JSON.stringify(value));

test("behavioural: current catalogue passes release cross-checks", () => {
  assert.doesNotThrow(() => validateCatalogue(clone(catalogue), clone(runtime)));
});

test("behavioural: mismatched release hash is rejected", () => {
  const fixture = clone(catalogue);
  fixture.releases[0].sha256 = "0".repeat(64);
  assert.throws(() => validateCatalogue(fixture, clone(runtime)), /release hash must match/);
});

test("behavioural: debug-signed release labelled approved is rejected", () => {
  const fixture = clone(catalogue);
  fixture.releases[0].status = "approved";
  fixture.releases[0].channel = "public";
  fixture.projects.find((project) => project.id === "sanctuary").android.distributionChannel = "public";
  assert.throws(() => validateCatalogue(fixture, clone(runtime)), /must not be debug-signed/);
});

test("behavioural: missing or inexact source commit is rejected", () => {
  for (const bad of [null, undefined, "abc123", "z".repeat(40)]) {
    const fixture = clone(catalogue);
    fixture.releases[0].sourceCommit = bad;
    fixture.projects.find((project) => project.id === "sanctuary").android.sourceCommit = bad;
    assert.throws(() => validateCatalogue(fixture, clone(runtime)), /exact source commit/);
  }
});

test("behavioural: release referencing an unlisted project is rejected", () => {
  const fixture = clone(catalogue);
  fixture.releases[0].projectId = "not-listed";
  assert.throws(() => validateCatalogue(fixture, clone(runtime)), /must reference a listed project/);
});

test("behavioural: channel and notes mismatches against the listing are rejected", () => {
  const channelFixture = clone(catalogue);
  channelFixture.releases[0].channel = "public";
  assert.throws(() => validateCatalogue(channelFixture, clone(runtime)), /release audience must match|owner tester/);
  const notesFixture = clone(catalogue);
  notesFixture.releases[0].notes = "Different notes.";
  assert.throws(() => validateCatalogue(notesFixture, clone(runtime)), /release notes must match/);
});

test("behavioural: invalid artifact size and minimum SDK are rejected", () => {
  const sizeFixture = clone(catalogue);
  sizeFixture.releases[0].artifactSizeBytes = -1;
  sizeFixture.projects.find((project) => project.id === "sanctuary").android.artifactSizeBytes = -1;
  assert.throws(() => validateCatalogue(sizeFixture, clone(runtime)), /artifact size must be a positive safe integer/);
  const sdkFixture = clone(catalogue);
  sdkFixture.releases[0].minAndroidSdk = 12;
  sdkFixture.projects.find((project) => project.id === "sanctuary").android.minAndroidSdk = 12;
  assert.throws(() => validateCatalogue(sdkFixture, clone(runtime)), /minimum Android SDK/);
});

test("behavioural: sync-script output passes the validator (canonical fields)", () => {
  const manifest = {
    status: "approved",
    audience: "public",
    platform: "android",
    projectId: "sanctuary",
    packageId: "com.guildsanctuary.app",
    apkAssetName: "sanctuary.apk",
    version: "2.0",
    versionCode: 2,
    sha256: "a".repeat(64),
    signingCertificateSha256: "b".repeat(64),
    sourceCommit: "c".repeat(40),
    debugSigned: false,
    releaseNotes: "Approved public release.",
    minimumAndroidVersion: 26,
  };
  assert.equal(isVerifiableManifest(manifest), true);
  const record = buildReleaseRecord(
    manifest,
    { published_at: "2026-12-12T00:00:00Z", body: "" },
    { browser_download_url: "https://github.com/platinumsoundz/SmartHub-Central/releases/download/v2.0/sanctuary.apk", size: 123456 },
    "a".repeat(64),
    { signingCertificateSha256: "b".repeat(64) },
  );
  assert.equal(record.notes, "Approved public release.");
  assert.equal(record.artifactSizeBytes, 123456);
  assert.equal(record.minAndroidSdk, 26);
  assert.equal(record.debugSigned, false);
  assert.equal("releaseNotes" in record, false);
  assert.equal("sizeBytes" in record, false);
  assert.equal("minimumAndroidVersion" in record, false);

  const fixture = clone(catalogue);
  applyVerifiedReleases(fixture, [record], new Set(["sanctuary"]));
  assert.equal(fixture.projects.find((project) => project.id === "sanctuary").android.distributionChannel, "public");
  assert.equal(fixture.projects.find((project) => project.id === "sanctuary").android.debugSigned, false);
  assert.equal(fixture.projects.find((project) => project.id === "sanctuary").android.notes, record.notes);
  assert.doesNotThrow(() => validateCatalogue(fixture, clone(runtime)));
});

test("behavioural: sync rejects manifests without provenance, notes or release signing", () => {
  const base = {
    status: "approved", audience: "public", platform: "android",
    projectId: "sanctuary", packageId: "com.guildsanctuary.app",
    apkAssetName: "sanctuary.apk", version: "2.0", versionCode: 2,
    sha256: "a".repeat(64), signingCertificateSha256: "b".repeat(64),
    sourceCommit: "c".repeat(40), debugSigned: false, notes: "Notes.",
  };
  assert.equal(isVerifiableManifest(base), true);
  assert.equal(isVerifiableManifest({ ...base, sourceCommit: null }), false);
  assert.equal(isVerifiableManifest({ ...base, notes: "  " }), false);
  assert.equal(isVerifiableManifest({ ...base, debugSigned: true }), false);
  assert.equal(isVerifiableManifest({ ...base, debugSigned: undefined }), false);
});
