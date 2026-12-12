# Central public catalogue and verified releases

## Current implementation

The browser frontend reads a reviewed static public catalogue snapshot (`assets/central-catalogue-manifest.json`) and a separate release manifest (`assets/release-manifest.json`). The generated catalogue is presentation data only (`authoritative: false`). It is not a live API, account directory or authorization source.

Central is anonymous-only. The runtime has no auth URLs or remote account endpoints; browser fetches omit credentials. No sign-in, registration, account panel, entitlement lookup, user-specific catalogue, session or token handling is present. The catalogue projection omits account tiers and entitlement fields.

## Public catalogue rules

- Include only approved public project descriptions and public external launch destinations.
- Do not include user-specific records, account IDs, roles, account tiers, entitlements, private/developer project metadata or permission decisions.
- A public catalogue entry is descriptive only. It does not grant access to the destination project.
- Project links launch externally. Preview destinations remain explicitly labelled preview and are never embedded by default.
- The manifest is a reviewed snapshot with source commit and generated timestamp; it must not claim live authority.

## Verified download rules

An Android release may be advertised as downloadable only after an actual owner-approved build has been produced and verified for:
- canonical package ID and version;
- positive version code;
- APK SHA-256;
- signing-certificate SHA-256;
- exact source commit and non-empty release notes;
- HTTPS distribution URL and approved public channel.

Pending entries must have null download URL, APK SHA-256 and signing-certificate SHA-256. A pending entry may retain known source version metadata, but no release date, source commit or artifact facts may be invented. Debug builds and temporary CI artifacts are not public downloads.

Distribution model: Central-hosted GitHub Releases, subject to owner approval. The exact allowed path is `github.com/platinumsoundz/SmartHub-Central/releases/download/`; do not allow-list all of GitHub. No cross-repository credentials or secrets are used.

## Release history and readiness

Release history is derived from manifest records. Unknown dates remain unasserted. Supersession links are shown only when supplied by verified manifest data. Readiness guidance describes the next owner action and must not imply that a build exists.

## Owner-gated operations

- Confirm the Cloudflare Pages production branch and root directory. Existing source documentation says the live site may still use `feature/central-v1-testing-page` with root `/v1`; do not change hosting settings or deploy.
- Build, sign, approve and publish real application artifacts. Central development must never invent or synthesize APKs, checksums, signing fingerprints, release dates or source commits.
- No production hosting changes, migrations, secrets, live activation or cross-project credential configuration are part of Central's development scope.