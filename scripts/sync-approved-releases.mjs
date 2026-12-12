import { createHash } from 'node:crypto';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const REPOSITORY = process.env.GITHUB_REPOSITORY || 'platinumsoundz/SmartHub-Central';
const PROJECTS = new Map([
  ['sanctuary', { name: 'The Sanctuary', packageId: 'com.guildsanctuary.app' }],
  ['smarthub', { name: 'SmartHub', packageId: 'org.eu.smartecohub.app' }],
  ['guild', { name: 'The Guild', packageId: 'com.platinumsoundz.guild' }],
  ['platinum-studio', { name: 'Platinum Studio', packageId: 'com.platinumsoundz.platinumstudio' }],
]);
const apiHeaders = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};
const buildTools = process.env.ANDROID_BUILD_TOOLS || join(process.env.ANDROID_HOME || '', 'build-tools', '35.0.0');
const apksigner = join(buildTools, process.platform === 'win32' ? 'apksigner.bat' : 'apksigner');
const aapt = join(buildTools, process.platform === 'win32' ? 'aapt.exe' : 'aapt');

async function githubJson(url) {
  const response = await fetch(url, { headers: apiHeaders });
  if (!response.ok) throw new Error(`GitHub API ${response.status}: ${url}`);
  return response.json();
}

async function download(url, destination) {
  const response = await fetch(url, { headers: apiHeaders, redirect: 'follow' });
  if (!response.ok) throw new Error(`Asset download ${response.status}: ${url}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(destination, bytes);
  return bytes;
}

function normalizeDigest(value) {
  return String(value || '').replace(/[^a-f0-9]/gi, '').toLowerCase();
}

function inspectApk(path) {
  const badging = execFileSync(aapt, ['dump', 'badging', path], { encoding: 'utf8' });
  const packageLine = badging.split(/\r?\n/).find((line) => line.startsWith('package:'));
  const packageId = packageLine?.match(/name='([^']+)'/)?.[1];
  const versionCode = Number(packageLine?.match(/versionCode='([^']+)'/)?.[1]);
  if (!packageId || !Number.isInteger(versionCode) || versionCode < 1) {
    throw new Error('APK package identity or version code could not be read.');
  }
  const signature = execFileSync(apksigner, ['verify', '--print-certs', path], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const certificate = signature.match(/Signer #1 certificate SHA-256 digest:\s*([a-f0-9:]+)/i)?.[1];
  if (!certificate) throw new Error('APK signing certificate fingerprint could not be verified.');
  return { packageId, versionCode, signingCertificateSha256: normalizeDigest(certificate) };
}

// Canonical release-record schema (see docs/CENTRAL_CATALOGUE_AND_RELEASES.md):
// notes (not releaseNotes), channel on the release / distributionChannel on the
// project Android listing, debugSigned, sourceCommit (exact 40-hex, required),
// artifactSizeBytes (not sizeBytes), minAndroidSdk (not minimumAndroidVersion).
export function manifestNotes(manifest, release) {
  return String(manifest.notes || manifest.releaseNotes || release?.body || '').trim().slice(0, 4000);
}

export function manifestMinAndroidSdk(manifest) {
  const value = manifest.minAndroidSdk ?? manifest.minimumAndroidVersion ?? null;
  return value === null ? undefined : value;
}

export function isVerifiableManifest(manifest) {
  return Boolean(
    manifest &&
    manifest.status === 'approved' &&
    manifest.audience === 'public' &&
    manifest.platform === 'android' &&
    PROJECTS.has(manifest.projectId) &&
    manifest.packageId === PROJECTS.get(manifest.projectId).packageId &&
    typeof manifest.apkAssetName === 'string' &&
    typeof manifest.version === 'string' && manifest.version.length > 0 &&
    Number.isInteger(manifest.versionCode) && manifest.versionCode >= 1 &&
    typeof manifest.packageId === 'string' && manifest.packageId.includes('.') &&
    /^[a-f0-9]{64}$/i.test(manifest.sha256 || '') &&
    /^[a-f0-9]{64}$/i.test(manifest.signingCertificateSha256 || '') &&
    /^[a-f0-9]{40}$/i.test(manifest.sourceCommit || '') &&
    manifest.debugSigned === false &&
    manifestNotes(manifest).length > 0 &&
    (manifestMinAndroidSdk(manifest) === undefined ||
      (Number.isInteger(manifestMinAndroidSdk(manifest)) && manifestMinAndroidSdk(manifest) >= 23))
  );
}

export function buildReleaseRecord(manifest, release, apkAsset, actualSha256, inspected) {
  const minAndroidSdk = manifestMinAndroidSdk(manifest);
  return {
    id: `${manifest.projectId}-android-${manifest.versionCode}`,
    projectId: manifest.projectId,
    projectName: PROJECTS.get(manifest.projectId).name,
    platform: 'android',
    status: 'approved',
    channel: 'public',
    audience: 'public',
    debugSigned: false,
    version: manifest.version,
    versionCode: manifest.versionCode,
    packageId: manifest.packageId,
    ...(minAndroidSdk === undefined ? {} : { minAndroidSdk }),
    downloadUrl: apkAsset.browser_download_url,
    sha256: actualSha256,
    signingCertificateSha256: inspected.signingCertificateSha256,
    artifactSizeBytes: apkAsset.size,
    notes: manifestNotes(manifest, release),
    publishedAt: release.published_at,
    sourceCommit: manifest.sourceCommit.toLowerCase(),
  };
}

export function applyVerifiedReleases(catalogue, verifiedReleases, seenProjects) {
  const previous = Array.isArray(catalogue.releases) ? catalogue.releases : [];
  const nextByProject = new Map(previous.filter((item) => item.status === 'approved').map((item) => [item.projectId, item]));
  for (const projectId of seenProjects) nextByProject.delete(projectId);
  for (const release of verifiedReleases) nextByProject.set(release.projectId, release);
  catalogue.releases = [...nextByProject.values()].sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));

  for (const project of catalogue.projects || []) {
    const release = catalogue.releases.find((item) => item.projectId === project.id && item.platform === 'android');
    if (release) {
      project.android = {
        packageId: release.packageId,
        releaseStatus: 'available',
        version: release.version,
        versionCode: release.versionCode,
        downloadUrl: release.downloadUrl,
        sha256: release.sha256,
        signingCertificateSha256: release.signingCertificateSha256,
        distributionChannel: release.channel,
        debugSigned: release.debugSigned,
        sourceCommit: release.sourceCommit,
        notes: release.notes,
        ...(release.artifactSizeBytes === undefined ? {} : { artifactSizeBytes: release.artifactSizeBytes }),
        ...(release.minAndroidSdk === undefined ? {} : { minAndroidSdk: release.minAndroidSdk }),
      };
    }
  }

  catalogue.checkedAt = new Date().toISOString();
  catalogue.updates = catalogue.releases.slice(0, 20).map((release) => ({
    projectName: release.projectName,
    title: `Android release v${release.version}`,
    summary: release.notes || 'A verified public Android release is now available.',
    publishedAt: release.publishedAt,
  }));
  return catalogue;
}

async function verifyRelease(release, manifest, workdir) {
  if (release.draft || release.prerelease || !isVerifiableManifest(manifest)) return null;

  const apkAsset = release.assets?.find((asset) => asset.name === manifest.apkAssetName && asset.name.toLowerCase().endsWith('.apk'));
  if (!apkAsset) return null;
  const apkPath = join(workdir, `${manifest.projectId}.apk`);
  const bytes = await download(apkAsset.browser_download_url, apkPath);
  const actualSha256 = createHash('sha256').update(bytes).digest('hex');
  if (actualSha256 !== manifest.sha256.toLowerCase()) throw new Error('APK SHA-256 does not match its release manifest.');

  const inspected = inspectApk(apkPath);
  if (inspected.packageId !== manifest.packageId || inspected.versionCode !== manifest.versionCode ||
      inspected.signingCertificateSha256 !== normalizeDigest(manifest.signingCertificateSha256)) {
    throw new Error('APK package, version or signing certificate does not match its release manifest.');
  }

  return buildReleaseRecord(manifest, release, apkAsset, actualSha256, inspected);
}

async function main() {
  const cataloguePath = process.argv[2];
  if (!cataloguePath) throw new Error('Usage: node sync-approved-releases.mjs <catalogue.json>');
  const catalogue = JSON.parse(await readFile(cataloguePath, 'utf8'));
  const workdir = await mkdtemp(join(tmpdir(), 'central-releases-'));

  try {
    const releases = await githubJson(`https://api.github.com/repos/${REPOSITORY}/releases?per_page=100`);
    const seenProjects = new Set();
    const verifiedReleases = [];

    for (const release of releases.sort((a, b) => String(b.published_at || '').localeCompare(String(a.published_at || '')))) {
      if (release.draft || release.prerelease) continue;
      const manifestAsset = release.assets?.find((asset) => asset.name === 'central-release.json');
      if (!manifestAsset) continue;

      try {
        const manifestPath = join(workdir, `manifest-${release.id}.json`);
        await download(manifestAsset.browser_download_url, manifestPath);
        const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
        if (!PROJECTS.has(manifest.projectId) || seenProjects.has(manifest.projectId)) continue;
        seenProjects.add(manifest.projectId);
        const verified = await verifyRelease(release, manifest, workdir);
        if (verified) verifiedReleases.push(verified);
        else console.log(`SKIP ${manifest.projectId}: latest public release is not approved and fully verifiable.`);
      } catch (error) {
        console.error(`SKIP release ${release.tag_name}: ${error.message}`);
      }
    }

    applyVerifiedReleases(catalogue, verifiedReleases, seenProjects);

    if (process.argv.includes('--dry-run')) {
      console.log(`Verified ${verifiedReleases.length} public Android release(s). Dry run; catalogue unchanged.`);
      return;
    }
    await writeFile(cataloguePath, JSON.stringify(catalogue, null, 2) + '\n');
    console.log(`Updated catalogue with ${verifiedReleases.length} newly verified public Android release(s).`);
  } finally {
    await rm(workdir, { recursive: true, force: true });
  }
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
