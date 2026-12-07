import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const catalogue = readJson("../assets/catalogue.json");
const runtime = readJson("../assets/runtime-config.json");

assert.equal(catalogue.schemaVersion, 1, "catalogue schema version must be supported");
assert.equal(catalogue.sourceStatus, "bootstrap-only", "the local catalogue must identify itself as a bootstrap snapshot");
assert.equal(catalogue.authoritative, false, "the static catalogue must never claim to be authoritative");
assert.ok(Array.isArray(catalogue.projects), "catalogue projects must be an array");
assert.ok(catalogue.projects.length > 0, "public bootstrap catalogue must contain at least one project");
assert.ok(Array.isArray(runtime.trustedOrigins), "trusted origins must be an explicit allow-list");

for (const origin of runtime.trustedOrigins) {
  const parsed = new URL(origin);
  assert.equal(parsed.protocol, "https:", "trusted origins must use HTTPS");
  assert.equal(parsed.origin, origin, "trusted origins must contain only exact origins, without paths");
}

const ids = new Set();
for (const project of catalogue.projects) {
  assert.match(project.id, /^[a-z0-9][a-z0-9-]*$/, "project IDs must be stable URL-safe identifiers");
  assert.ok(!ids.has(project.id), "duplicate project ID: " + project.id);
  ids.add(project.id);
  assert.ok(project.name && project.category && project.description, project.id + " must have public display metadata");
  assert.equal(project.intendedAudience, "public", "the public static catalogue must not expose developer-only projects");
  assert.equal(project.web.embedAllowed, false, "embedding must remain disabled until each origin is reviewed");
  if (project.web.url !== null) {
    const url = new URL(project.web.url);
    assert.equal(project.web.status, "verified", "web destinations must be verified before they become clickable");
    assert.equal(url.protocol, "https:", "web destinations must use HTTPS");
    assert.ok(runtime.trustedOrigins.includes(url.origin), "web destination origin must be allow-listed");
  }
  if (project.android.downloadUrl !== null) {
    const url = new URL(project.android.downloadUrl);
    assert.equal(project.android.releaseStatus, "available", "an APK URL requires an available release");
    assert.ok(project.android.version && Number.isInteger(project.android.versionCode) && project.android.versionCode > 0);
    assert.match(project.android.sha256 ?? "", /^[a-f0-9]{64}$/i, "APK SHA-256 must be present");
    assert.match(project.android.signingCertificateSha256 ?? "", /^[a-f0-9]{64}$/i, "signing certificate fingerprint must be present");
    assert.equal(url.protocol, "https:", "APK downloads must use HTTPS");
    assert.ok(runtime.trustedOrigins.includes(url.origin), "APK download origin must be allow-listed");
  }
}
assert.ok(catalogue.developerCatalogue, "developer catalogue state must be explicit");

for (const key of ["catalogueEndpoint", "entitlementsEndpoint", "releasesEndpoint", "updatesEndpoint", "signInUrl"]) {
  const value = runtime[key];
  if (value === null) continue;
  const url = new URL(value);
  assert.equal(url.protocol, "https:", key + " must use HTTPS");
  assert.ok(runtime.trustedOrigins.includes(url.origin), key + " origin must be allow-listed");
}

console.log("Central catalogue checks passed: " + catalogue.projects.length + " public project(s); no unverified launch or APK URLs.");
