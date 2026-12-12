// Batch C3 conformance: catalogue.json must match the committed SmartHub
// manifest (provenance + public fields), carry no non-public fields, omit
// developer-only projects, and keep Sanctuary Android pending/public-only.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyManifest } from "./sync-catalogue-manifest.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const manifest = readJson("../assets/central-catalogue-manifest.json");
const catalogue = readJson("../assets/catalogue.json");

assert.equal(manifest.schemaVersion, 1, "manifest schema version must be supported");
assert.equal(manifest.kind, "smarthub-central-public-catalogue-manifest");
assert.equal(manifest.authoritative, false, "manifest snapshot must never claim live authority");
assert.equal(manifest.sourceRepository, "platinumsoundz/SmartHub");
assert.match(manifest.sourceCommit ?? "", /^[a-f0-9]{40}$/i, "manifest must record exact SmartHub source commit");
assert.ok(!Number.isNaN(Date.parse(manifest.generatedAt ?? "")), "manifest must record generatedAt");

assert.equal(catalogue.sourceStatus, "reviewed-manifest-snapshot");
assert.equal(catalogue.authoritative, false, "static catalogue must never claim to be authoritative");
assert.deepEqual(catalogue.provenance, {
  sourceRepository: manifest.sourceRepository,
  sourceCommit: manifest.sourceCommit,
  generatedAt: manifest.generatedAt,
  manifestSchemaVersion: manifest.schemaVersion,
  manifestPath: "assets/central-catalogue-manifest.json",
}, "catalogue provenance must match the committed manifest");

// Regeneration is idempotent: applying the manifest to the current
// catalogue reproduces it exactly (release records preserved).
assert.deepEqual(applyManifest(manifest, catalogue), catalogue,
  "assets/catalogue.json has drifted from the manifest — run scripts/sync-catalogue-manifest.mjs");

// Public fields only; developer-only omission; Guild preview/no package ID.
const allowedManifestKeys = ["id", "name", "description", "category", "status", "launch"];
for (const entry of manifest.projects) {
  assert.deepEqual(Object.keys(entry).sort(), [...allowedManifestKeys].sort(), entry.id + " must carry public fields only");
  assert.ok(!/basic account|account centre|sign-in|entitlement/i.test(entry.status + " " + entry.description), entry.id + " must not expose account-tier metadata");
}
const ids = catalogue.projects.map((project) => project.id);
assert.deepEqual(ids, manifest.projects.map((entry) => entry.id), "catalogue projects must be exactly the manifest projects");
for (const developerOnly of ["platinum-studio", "the-5-sleeves-2d", "the-5-sleeves-3d", "fighting-game", "cipher-scanner"]) {
  assert.ok(!ids.includes(developerOnly), developerOnly + " is developer-only and must be omitted from the public catalogue");
}
const guild = catalogue.projects.find((project) => project.id === "guild");
assert.equal(guild.web.status, "preview", "Guild web launch must stay labelled preview");
assert.equal(guild.web.preview, true);
assert.equal(guild.web.embedAllowed, false);
assert.equal(guild.android.packageId, "com.theguild.app", "Guild canonical package ID pending, mirroring Sanctuary");
assert.equal(guild.android.releaseStatus, "pending", "Guild Android must stay pending until signed APK verified");
assert.equal(guild.android.downloadUrl, null, "Guild Android download must not be asserted");
assert.ok(catalogue.projects.every((project) => !("accessTier" in project)), "public catalogue must omit account-tier data");
assert.equal(catalogue.publicScope.status, "public-only");

// Sanctuary Android: tester/debug build withdrawn (Ash-authorized,
// 2026-12-12). Public standalone package pending a signed, verified APK;
// no tester record may be re-advertised.
const sanctuary = catalogue.projects.find((project) => project.id === "sanctuary");
assert.equal(sanctuary.android.packageId, "com.thesanctuary.app");
assert.equal(sanctuary.android.releaseStatus, "pending");
assert.equal(sanctuary.android.distributionChannel, "public");
assert.equal(sanctuary.android.debugSigned, false);
assert.equal(sanctuary.android.downloadUrl, null);
assert.deepEqual(catalogue.releases, [], "no APK release is advertised until a signed public build is verified");

console.log("Central catalogue manifest checks passed: " + ids.length + " public project(s) from SmartHub " + manifest.sourceCommit.slice(0, 7) + "; Sanctuary Android pending public-only.");
