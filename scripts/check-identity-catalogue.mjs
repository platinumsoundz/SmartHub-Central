// Identity/catalogue contract (2026-12-12): Central is presentation only;
// SmartHub is the identity authority. This check pins canonical Android
// package IDs and public/basic/developer-only catalogue accuracy so stale
// IDs or unreleased/gated products cannot be presented as live.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const catalogue = JSON.parse(read("../assets/catalogue.json"));
const runtime = JSON.parse(read("../assets/runtime-config.json"));
const sync = read("./sync-approved-releases.mjs");
const index = read("../index.html");

// Canonical release allowlist IDs (Ash 2026-12-12; owner Play-availability
// checks still required before any publication).
for (const [id, packageId] of [
  ["sanctuary", "com.thesanctuary.app"],
  ["guild", "com.theguild.app"],
  ["platinum-studio", "com.platinumstudio.app"],
  ["smarthub", "com.smarthub.app"],
]) {
  assert.ok(
    sync.includes(`['${id}', { name:`) && sync.includes(`packageId: '${packageId}'`),
    `sync allowlist must pin ${id} to ${packageId}`,
  );
}
for (const stale of ["com.guildsanctuary.app", "com.platinumsoundz.guild", "com.platinumsoundz.platinumstudio", "org.eu.smartecohub.app"]) {
  assert.ok(!sync.includes(stale), `stale package ID ${stale} must not return`);
  assert.ok(!JSON.stringify(catalogue).includes(stale), `catalogue must not carry ${stale}`);
}

// Public catalogue is exactly the manifest projects; developer-only and
// non-app entries (Studio, Assets library, Cards) stay omitted until
// SmartHub's authenticated catalogue/entitlements service is verified.
assert.deepEqual(
  catalogue.projects.map((project) => project.id),
  ["smarthub", "smarthub-central", "sanctuary", "guild"],
);
assert.equal(catalogue.authoritative, false, "snapshot is presentation data, never an access grant");
const basic = catalogue.projects.filter((p) => p.accessTier === "basic").map((p) => p.id).sort();
assert.deepEqual(basic, ["guild", "sanctuary"], "basic SmartHub accounts get Sanctuary + Guild only");

// Sanctuary: standalone package, pending public-only, no tester/debug APK.
const sanctuary = catalogue.projects.find((p) => p.id === "sanctuary");
assert.equal(sanctuary.android.packageId, "com.thesanctuary.app");
assert.equal(sanctuary.android.releaseStatus, "pending");
assert.equal(sanctuary.android.distributionChannel, "public");
assert.equal(sanctuary.android.debugSigned, false);
assert.equal(sanctuary.android.downloadUrl, null);
assert.deepEqual(catalogue.releases, [], "no APK is advertised until a signed public build is verified");
assert.ok(catalogue.releases.every((r) => r.status === "approved" && r.debugSigned === false));

// Guild: basic tier, labelled external web preview, canonical Android
// package pending public-only (mirrors Sanctuary), no download asserted
// until its signed APK is published and verified.
const guild = catalogue.projects.find((p) => p.id === "guild");
assert.equal(guild.web.status, "preview");
assert.equal(guild.web.preview, true);
assert.equal(guild.web.embedAllowed, false);
assert.equal(guild.android.packageId, "com.theguild.app");
assert.equal(guild.android.releaseStatus, "pending");
assert.equal(guild.android.distributionChannel, "public");
assert.equal(guild.android.debugSigned, false);
assert.equal(guild.android.downloadUrl, null);

// Auth hand-off only: exact SmartHub login/register, no guessed endpoints,
// Central never receives credentials or tokens.
assert.equal(runtime.signInUrl, "https://smarthub-central.vercel.app/login");
assert.equal(runtime.registerUrl, "https://smarthub-central.vercel.app/register");
for (const key of ["catalogueEndpoint", "entitlementsEndpoint", "releasesEndpoint", "updatesEndpoint"]) {
  assert.equal(runtime[key], null, `${key} stays unconfigured until verified`);
}
assert.equal(catalogue.developerCatalogue.status, "not-connected");

// SEO/meta accuracy: canonical Central origin, no tester-build claims.
assert.ok(index.includes('<link rel="canonical" href="https://smarthub-central-v1.pages.dev/">'));
assert.ok(index.includes('property="og:title" content="SmartHub Central"'));
assert.ok(!index.includes("owner-testing builds are listed"), "tester builds must not be advertised");

console.log("Central identity-catalogue checks passed: canonical IDs, basic=Sanctuary+Guild, developer-only omitted, no tester/debug APK advertised.");
