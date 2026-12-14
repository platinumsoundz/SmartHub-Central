// Public catalogue contract: Central is anonymous presentation/downloads only.
// Pin canonical package IDs and ensure no account/entitlement fields leak.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const catalogue = JSON.parse(read("../assets/catalogue.json"));
const runtime = JSON.parse(read("../assets/runtime-config.json"));
const sync = read("./sync-approved-releases.mjs");
const index = read("../index.html");
const app = read("../assets/app.js");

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

// Public catalogue is exactly the reviewed public manifest; private and
// developer-only entries are intentionally absent from this anonymous site.
assert.deepEqual(
  catalogue.projects.map((project) => project.id),
  ["smarthub", "sanctuary"],
);
assert.equal(catalogue.authoritative, false, "snapshot is presentation data, never an access grant");
assert.ok(catalogue.projects.every((p) => !("accessTier" in p)), "public catalogue must not carry account tiers");
assert.ok(catalogue.projects.every((p) => !/basic account|account centre|sign-in|entitlement/i.test(p.status + " " + p.description)), "public metadata must not expose account/entitlement classifications");

// Sanctuary: standalone package, pending public-only, no tester/debug APK.
const sanctuary = catalogue.projects.find((p) => p.id === "sanctuary");
assert.equal(sanctuary.android.packageId, "com.thesanctuary.app");
assert.equal(sanctuary.android.releaseStatus, "pending");
assert.equal(sanctuary.android.distributionChannel, "public");
assert.equal(sanctuary.android.debugSigned, false);
assert.equal(sanctuary.android.downloadUrl, null);
assert.deepEqual(catalogue.releases, [], "no APK is advertised until a signed public build is verified");
assert.ok(catalogue.releases.every((r) => r.status === "approved" && r.debugSigned === false));

// Developer-only projects, including Guild, are intentionally absent from
// the anonymous catalogue; SmartHub remains the only access-control authority.
for (const id of ["guild", "cards-and-puzzles", "platinum-studio", "the-5-sleeves-2d", "the-5-sleeves-3d", "fighting-game", "cipher-scanner"]) {
  assert.ok(!catalogue.projects.some((p) => p.id === id), id + " must remain developer-only");
}

// Anonymous-only boundary: runtime config contains no endpoints or auth URLs.
assert.deepEqual(Object.keys(runtime).sort(), ["environment", "trustedOrigins"]);
assert.equal(runtime.environment, "anonymous-public-catalogue");
assert.equal(catalogue.publicScope.status, "public-only");
assert.ok(!/data-signin-link|data-register-link|id="account"|YOUR ECOSYSTEM ACCOUNT/i.test(index));
assert.ok(!/credentials: ["']include|entitlementsEndpoint|signInUrl|registerUrl|accessToken|refreshToken/i.test(app));
// SEO/meta accuracy: canonical Central origin, no tester-build claims.
assert.ok(index.includes('<link rel="canonical" href="https://smarthub-project-launchpad.vercel.app/">'));
assert.ok(index.includes('property="og:title" content="SmartHub Central"'));
assert.ok(!index.includes("owner-testing builds are listed"), "tester builds must not be advertised");

console.log("Central public catalogue checks passed: canonical IDs, anonymous-only boundary, no account-tier data, no tester/debug APK advertised.");
