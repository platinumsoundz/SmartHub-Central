import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateCatalogueProvenance } from "./catalogue-provenance.mjs";
import { validatePublicProjectLinks } from "./public-link-integrity.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

export function validateCatalogue(catalogue, runtime) {

assert.equal(catalogue.schemaVersion, 1, "catalogue schema version must be supported");
assert.ok(catalogue.sourceStatus === "bootstrap-only" || catalogue.sourceStatus === "reviewed-manifest-snapshot", "the local catalogue must identify itself as a bootstrap or reviewed-manifest snapshot");
if (catalogue.sourceStatus === "reviewed-manifest-snapshot") {
  // Batch C3: provenance ties the snapshot to SmartHub's registry commit.
  assert.equal(catalogue.provenance?.sourceRepository, "platinumsoundz/SmartHub", "manifest snapshot must record its SmartHub source");
  assert.match(catalogue.provenance?.sourceCommit ?? "", /^[a-f0-9]{40}$/i, "manifest snapshot must record the exact source commit");
  validateCatalogueProvenance(catalogue.provenance);
}
assert.equal(catalogue.authoritative, false, "the static catalogue must never claim to be authoritative");
assert.ok(Array.isArray(catalogue.projects), "catalogue projects must be an array");
assert.ok(catalogue.projects.length > 0, "public bootstrap catalogue must contain at least one project");
assert.ok(Array.isArray(runtime.trustedOrigins), "trusted origins must be an explicit allow-list");

for (const origin of runtime.trustedOrigins) {
  const parsed = new URL(origin);
  assert.equal(parsed.protocol, "https:", "trusted origins must use HTTPS");
  assert.equal(parsed.origin, origin, "trusted origins must contain only exact origins, without paths");
}

validatePublicProjectLinks(catalogue.projects, runtime.trustedOrigins);

const ids = new Set();
const androidPackageIds = new Set();
const validateTrustedHttps = (value, label) => {
  const url = new URL(value);
  assert.equal(url.protocol, "https:", label + " must use HTTPS");
  assert.ok(runtime.trustedOrigins.includes(url.origin), label + " origin must be allow-listed");
};
// Central-hosted distribution (owner decision, 2026-12-12): approved APKs are
// published as SmartHub-Central GitHub Releases. That exact repository path is
// allowed for APK downloads without allow-listing all of github.com.
const validateApkDownloadUrl = (value, label) => {
  const url = new URL(value);
  assert.equal(url.protocol, "https:", label + " must use HTTPS");
  const centralHosted = url.origin === "https://github.com" &&
    url.pathname.startsWith("/platinumsoundz/SmartHub-Central/releases/download/");
  assert.ok(centralHosted || runtime.trustedOrigins.includes(url.origin),
    label + " must be Central-hosted or on an allow-listed origin");
};
for (const project of catalogue.projects) {
  assert.match(project.id, /^[a-z0-9][a-z0-9-]*$/, "project IDs must be stable URL-safe identifiers");
  assert.ok(!ids.has(project.id), "duplicate project ID: " + project.id);
  ids.add(project.id);
  assert.ok(project.name && project.category && project.description, project.id + " must have public display metadata");
  assert.ok(project.web && project.android, project.id + " must declare its web and Android channel states");
  assert.equal(project.intendedAudience, "public", "the public static catalogue must not expose developer-only projects");
  assert.equal(project.web.embedAllowed, false, "embedding must remain disabled until each origin is reviewed");
  if (project.web.url !== null) {
    // "preview" destinations (Guild) are clickable only as labelled
    // external preview launches on an exact allow-listed origin, never
    // embedded and never presented as canonical production.
    assert.ok(project.web.status === "verified" || project.web.status === "preview", "web destinations must be verified or labelled preview before they become clickable");
    if (project.web.status === "preview") {
      assert.equal(project.web.preview, true, "preview web destinations must carry the preview label flag");
      assert.equal(project.web.launchMode, "external", "preview web destinations launch externally only");
    }
    validateTrustedHttps(project.web.url, "web destination");
  }
  for (const forbidden of ["accessTier", "entitlements", "accountId", "userId", "role", "permissions"]) {
    assert.ok(!(forbidden in project), project.id + " must not contain " + forbidden);
  }
  if (project.android.packageId) {
    assert.match(project.android.packageId, /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/, "Android package IDs must be valid reverse-domain identifiers");
    assert.ok(!androidPackageIds.has(project.android.packageId), "duplicate Android package ID: " + project.android.packageId);
    androidPackageIds.add(project.android.packageId);
  }
  if (project.android.downloadUrl !== null) {
    assert.equal(project.android.releaseStatus, "available", "an APK URL requires an available release");
    assert.ok(project.android.version && Number.isInteger(project.android.versionCode) && project.android.versionCode > 0);
    assert.match(project.android.sha256 ?? "", /^[a-f0-9]{64}$/i, "APK SHA-256 must be present");
    assert.match(project.android.signingCertificateSha256 ?? "", /^[a-f0-9]{64}$/i, "signing certificate fingerprint must be present");
    validateApkDownloadUrl(project.android.downloadUrl, "APK download");
  }
  for (const [channel, statusKey, urlKey] of [["pwa", "status", "url"], ["ios", "status", "storeUrl"], ["desktop", "status", "downloadUrl"]]) {
    const entry = project[channel];
    if (entry?.[urlKey] !== null && entry?.[urlKey] !== undefined) {
      const availableState = channel === "pwa" ? "verified" : "available";
      assert.equal(entry[statusKey], availableState, channel + " URLs require a verified available state");
      validateTrustedHttps(entry[urlKey], channel + " destination");
      if (channel === "desktop") assert.match(entry.sha256 ?? "", /^[a-f0-9]{64}$/i, "desktop download SHA-256 must be present");
    }
  }
}
assert.equal(catalogue.publicScope?.status, "public-only", "catalogue must declare its anonymous public scope");
assert.ok(!("developerCatalogue" in catalogue), "public catalogue must not describe authenticated developer catalogue state");
assert.deepEqual(Object.keys(runtime).sort(), ["environment", "trustedOrigins"], "runtime config must not contain auth or remote API endpoints");
assert.equal(runtime.environment, "anonymous-public-catalogue");
const projectsById = new Map(catalogue.projects.map((project) => [project.id, project]));
for (const release of catalogue.releases || []) {
  assert.ok(release.status === "approved" || (release.status === "tester" && release.channel === "owner-tester" && release.debugSigned === true), "release must be approved production or explicitly labelled owner tester build");
  assert.ok(release.projectId && projectsById.has(release.projectId), "release must reference a listed project");
  const project = projectsById.get(release.projectId);
  assert.equal(release.projectName, project.name, "release display name must match its project");
  validateApkDownloadUrl(release.downloadUrl, "release download");
  assert.match(release.sha256 ?? "", /^[a-f0-9]{64}$/i, "release SHA-256 must be present");
  assert.match(release.signingCertificateSha256 ?? "", /^[a-f0-9]{64}$/i, "release signing certificate fingerprint must be present");
  assert.match(release.sourceCommit ?? "", /^[a-f0-9]{40}$/i, "release must identify its exact source commit");
  assert.ok(typeof release.notes === "string" && release.notes.trim().length > 0, "release notes must be present");
  if (release.status === "approved") {
    assert.equal(release.debugSigned, false, "approved public releases must not be debug-signed");
    assert.notEqual(release.channel, "owner-tester", "approved public releases cannot use the owner-tester channel");
  }
  if ((release.platform || "android") === "android") {
    assert.ok(androidPackageIds.has(release.packageId), "Android release package ID must belong to a listed project");
    assert.ok(Number.isInteger(release.versionCode) && release.versionCode > 0, "Android release requires a positive version code");
    assert.equal(release.packageId, project.android.packageId, "release package ID must match the project's Android package");
    assert.equal(release.version, project.android.version, "release version must match the project's Android listing");
    assert.equal(release.versionCode, project.android.versionCode, "release version code must match the project's Android listing");
    assert.equal(release.downloadUrl, project.android.downloadUrl, "release URL must match the project's Android listing");
    assert.equal(release.sha256, project.android.sha256, "release hash must match the project's Android listing");
    assert.equal(release.signingCertificateSha256, project.android.signingCertificateSha256, "release signing certificate must match the project's Android listing");
    assert.equal(release.debugSigned, project.android.debugSigned, "release signing status must match the project's Android listing");
    assert.equal(release.channel, project.android.distributionChannel, "release audience must match the project's Android listing");
    assert.equal(release.sourceCommit, project.android.sourceCommit, "release source commit must match the project's Android listing");
    assert.equal(release.notes, project.android.notes, "release notes must match the project's Android listing");
    if (release.artifactSizeBytes !== undefined || project.android.artifactSizeBytes !== undefined) {
      assert.equal(release.artifactSizeBytes, project.android.artifactSizeBytes, "release artifact size must match the project's Android listing");
    }
    if (release.minAndroidSdk !== undefined || project.android.minAndroidSdk !== undefined) {
      assert.equal(release.minAndroidSdk, project.android.minAndroidSdk, "release minimum Android SDK must match the project's Android listing");
    }
  }
  if (release.artifactSizeBytes !== undefined) {
    assert.ok(Number.isSafeInteger(release.artifactSizeBytes) && release.artifactSizeBytes > 0, "artifact size must be a positive safe integer");
  }
  if (release.minAndroidSdk !== undefined) {
    assert.ok(Number.isInteger(release.minAndroidSdk) && release.minAndroidSdk >= 23, "minimum Android SDK must be a supported API level");
  }
}



}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const catalogue = readJson("../assets/catalogue.json");
  const runtime = readJson("../assets/runtime-config.json");
  validateCatalogue(catalogue, runtime);
  console.log("Central catalogue checks passed: " + catalogue.projects.length + " public project(s); no unverified launch or APK URLs.");
}
