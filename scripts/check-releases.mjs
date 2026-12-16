// Validates v1/releases.json (the bot-refreshed verified-release index)
// and the v1 page wiring that consumes it. Mirrors the fail-closed filter
// in v1/releases.js: only approved, public, Android releases hosted on
// this repo's GitHub Releases with well-formed hashes may be advertised.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const index = JSON.parse(await readFile(new URL("../v1/releases.json", import.meta.url), "utf8"));

assert.equal(index.schemaVersion, 1, "releases.json schemaVersion must be 1");
assert.ok(!Number.isNaN(Date.parse(index.checkedAt)), "releases.json checkedAt must be a parseable timestamp");
assert.ok(Array.isArray(index.releases), "releases.json releases must be an array");
assert.ok(Array.isArray(index.updates), "releases.json updates must be an array");

for (const release of index.releases) {
  assert.equal(release.status, "approved", "only approved releases may enter the verified index");
  assert.equal(release.audience, "public", "only public releases may enter the verified index");
  assert.equal(release.platform, "android", "verified index currently covers Android releases only");
  const url = new URL(release.downloadUrl);
  assert.equal(url.origin, "https://github.com", "release downloads must be hosted on github.com");
  assert.ok(
    url.pathname.startsWith("/platinumsoundz/SmartHub-Central/releases/download/"),
    "release downloads must come from this repo's GitHub Releases",
  );
  assert.match(release.sha256 ?? "", /^[a-f0-9]{64}$/i, "release sha256 must be 64 hex chars");
  assert.match(release.signingCertificateSha256 ?? "", /^[a-f0-9]{64}$/i, "signing certificate sha256 must be 64 hex chars");
  assert.ok(Number.isInteger(release.versionCode), "release versionCode must be an integer");
  assert.ok(typeof release.packageId === "string" && release.packageId.includes("."), "release packageId must be a dotted id");
}

const page = await readFile(new URL("../v1/index.html", import.meta.url), "utf8");
assert.ok(/<script[^>]+src="\.\/releases\.js"/.test(page), "v1 page must load releases.js as an external script (CSP script-src 'self')");
assert.ok(!/<script>/.test(page), "v1 page must not contain inline scripts (CSP script-src 'self')");

const headers = await readFile(new URL("../v1/_headers", import.meta.url), "utf8");
assert.ok(headers.includes("Content-Security-Policy:"), "v1/_headers must set a Content-Security-Policy");
assert.ok(headers.includes("script-src 'self'"), "v1 CSP must restrict scripts to 'self'");

console.log(`check-releases: ok (${index.releases.length} verified releases, checkedAt ${index.checkedAt})`);
