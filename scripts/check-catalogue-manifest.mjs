// Batch C3 conformance: catalogue.json must match the committed SmartHub
// manifest (provenance + public fields), carry no non-public fields, omit
// developer-only projects, and preserve the Sanctuary tester record.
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
const allowedManifestKeys = ["id", "name", "description", "category", "status", "accessTier", "launch"];
for (const entry of manifest.projects) {
  assert.deepEqual(Object.keys(entry).sort(), [...allowedManifestKeys].sort(), entry.id + " must carry public fields only");
  assert.ok(entry.accessTier === "public" || entry.accessTier === "basic");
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
assert.equal(guild.android.packageId, null, "Guild package ID is parked and must not be asserted");
const basicIds = catalogue.projects.filter((project) => project.accessTier === "basic").map((project) => project.id).sort();
assert.deepEqual(basicIds, ["guild", "sanctuary"], "basic tier must mirror Sanctuary + Guild");

// Sanctuary tester record preserved (Ashley decision pending; untouched).
const sanctuary = catalogue.projects.find((project) => project.id === "sanctuary");
assert.equal(sanctuary.android.distributionChannel, "owner-tester");
assert.equal(sanctuary.android.debugSigned, true);
assert.equal(catalogue.releases.length, 1, "tester release record must be preserved");
assert.equal(catalogue.releases[0].projectId, "sanctuary");
assert.equal(catalogue.releases[0].sha256, sanctuary.android.sha256);

console.log("Central catalogue manifest checks passed: " + ids.length + " public project(s) from SmartHub " + manifest.sourceCommit.slice(0, 7) + "; tester record preserved.");
