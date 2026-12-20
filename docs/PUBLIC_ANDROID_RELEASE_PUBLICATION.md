# Public Android release publication

SmartHub Central indexes only explicitly approved public APK releases stored in the **public SmartHub-Central GitHub Releases repository**. Sanctuary's public Android package is `com.thesanctuary.app` and The Guild's is `com.theguild.app`; no closed tester groups or Firebase App Distribution are used. One narrow exception (owner decision 2026-12-16): an explicitly owner-approved debug-signed tester APK may be listed in `assets/distribution-manifest.json` with recorded approval, a tester/debug-signed label, expiry, SHA-256 and size, never presented as a stable, production, release-signed or Play build; `scripts/check-distribution.mjs` enforces this. That exception is not an approved public release under this document. This keeps private project repositories and source code private while giving users one stable download page.

## Required release assets

Every Android release intended for the public Central download page must include:

1. The signed APK.
2. A file named `central-release.json` with the exact metadata below.

The release must be published (not a draft or prerelease). The APK must be signed with the project's retained release key. Debug APKs, temporary workflow artifacts and private-preview APKs must never be uploaded as approved public releases; the only debug-signed listing allowed anywhere on Central is the owner-approved, labelled, expiring tester item in the distribution manifest described above.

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

No APK is considered publicly approved merely because a debug APK exists on a development PC or a private CI run. The Guild 1.1.5 (versionCode 7) debug-signed tester APK listed in the distribution manifest (owner-approved 2026-12-16, expiring 2026-12-23) is a tester exception only, not a publicly approved release. A release must first be intentionally published to this public release repository with its manifest and signed APK. The daily workflow does not build, sign, or publish project binaries on behalf of their owners.

## APK inventory (2026-12-20)

`assets/distribution-manifest.json` lists every ecosystem APK with an honest
`availability`/`statusLabel`; only `published` entries render a download.
`scripts/check-distribution.mjs` fails if any required APK listing is missing,
a pending/gated/in-development item carries a download, or an internal proof
APK is listed as a public product.

| APK | Package ID | Status |
| --- | --- | --- |
| The Guild | `com.theguild.app` | Tester download 1.1.5/code 7, debug-signed, expires 2026-12-23 |
| SmartHub | `com.smarthub.app` | Coming soon (debug build local only, device retest owed) |
| SmartHub Central | none committed | Coming soon — no Android shell/APK built yet; web catalogue meanwhile |
| The Sanctuary | `com.thesanctuary.app` | Gated — Ashley approval owed; tester APKs preserved, not downloadable |
| Platinum Studio | `com.platinumstudio.app` | Coming soon (debug build local only) |
| The 5 Sleeves Multiverse | `com.platinumsoundz.fivesleevesmultiverse` (proposed, unconfirmed) | In development — no APK built |
| The 5 Sleeves Fighting Game | `com.platinumsoundz.fivesleevesfighting` | Coming soon (debug build local only) |
| The 5 Sleeves 2D | `com.platinumsoundz.fivesleeves2d` | Coming soon (debug build local only) |
| The 5 Sleeves 3D (legacy) | `com.platinumsoundz.fivesleeves3d` | Coming soon (debug build local only) |
| The 5 Sleeves Three.js | `com.platinumsoundz.fivesleevesthreejs` | Coming soon (debug build local only) |
| Cipher Scanner | none committed | Gated — Ashley checklist 0/23, no APK built |
| Playfield | `com.platinumsoundz.playfield` (debug-only local ID) | Coming soon (debug build local only) |
| The 5 Sleeves Unity | `com.the5sleeves.game` | Gated — Ashley approval owed, no public APK |

Capacitor/Unity proof APKs built on the desktop (2026-12-19) are internal
pipeline proofs, not public products, and are deliberately not listed.
Also deliberately not listed as APKs, because they are not Android apps:
The 5 Sleeves Roblox (Roblox platform build), Dark Signal (separate
non-canon web project, no Capacitor config/package ID), the anime (media,
not an app) and platinumbridge (Minecraft server plugin). Cards & Puzzles
is excluded entirely (developer-only; Playfield replaces it) and
`scripts/check-distribution.mjs` fails if it appears. No listing states a
CPU architecture: none has been verified in this repo against 32-bit-only
(armeabi-v7a) devices such as the TCL T433D, so installability there is
unverified for every entry above, including the Guild tester APK.
The Guild tester expiry/review date is not extended by this listing: owner
approval runs until `expiresAt` (2026-12-23), so a rebuild/re-approval is
owed before then or the download correctly stops rendering.
