import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const catalogue = JSON.parse(readFileSync(new URL("../assets/catalogue.json", import.meta.url), "utf8"));
const runtime = JSON.parse(readFileSync(new URL("../assets/runtime-config.json", import.meta.url), "utf8"));

test("only the public Sanctuary project is exposed in the bootstrap catalogue", () => {
  assert.deepEqual(catalogue.projects.map((project) => project.id), ["sanctuary"]);
  assert.equal(catalogue.projects[0].intendedAudience, "public");
});

test("Sanctuary uses its new standalone package and no tester-only APK is advertised", () => {
  const android = catalogue.projects[0].android;
  assert.equal(android.packageId, "com.thesanctuary.app");
  assert.equal(android.releaseStatus, "pending");
  assert.equal(android.distributionChannel, "public");
  assert.equal(android.downloadUrl, null);
  assert.equal(android.debugSigned, false);
  assert.deepEqual(catalogue.releases, []);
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
  assert.equal(project.android.packageId, "com.thesanctuary.app");
});

test("every public project has a unique stable id and Android package id", () => {
  const ids = catalogue.projects.map((project) => project.id);
  assert.equal(new Set(ids).size, ids.length);
  const packageIds = catalogue.projects.map((project) => project.android?.packageId).filter(Boolean);
  assert.equal(new Set(packageIds).size, packageIds.length);
});
