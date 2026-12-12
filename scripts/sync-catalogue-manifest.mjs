// Public projection: regenerate assets/catalogue.json from the reviewed public
// manifest exported by SmartHub (assets/central-catalogue-manifest.json,
// copied from SmartHub docs/central-catalogue-manifest.json by PR).
//
// The manifest is the single source for public project metadata. Central
// owns only presentation plus release records: the existing Sanctuary
// Android pending listing, releases, updates and publicScope state
// are preserved exactly — this script never touches APK records
// (tester/debug APK withdrawn 2026-12-12; public-only).
import { readFileSync, writeFileSync } from "node:fs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

export function applyManifest(manifest, existing) {
  const existingById = new Map((existing.projects || []).map((project) => [project.id, project]));
  const projects = manifest.projects.map((entry) => {
    const prior = existingById.get(entry.id);
    return {
      id: entry.id,
      name: entry.name,
      category: entry.category,
      description: entry.description,
      // Only public presentation fields are projected; no account tiers,
      // entitlements or identity metadata enter the Central catalogue.
      intendedAudience: "public",
      status: entry.status,
      web: {
        status: entry.launch.preview ? "preview" : "verified",
        url: entry.launch.url,
        label: entry.launch.label,
        launchMode: "external",
        embedAllowed: false,
        preview: entry.launch.preview,
      },
      // Preserve any existing Android listing (e.g. Sanctuary pending record)
      // byte-for-byte; new entries assert no package ID or download.
      android: prior?.android ?? {
        packageId: null,
        releaseStatus: "not-published",
        version: null,
        versionCode: null,
        downloadUrl: null,
        sha256: null,
        signingCertificateSha256: null,
        distributionChannel: null,
        debugSigned: null,
        sourceCommit: null,
        notes: null,
      },
      pwa: prior?.pwa ?? { status: "not-verified", url: null, launchMode: null },
      ios: prior?.ios ?? { status: "not-published", storeUrl: null },
      desktop: prior?.desktop ?? { status: "not-published", downloadUrl: null, sha256: null },
    };
  });
  return {
    schemaVersion: 1,
    // Reviewed snapshot of SmartHub's registry — not a live API.
    sourceStatus: "reviewed-manifest-snapshot",
    authoritative: false,
    provenance: {
      sourceRepository: manifest.sourceRepository,
      sourceCommit: manifest.sourceCommit,
      generatedAt: manifest.generatedAt,
      manifestSchemaVersion: manifest.schemaVersion,
      manifestPath: "assets/central-catalogue-manifest.json",
    },
    projects,
    releases: existing.releases ?? [],
    updates: existing.updates ?? [],
    publicScope: existing.publicScope ?? {
      status: "public-only",
      message: "Only approved public project summaries are included; no account or entitlement data is requested or stored."
    },
  };
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const manifest = readJson("../assets/central-catalogue-manifest.json");
  const existing = readJson("../assets/catalogue.json");
  const catalogue = applyManifest(manifest, existing);
  writeFileSync(new URL("../assets/catalogue.json", import.meta.url), JSON.stringify(catalogue, null, 2) + "\n");
  console.log("Regenerated assets/catalogue.json from SmartHub manifest " + manifest.sourceCommit.slice(0, 7) + ": " + catalogue.projects.length + " public project(s); release records preserved.");
}
