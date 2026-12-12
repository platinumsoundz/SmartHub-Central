// Release-index generation (roadmap: release-index).
// assets/release-manifest.json is authoritative. The index is a deterministic,
// derived view for consumers: pending entries carry no download fields at all,
// published entries carry the full integrity set. Never invent URLs, hashes,
// signing certificates or version codes here — generation only copies and
// reshapes manifest data after validateReleaseManifest has passed.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { validateReleaseManifest } from "./validate-release-manifest.mjs";
import { CHANNEL_METADATA } from "../assets/release-history.mjs";

export const RELEASE_INDEX_SCHEMA = "central-release-index/v1";
const CHANNEL_ORDER = { stable: 0, tester: 1 };

export function buildReleaseIndex(manifest, catalogue, runtime) {
  const entries = validateReleaseManifest(manifest, catalogue, runtime);
  const sorted = [...entries].sort((a, b) =>
    a.app.localeCompare(b.app) ||
    (CHANNEL_ORDER[a.channel] - CHANNEL_ORDER[b.channel]) ||
    a.versionName.localeCompare(b.versionName, undefined, { numeric: true }));
  return {
    schema: RELEASE_INDEX_SCHEMA,
    source: "assets/release-manifest.json",
    note: "Derived index — do not edit by hand. Regenerate with: npm run generate:release-index. Pending entries are no-download and omit downloadUrl/sha256/signingCertificateSha256 entirely.",
    entries: sorted.map((entry) => {
      const base = {
        app: entry.app,
        name: entry.name,
        packageId: entry.packageId,
        versionName: entry.versionName,
        versionCode: entry.versionCode,
        channel: entry.channel,
        channelLabel: CHANNEL_METADATA[entry.channel].label,
        releasedAt: entry.releasedAt ?? null,
        supersedes: entry.supersedes ?? null,
        status: entry.status,
        downloadable: entry.status === "published",
      };
      if (entry.status !== "published") return base;
      return {
        ...base,
        downloadUrl: entry.downloadUrl,
        sha256: entry.sha256,
        signingCertificateSha256: entry.signingCertificateSha256,
      };
    }),
  };
}

export function renderReleaseIndex(manifest, catalogue, runtime) {
  return `${JSON.stringify(buildReleaseIndex(manifest, catalogue, runtime), null, 2)}\n`;
}

export function checkReleaseIndex(indexText, manifest, catalogue, runtime) {
  const expected = renderReleaseIndex(manifest, catalogue, runtime);
  assert.equal(indexText, expected,
    "assets/release-index.json has drifted from assets/release-manifest.json — run npm run generate:release-index");
  const index = JSON.parse(indexText);
  assert.equal(index.schema, RELEASE_INDEX_SCHEMA, "release index schema");
  for (const entry of index.entries) {
    if (entry.status === "pending") {
      assert.equal(entry.downloadable, false, `${entry.app}: pending must not be downloadable`);
      for (const field of ["downloadUrl", "sha256", "signingCertificateSha256"]) {
        assert.ok(!(field in entry), `${entry.app}: pending index entry must omit ${field}`);
      }
    } else {
      assert.equal(entry.downloadable, true, `${entry.app}: published must be downloadable`);
      assert.ok(entry.downloadUrl && entry.sha256 && entry.signingCertificateSha256 &&
        Number.isInteger(entry.versionCode) && entry.versionCode >= 1,
        `${entry.app}: published index entry requires URL+sha256+signing+versionCode`);
    }
  }
  return index.entries;
}

const readJson = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const rendered = renderReleaseIndex(
    readJson("../assets/release-manifest.json"),
    readJson("../assets/catalogue.json"),
    readJson("../assets/runtime-config.json"),
  );
  writeFileSync(new URL("../assets/release-index.json", import.meta.url), rendered);
  const { entries } = JSON.parse(rendered);
  const published = entries.filter((e) => e.status === "published").length;
  console.log(`generate:release-index wrote assets/release-index.json (${entries.length} entries, ${published} published, ${entries.length - published} pending no-download)`);
}
