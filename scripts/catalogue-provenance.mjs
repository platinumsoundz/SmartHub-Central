export const CATALOGUE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const CATALOGUE_CLOCK_SKEW_MS = 5 * 60 * 1000;

export function validateCatalogueProvenance(provenance, {
  now = Date.now(),
  maxAgeMs = CATALOGUE_MAX_AGE_MS,
  clockSkewMs = CATALOGUE_CLOCK_SKEW_MS,
} = {}) {
  if (!provenance || typeof provenance !== "object") {
    throw new Error("reviewed catalogue provenance is required");
  }
  if (provenance.sourceRepository !== "platinumsoundz/SmartHub") {
    throw new Error("catalogue provenance must identify platinumsoundz/SmartHub");
  }
  if (!/^[a-f0-9]{40}$/i.test(provenance.sourceCommit ?? "")) {
    throw new Error("catalogue provenance must identify an exact source commit");
  }
  if (provenance.manifestSchemaVersion !== 1 ||
      provenance.manifestPath !== "assets/central-catalogue-manifest.json") {
    throw new Error("catalogue provenance manifest identity is invalid");
  }
  const generatedAt = Date.parse(provenance.generatedAt ?? "");
  if (!Number.isFinite(generatedAt)) {
    throw new Error("catalogue provenance generatedAt must be a valid timestamp");
  }
  const ageMs = now - generatedAt;
  if (ageMs < -clockSkewMs) {
    throw new Error("catalogue provenance timestamp is in the future");
  }
  if (ageMs > maxAgeMs) {
    throw new Error("catalogue provenance is stale; refresh the reviewed public snapshot");
  }
  return { ageMs: Math.max(0, ageMs), maxAgeMs, fresh: true };
}
