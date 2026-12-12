import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { validateReleaseProvenance, validatePublishedV1Agreement } from "./release-provenance.mjs";

const manifest = JSON.parse(readFileSync(new URL("../assets/release-manifest.json", import.meta.url), "utf8"));
const published = {
  app: "sanctuary", channel: "stable", versionName: "1.0.8", status: "published",
  releaseTag: "v1.0.8", assetName: "sanctuary-1.0.8.apk",
  sourceCommit: "a".repeat(40),
  ownerApprovalRef: "https://github.com/platinumsoundz/SmartHub-Central/issues/51",
  verifiedAt: "2026-12-12T20:00:00Z", artifactSizeBytes: 123456,
};

test("current manifest keeps every unverified release no-download and provenance-free", () => {
  assert.equal(validateReleaseProvenance(manifest.entries).length, 4);
  assert.ok(manifest.entries.every((entry) => entry.status === "pending"));
});

test("complete published provenance is accepted as a metadata contract fixture", () => {
  assert.deepEqual(validateReleaseProvenance([published]), [published]);
});

test("published entry missing owner approval evidence fails closed", () => {
  const entry = { ...published, ownerApprovalRef: null };
  assert.throws(() => validateReleaseProvenance([entry]), /ownerApprovalRef/);
});

test("published entry with a malformed source commit fails closed", () => {
  assert.throws(() => validateReleaseProvenance([{ ...published, sourceCommit: "not-a-commit" }]), /sourceCommit/);
});

test("published entry with an unsafe asset path or non-APK fails closed", () => {
  assert.throws(() => validateReleaseProvenance([{ ...published, assetName: "../release.apk" }]), /assetName/);
});

test("pending entry cannot smuggle a download approval reference or artifact metadata", () => {
  assert.throws(() => validateReleaseProvenance([{
    app: "sanctuary", channel: "stable", versionName: "1.0.8", status: "pending",
    releaseTag: "v1.0.8",
  }]), /pending entry must not assert releaseTag/);
});


test("published entries must exactly match the approved public V1 release index", () => {
  const release = {
    status: "approved", audience: "public", channel: "public", platform: "android",
    projectId: "sanctuary", packageId: "com.thesanctuary.app", version: "1.0.8", versionCode: 9,
    downloadUrl: "https://github.com/platinumsoundz/SmartHub-Central/releases/download/v1.0.8/sanctuary-1.0.8.apk",
    sha256: "c".repeat(64), signingCertificateSha256: "d".repeat(64),
    sourceCommit: "a".repeat(40), artifactSizeBytes: 123456,
  };
  const entry = {
    ...published, packageId: release.packageId, versionCode: release.versionCode,
    downloadUrl: release.downloadUrl, sha256: release.sha256,
    signingCertificateSha256: release.signingCertificateSha256,
    sourceCommit: release.sourceCommit, artifactSizeBytes: release.artifactSizeBytes,
  };
  assert.deepEqual(validatePublishedV1Agreement([entry], [release]), { published: 1, verified: 1 });
  assert.throws(() => validatePublishedV1Agreement([entry], []), /approved public V1 release/);
  assert.deepEqual(validatePublishedV1Agreement([{ ...entry, status: "pending" }], []), { published: 0, verified: 0 });
});
