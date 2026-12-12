# Public Android release publication

SmartHub Central indexes only explicitly approved public APK releases stored in the **public SmartHub-Central GitHub Releases repository**. Sanctuary's public Android package is `com.thesanctuary.app` and The Guild's is `com.theguild.app`; no closed tester groups, Firebase App Distribution, or debug-signed tester APKs are used. This keeps private project repositories and source code private while giving users one stable download page.

## Required release assets

Every Android release intended for the public Central download page must include:

1. The signed APK.
2. A file named `central-release.json` with the exact metadata below.

The release must be published (not a draft or prerelease). The APK must be signed with the project's retained release key. Debug APKs, temporary workflow artifacts and private-preview APKs must never be uploaded here.

## Manifest format

```json
{
  "status": "approved",
  "audience": "public",
  "platform": "android",
  "projectId": "sanctuary",
  "apkAssetName": "The-Sanctuary.apk",
  "packageId": "com.thesanctuary.app",
  "version": "1.0.0",
  "versionCode": 100,
  "minimumAndroidVersion": 26,
  "sha256": "64-character-lowercase-hex-SHA256-of-the-APK",
  "signingCertificateSha256": "64-character-lowercase-hex-SHA256-certificate-fingerprint",
  "sourceCommit": "full-source-commit-sha",
  "releaseNotes": "Short user-facing summary of this release."
}
```

Allowed project IDs and package IDs are pinned in `scripts/sync-approved-releases.mjs`. A mismatch is rejected.

## Verification

The daily workflow independently:

- reads published releases from this public Central repository only;
- requires the latest published release for a project to be explicitly marked `approved` and `public`;
- downloads the named APK and recalculates its SHA-256;
- reads the actual APK package ID and version code using Android SDK `aapt`;
- verifies the APK signature using `apksigner` and compares its certificate fingerprint;
- updates the static catalogue only when the checks match.

A failed or unapproved latest release is not advertised. Older approved builds for that project are withdrawn from the current catalogue rather than silently presented as current. Projects without a verified public release remain marked pending.

## Daily refresh

`.github/workflows/refresh-approved-releases.yml` runs daily at 05:15 UTC and can also be started manually. It updates the Pages production branch only when the verified catalogue changes.

## Current state

No APK is considered publicly approved merely because a debug APK exists on a development PC or a private CI run. A release must first be intentionally published to this public release repository with its manifest and signed APK. The daily workflow does not build, sign, or publish project binaries on behalf of their owners.
