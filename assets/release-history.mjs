// Release history + channel metadata (app development round 2, 2026-12-12).
// Shared by the Downloads UI (assets/app.js, loaded as a module) and the
// node test suite. Pure derivation from release-manifest entries: pending
// entries stay no-download with explicit blockers, tester is never stable,
// and nothing here invents a URL, hash, date or version.
export const CHANNEL_METADATA = {
  stable: {
    label: "Stable",
    audience: "Everyone",
    description: "Owner-signed public releases with a verified SHA-256 and signing certificate.",
    warning: null,
  },
  tester: {
    label: "Tester",
    audience: "Owner-labelled testers only",
    description: "Pre-release builds for testing. Tester builds are never presented as stable.",
    warning: "Tester build — not a stable public release. Install only if the owner labelled it for you.",
  },
};

export const RELEASE_CHANNELS = Object.keys(CHANNEL_METADATA);
const CHANNEL_ORDER = { stable: 0, tester: 1 };
const HEX64 = /^[a-f0-9]{64}$/;

/** Integrity-complete published entry (URL origin safety stays in app.js). */
export function isIntegrityComplete(entry) {
  return entry?.status === "published" &&
    typeof entry.downloadUrl === "string" && entry.downloadUrl.startsWith("https://") &&
    HEX64.test(entry.sha256 || "") &&
    HEX64.test(entry.signingCertificateSha256 || "") &&
    Number.isInteger(entry.versionCode) && entry.versionCode > 0;
}

/** Why an entry cannot be downloaded yet. Empty only when downloadable. */
export function releaseBlockers(entry) {
  if (isIntegrityComplete(entry)) return [];
  const blockers = [];
  if (entry?.status !== "published") blockers.push("Not published yet — owner build/signing pending");
  if (!entry?.downloadUrl) blockers.push("No download URL asserted");
  if (!HEX64.test(entry?.sha256 || "")) blockers.push("No SHA-256 asserted");
  if (!HEX64.test(entry?.signingCertificateSha256 || "")) blockers.push("No signing certificate asserted");
  if (!Number.isInteger(entry?.versionCode) || entry.versionCode < 1) {
    blockers.push("Android version code not asserted");
  }
  return blockers;
}

function compareHistory(a, b) {
  return (CHANNEL_ORDER[a.channel] ?? 9) - (CHANNEL_ORDER[b.channel] ?? 9) ||
    (b.versionCode ?? -1) - (a.versionCode ?? -1) ||
    String(b.versionName).localeCompare(String(a.versionName), undefined, { numeric: true }) ||
    String(b.releasedAt || "").localeCompare(String(a.releasedAt || ""));
}

/**
 * Group manifest entries into per-app release history, newest first within
 * each channel. `isLatest` marks the newest entry per app+channel;
 * `supersedes` is copied from the manifest, never inferred.
 */
export function deriveReleaseHistory(entries) {
  const byApp = new Map();
  for (const entry of Array.isArray(entries) ? entries : []) {
    if (!entry || typeof entry.app !== "string") continue;
    if (!byApp.has(entry.app)) byApp.set(entry.app, []);
    byApp.get(entry.app).push(entry);
  }
  return [...byApp.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([app, appEntries]) => {
      const sorted = [...appEntries].sort(compareHistory);
      const latestByChannel = new Map();
      for (const entry of sorted) {
        if (!latestByChannel.has(entry.channel)) latestByChannel.set(entry.channel, entry);
      }
      return {
        app,
        name: sorted[0]?.name || app,
        packageId: sorted[0]?.packageId || null,
        entries: sorted.map((entry) => ({
          ...entry,
          channelLabel: CHANNEL_METADATA[entry.channel]?.label || entry.channel,
          channelWarning: CHANNEL_METADATA[entry.channel]?.warning || null,
          downloadable: isIntegrityComplete(entry),
          blockers: releaseBlockers(entry),
          isLatest: latestByChannel.get(entry.channel) === entry,
          releasedAt: entry.releasedAt ?? null,
          supersedes: entry.supersedes ?? null,
        })),
      };
    });
}

export function summariseReleaseHistory(entries) {
  const list = Array.isArray(entries) ? entries : [];
  const byChannel = Object.fromEntries(RELEASE_CHANNELS.map((channel) => [
    channel,
    {
      label: CHANNEL_METADATA[channel].label,
      total: list.filter((e) => e.channel === channel).length,
      published: list.filter((e) => e.channel === channel && isIntegrityComplete(e)).length,
      pending: list.filter((e) => e.channel === channel && !isIntegrityComplete(e)).length,
    },
  ]));
  return {
    total: list.length,
    downloadable: list.filter(isIntegrityComplete).length,
    pending: list.filter((e) => !isIntegrityComplete(e)).length,
    byChannel,
    summary: list.length === 0
      ? "No releases listed yet."
      : `${list.length} release ${list.length === 1 ? "entry" : "entries"}: ` +
        `${list.filter(isIntegrityComplete).length} downloadable, ` +
        `${list.filter((e) => !isIntegrityComplete(e)).length} pending with no download.`,
  };
}
