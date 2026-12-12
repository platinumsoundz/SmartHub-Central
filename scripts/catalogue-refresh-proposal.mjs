import { createHash } from "node:crypto";
import { validateCatalogueProvenance } from "./catalogue-provenance.mjs";

const sha256 = (value) => createHash("sha256").update(value, "utf8").digest("hex");
const parse = (value, label) => {
  try { return JSON.parse(value); }
  catch { throw new Error(`${label} must be valid JSON`); }
};

export function buildCatalogueRefreshPacket({
  manifestText, catalogueText, releaseManifestText, now = Date.now(),
}) {
  const manifest = parse(manifestText, "public catalogue manifest");
  const catalogue = parse(catalogueText, "public catalogue projection");
  const releases = parse(releaseManifestText, "release manifest");
  const blockers = [];
  let freshness = null;
  try { freshness = validateCatalogueProvenance(catalogue.provenance, { now }); }
  catch (error) { blockers.push(error instanceof Error ? error.message : "catalogue provenance is invalid"); }

  if (manifest.authoritative !== false || catalogue.authoritative !== false) blockers.push("public catalogue snapshots must remain explicitly non-authoritative");
  if (manifest.sourceRepository !== catalogue.provenance?.sourceRepository ||
      manifest.sourceCommit !== catalogue.provenance?.sourceCommit ||
      manifest.generatedAt !== catalogue.provenance?.generatedAt) {
    blockers.push("manifest and catalogue provenance do not match exactly");
  }
  const manifestIds = Array.isArray(manifest.projects) ? manifest.projects.map((p) => p?.id).sort() : [];
  const catalogueIds = Array.isArray(catalogue.projects) ? catalogue.projects.map((p) => p?.id).sort() : [];
  if (!manifestIds.length || JSON.stringify(manifestIds) !== JSON.stringify(catalogueIds)) {
    blockers.push("manifest and public projection project IDs do not match");
  }
  for (const project of catalogue.projects ?? []) {
    if (project?.intendedAudience !== "public") blockers.push(`project ${project?.id ?? "(unknown)"} is not explicitly public`);
    for (const forbidden of ["accessTier", "entitlements", "accountId", "userId", "role", "permissions"]) {
      if (project && Object.hasOwn(project, forbidden)) blockers.push(`project ${project.id ?? "(unknown)"} contains forbidden ${forbidden} metadata`);
    }
  }

  const entries = Array.isArray(releases.entries) ? releases.entries : [];
  if (!Array.isArray(releases.entries)) blockers.push("release manifest entries must be an array");
  let pendingReleaseCount = 0;
  let publishedReleaseCount = 0;
  for (const entry of entries) {
    if (entry.status === "pending") {
      pendingReleaseCount += 1;
      if (entry.downloadUrl !== null || entry.sha256 !== null || entry.signingCertificateSha256 !== null) {
        blockers.push(`pending release ${entry.app ?? "(unknown)"} must remain no-download with null integrity fields`);
      }
    } else if (entry.status === "published") {
      publishedReleaseCount += 1;
      if (typeof entry.downloadUrl !== "string" || !/^https:\/\//i.test(entry.downloadUrl) ||
          !/^[a-f0-9]{64}$/i.test(entry.sha256 ?? "") ||
          !/^[a-f0-9]{64}$/i.test(entry.signingCertificateSha256 ?? "") ||
          !Number.isInteger(entry.versionCode) || entry.versionCode <= 0) {
        blockers.push(`published release ${entry.app ?? "(unknown)"} lacks complete signed-download evidence`);
      }
    } else {
      blockers.push(`release ${entry.app ?? "(unknown)"} has unsupported status`);
    }
  }

  return {
    schema: "central-catalogue-refresh-review/v1",
    state: blockers.length ? "blocked" : "ready-for-owner-review",
    sourceRepository: catalogue.provenance?.sourceRepository ?? null,
    sourceCommit: catalogue.provenance?.sourceCommit ?? null,
    generatedAt: catalogue.provenance?.generatedAt ?? null,
    freshness,
    manifestSha256: sha256(manifestText),
    catalogueSha256: sha256(catalogueText),
    releaseManifestSha256: sha256(releaseManifestText),
    projectCount: catalogueIds.length,
    pendingReleaseCount,
    publishedReleaseCount,
    blockers: [...new Set(blockers)],
    writesPerformed: false,
    networkRequestsPerformed: false,
    approval: "Muse/owner review is required before any snapshot file is changed.",
    note: "This packet fingerprints the current local public snapshot only. It does not fetch SmartHub, invent a new source commit or timestamp, rewrite files, publish downloads or make the catalogue authoritative.",
  };
}
