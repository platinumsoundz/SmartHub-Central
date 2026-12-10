import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const releaseValidator = readFileSync(new URL("./validate-catalogue.mjs", import.meta.url), "utf8");

const catalogue = JSON.parse(readFileSync(new URL("../assets/catalogue.json", import.meta.url), "utf8"));
const runtime = JSON.parse(readFileSync(new URL("../assets/runtime-config.json", import.meta.url), "utf8"));

test("only the public Sanctuary project is exposed in the bootstrap catalogue", () => {
  assert.deepEqual(catalogue.projects.map((project) => project.id), ["sanctuary"]);
  assert.equal(catalogue.projects[0].intendedAudience, "public");
});

test("the Sanctuary APK is listed only as a clearly labelled owner tester build", () => {
  const android = catalogue.projects[0].android;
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
  const web = catalogue.projects[0].web;
  assert.equal(web.status, "verified");
  assert.equal(web.url, "https://sanctuary-home.vercel.app");
  assert.equal(web.embedAllowed, false);
});

test("developer catalogue stays unavailable until trusted entitlements are connected", () => {
  assert.equal(catalogue.developerCatalogue.status, "not-connected");
  assert.equal(runtime.entitlementsEndpoint, null);
});

test("no live auth, catalogue, release or update endpoint is guessed", () => {
  for (const key of ["catalogueEndpoint", "entitlementsEndpoint", "releasesEndpoint", "updatesEndpoint", "signInUrl"]) {
    assert.equal(runtime[key], null);
  }
  assert.ok(runtime.trustedOrigins.includes("https://sanctuary-home.vercel.app"));
  assert.ok(runtime.trustedOrigins.includes("https://smarthub-central-v1.pages.dev"));
});

test("the catalogue models independent PWA, Android, iOS and desktop distribution", () => {
  const project = catalogue.projects[0];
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


test("release validator binds every APK record to its public project metadata", () => {
  assert.match(releaseValidator, /release must reference a listed project/);
  assert.match(releaseValidator, /release display name must match its project/);
  assert.match(releaseValidator, /release package ID must match the project's Android package/);
  assert.match(releaseValidator, /release version code must match the project's Android listing/);
  assert.match(releaseValidator, /release URL must match the project's Android listing/);
  assert.match(releaseValidator, /release hash must match the project's Android listing/);
  assert.match(releaseValidator, /release signing certificate must match the project's Android listing/);
});

test("release validator requires source provenance and audience-safe signing status", () => {
  assert.match(releaseValidator, /release must identify its exact source commit/);
  assert.match(releaseValidator, /release notes must be present/);
  assert.match(releaseValidator, /approved public releases must not be debug-signed/);
  assert.match(releaseValidator, /artifact size must be a positive safe integer/);
  assert.match(releaseValidator, /minimum Android SDK must be a supported API level/);
});
