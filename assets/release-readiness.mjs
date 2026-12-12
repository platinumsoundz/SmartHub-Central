// Release readiness + verify-before-install guidance (round 3, 2026-12-12).
// Shared by the Downloads UI (assets/app.js) and the node test suite. Pure
// derivation from release-manifest entries on top of release-history.mjs:
// each entry gets an ordered readiness checklist and the single next owner
// step, and install-verification guidance is produced only for
// integrity-complete published entries. Pending entries stay no-download —
// nothing here invents a URL, hash, date, version or signing identity, and
// a tester entry is never described as stable.
import { CHANNEL_METADATA, isIntegrityComplete } from "./release-history.mjs";

const HEX64 = /^[a-f0-9]{64}$/;

/**
 * Ordered readiness checklist for one manifest entry. Steps mirror the
 * owner publishing flow; `done` reflects only what the manifest asserts.
 */
export function deriveReleaseReadiness(entry) {
  const downloadable = isIntegrityComplete(entry);
  const steps = [
    {
      id: "version-code",
      label: "Android version code asserted",
      done: Number.isInteger(entry?.versionCode) && entry.versionCode > 0,
      ownerStep: "Assert the Android version code from the signed build.",
    },
    {
      id: "signed-build",
      label: "Owner-signed build published",
      done: entry?.status === "published",
      ownerStep: "Build and sign the APK, then publish it as a Central release.",
    },
    {
      id: "download-url",
      label: "Download URL asserted",
      done: typeof entry?.downloadUrl === "string" && entry.downloadUrl.startsWith("https://"),
      ownerStep: "Record the published download URL in the release manifest.",
    },
    {
      id: "sha256",
      label: "APK SHA-256 asserted",
      done: HEX64.test(entry?.sha256 || ""),
      ownerStep: "Record the APK SHA-256 so visitors can verify the download.",
    },
    {
      id: "signing-certificate",
      label: "Signing certificate SHA-256 asserted",
      done: HEX64.test(entry?.signingCertificateSha256 || ""),
      ownerStep: "Record the signing certificate SHA-256 for the release key.",
    },
    {
      id: "released-at",
      label: "Release date asserted",
      done: typeof entry?.releasedAt === "string" && entry.releasedAt.length > 0,
      ownerStep: "Record the release date when the entry is published.",
    },
  ];
  const doneCount = steps.filter((step) => step.done).length;
  const next = steps.find((step) => !step.done) || null;
  return {
    app: entry?.app || null,
    name: entry?.name || entry?.app || "Unknown app",
    channel: entry?.channel || null,
    channelLabel: CHANNEL_METADATA[entry?.channel]?.label || entry?.channel || "Unknown channel",
    channelWarning: CHANNEL_METADATA[entry?.channel]?.warning || null,
    downloadable,
    steps,
    doneCount,
    totalSteps: steps.length,
    readinessPercent: Math.round((doneCount / steps.length) * 100),
    nextOwnerStep: downloadable
      ? null
      : (next ? next.ownerStep : "Complete the manifest entry; it is not downloadable yet."),
    summary: downloadable
      ? `${entry.name || entry.app} v${entry.versionName} is published with verified integrity.`
      : `${entry?.name || entry?.app || "This app"} is pending (${doneCount}/${steps.length} readiness steps asserted) — no download yet.`,
  };
}

/**
 * Verify-before-install guidance. Only integrity-complete entries get
 * instructions, and they always name the exact hashes from the manifest so
 * a visitor can check the file they received. Pending entries return an
 * explicit no-download explanation instead of install steps.
 */
export function deriveInstallGuidance(entry) {
  if (!isIntegrityComplete(entry)) {
    return {
      downloadable: false,
      heading: "No download yet",
      steps: [
        "This entry is pending: there is no approved download to install.",
        "Debug builds and temporary CI artifacts are not public downloads.",
        "Check back once the owner publishes a signed build with its SHA-256.",
      ],
    };
  }
  const warning = CHANNEL_METADATA[entry.channel]?.warning;
  return {
    downloadable: true,
    heading: `Verify before installing ${entry.name || entry.app} v${entry.versionName}`,
    steps: [
      ...(warning ? [warning] : []),
      `Confirm the package is ${entry.packageId} (version code ${entry.versionCode}).`,
      `Check the downloaded APK SHA-256 matches ${entry.sha256}.`,
      `Check the signing certificate SHA-256 matches ${entry.signingCertificateSha256}.`,
      "If either hash differs, do not install the file; report it to the owner.",
      "Install through Android's normal installer so update signing is enforced.",
    ],
  };
}

/** Readiness for every entry plus an honest aggregate for the Downloads UI. */
export function summariseReleaseReadiness(entries) {
  const list = (Array.isArray(entries) ? entries : []).map(deriveReleaseReadiness);
  const downloadable = list.filter((item) => item.downloadable).length;
  const closest = [...list]
    .filter((item) => !item.downloadable)
    .sort((a, b) => b.doneCount - a.doneCount || a.name.localeCompare(b.name))[0] || null;
  return {
    entries: list,
    total: list.length,
    downloadable,
    pending: list.length - downloadable,
    closestToReady: closest
      ? { app: closest.app, name: closest.name, nextOwnerStep: closest.nextOwnerStep }
      : null,
    summary: list.length === 0
      ? "No releases listed yet; nothing is downloadable."
      : `${downloadable} of ${list.length} release ${list.length === 1 ? "entry is" : "entries are"} ` +
        `downloadable; ${list.length - downloadable} pending with no download.` +
        (closest ? ` Closest to ready: ${closest.name} — next owner step: ${closest.nextOwnerStep}` : ""),
  };
}

/**
 * Catalogue sort orders for the project grid. Download-ready first is a
 * presentation aid only: it never makes a pending project downloadable.
 */
export const CATALOGUE_SORTS = ["name", "download-ready", "category"];

export function sortCatalogueProjects(projects, sort, isDownloadReady) {
  const list = [...(Array.isArray(projects) ? projects : [])];
  const byName = (a, b) => String(a?.name || "").localeCompare(String(b?.name || ""));
  if (sort === "download-ready" && typeof isDownloadReady === "function") {
    return list.sort((a, b) =>
      Number(isDownloadReady(b)) - Number(isDownloadReady(a)) || byName(a, b));
  }
  if (sort === "category") {
    return list.sort((a, b) =>
      String(a?.category || "").localeCompare(String(b?.category || "")) || byName(a, b));
  }
  return list.sort(byName);
}
