import { createHash } from 'node:crypto';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const REPOSITORY = process.env.GITHUB_REPOSITORY || 'platinumsoundz/SmartHub-Central';
const PROJECTS = new Map([
  ['sanctuary', { name: 'The Sanctuary', repository: 'platinumsoundz/The-Sanctuary', packageId: 'com.guildsanctuary.app' }],
  ['smarthub', { name: 'SmartHub', repository: 'platinumsoundz/SmartHub', packageId: 'org.eu.smartecohub.app' }],
  ['guild', { name: 'The Guild', repository: 'platinumsoundz/The-Guild', packageId: 'com.platinumsoundz.guild' }],
  ['platinum-studio', { name: 'Platinum Studio', repository: 'platinumsoundz/Platinum-Studio', packageId: 'com.platinumsoundz.platinumstudio' }],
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

async function verifyRelease(release, manifest, workdir) {
  if (
    release.draft || release.prerelease ||
    manifest.status !== 'approved' ||
    manifest.audience !== 'public' ||
    manifest.platform !== 'android' ||
    !PROJECTS.has(manifest.projectId) ||
    manifest.packageId !== PROJECTS.get(manifest.projectId).packageId ||
    typeof manifest.apkAssetName !== 'string' ||
    typeof manifest.version !== 'string' ||
    !Number.isInteger(manifest.versionCode) ||
    manifest.versionCode < 1 ||
    typeof manifest.packageId !== 'string' ||
    !manifest.packageId.includes('.') ||
    !/^[a-f0-9]{64}$/i.test(manifest.sha256 || '') ||
    !/^[a-f0-9]{64}$/i.test(manifest.signingCertificateSha256 || '')
  ) return null;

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

  return {
    id: `${manifest.projectId}-android-${manifest.versionCode}`,
    projectId: manifest.projectId,
    projectName: PROJECTS.get(manifest.projectId).name,
    platform: 'android',
    status: 'approved',
    channel: 'public',
    audience: 'public',
    version: manifest.version,
    versionCode: manifest.versionCode,
    packageId: manifest.packageId,
    minimumAndroidVersion: manifest.minimumAndroidVersion || null,
    downloadUrl: apkAsset.browser_download_url,
    sha256: actualSha256,
    signingCertificateSha256: inspected.signingCertificateSha256,
    sizeBytes: apkAsset.size,
    releaseNotes: String(manifest.releaseNotes || release.body || '').slice(0, 4000),
    publishedAt: release.published_at,
    sourceCommit: manifest.sourceCommit || null,
  };
}

async function main() {
  const cataloguePath = process.argv[2];
  if (!cataloguePath) throw new Error('Usage: node sync-approved-releases.mjs <catalogue.json>');
  const catalogue = JSON.parse(await readFile(cataloguePath, 'utf8'));
  const workdir = await mkdtemp(join(tmpdir(), 'central-releases-'));

  try {
    const verifiedReleases = [];
    const sourceChecks = [];

    // Each project is checked at its own repository. Central only publishes
    // release assets that are already public, explicitly approved, and verified.
    // A 404 from GitHub is treated as unavailable (including private repos),
    // never as permission to expose a build or infer that no release exists.
    for (const [projectId, project] of PROJECTS) {
      let foundVerifiedRelease = false;
      try {
        const releases = await githubJson(
          `https://api.github.com/repos/${project.repository}/releases?per_page=100`,
        );

        for (const release of releases.sort((a, b) =>
          String(b.published_at || '').localeCompare(String(a.published_at || '')),
        )) {
          if (release.draft || release.prerelease) continue;
          const manifestAsset = release.assets?.find((asset) => asset.name === 'central-release.json');
          if (!manifestAsset) continue;

          try {
            const manifestPath = join(workdir, `manifest-${projectId}-${release.id}.json`);
            await download(manifestAsset.browser_download_url, manifestPath);
            const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
            if (manifest.projectId !== projectId) continue;

            const verified = await verifyRelease(release, manifest, workdir);
            if (!verified) {
              console.log(`SKIP ${projectId} ${release.tag_name}: release is not approved and fully verifiable.`);
              continue;
            }

            verifiedReleases.push(verified);
            foundVerifiedRelease = true;
            break;
          } catch (error) {
            console.error(`SKIP ${projectId} release ${release.tag_name}: ${error.message}`);
          }
        }

        sourceChecks.push({
          projectId,
          status: foundVerifiedRelease ? 'verified-public-release' : 'no-verified-public-release',
        });
      } catch (error) {
        console.log(`UNAVAILABLE ${projectId}: source repository cannot be read by this workflow.`);
        sourceChecks.push({ projectId, status: 'source-unavailable' });
      }
    }

    // Preserve previously verified public releases when a project repository
    // is temporarily inaccessible. Never replace them with an unverified build.
    const previous = Array.isArray(catalogue.releases) ? catalogue.releases : [];
    const nextByProject = new Map(previous
      .filter((item) => item.status === 'approved' && item.audience === 'public')
      .map((item) => [item.projectId, item]));
    for (const release of verifiedReleases) nextByProject.set(release.projectId, release);
    catalogue.releases = [...nextByProject.values()].sort((a, b) =>
      String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')),
    );
    catalogue.sourceChecks = sourceChecks;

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
          minimumAndroidVersion: release.minimumAndroidVersion,
        };
      }
    }

    catalogue.checkedAt = new Date().toISOString();
    catalogue.updates = catalogue.releases.slice(0, 20).map((release) => ({
      projectName: release.projectName,
      title: `Android release v${release.version}`,
      summary: release.releaseNotes || 'A verified public Android release is now available.',
      publishedAt: release.publishedAt,
    }));

    if (process.argv.includes('--dry-run')) {
      console.log(`Verified ${verifiedReleases.length} new public Android release(s) across ${PROJECTS.size} project repositories. Dry run; catalogue unchanged.`);
      return;
    }
    await writeFile(cataloguePath, JSON.stringify(catalogue, null, 2) + '\\n');
    console.log(`Updated catalogue with ${verifiedReleases.length} newly verified public Android release(s).`);
  } finally {
    await rm(workdir, { recursive: true, force: true });
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
