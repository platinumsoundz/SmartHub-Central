# Ecosystem identity and catalogue — canonical split

Recorded 2026-12-12 (Ash-authorized non-game programme). This document pins
who owns what so Central never presents unreleased or gated products as live.

## Canonical split

- **SmartHub** is the identity authority and system of record: registration,
  sign-in, recovery, shared profile, entitlements, and the project registry.
  Basic SmartHub accounts get **The Sanctuary + The Guild**. Cards & Puzzles
  is developer-only. SmartHub's public catalogue manifest is exported to
  Central as a reviewed, non-authoritative snapshot (`authoritative: false`).
- **SmartHub Central** (this repo) is the public presentation, discovery, and
  launch layer only: anonymous catalogue, labelled external launches, and
  approved signed downloads. Central never authenticates users, never makes
  authorization decisions, and never receives passwords, sessions, or tokens.
  Sign-in/registration hand off to SmartHub by plain link. Hiding a link here
  is UX, not security; trusted services enforce access on every request.
- **Each project** owns its application code, data, and authorization.

Origins: Central `https://smarthub-central.vercel.app`; SmartHub app
`https://smarthub-home.vercel.app` (`/login`, `/register`); Sanctuary
`https://sanctuary-home.vercel.app` (external launch). Per repo evidence the
live Central site is served from the draft branch
`feature/central-v1-testing-page` (`v1/`), not `main`; merging to `main` does
not deploy until the owner confirms the Cloudflare production branch/root.

## Catalogue accuracy (2026-12-12)

| Project | Central listing | Android | Notes |
| --- | --- | --- | --- |
| SmartHub | Public, sign-in/account centre | Not published; package ID not asserted | Identity authority; owner to verify Play ID before any shell release |
| SmartHub Central | Public front door | Not published | This site |
| The Sanctuary | Basic tier, verified external web launch | `com.thesanctuary.app`, **pending** (source v1.0.8/code 9) | Owner-tester/debug APK withdrawn 2026-12-12; public-only, no tester groups |
| The Guild | Basic tier, labelled external **preview** web launch | `com.theguild.app`, **pending** in catalogue + release allowlist, no download asserted (source v1.1.1/code 3) | Own non-spiritual identity; The 5 Sleeves Game is a Coming Soon library listing inside Guild only, not playable and not a Central catalogue entry |
| Platinum Studio | Omitted (developer-only) | `com.platinumstudio.app` in release allowlist only | Appears only via SmartHub's authenticated catalogue once verified |
| Platinum Assets | Omitted | — | Shared asset library, not an app |
| Cards & Puzzles | Omitted (developer-only) | — | Developer-only per SmartHub registry |

Rules enforced by `npm run check:identity-catalogue` (wired into
`check:all`): canonical package IDs above, no stale
`com.guildsanctuary.app` / `com.platinumsoundz.guild`, basic tier is exactly
Sanctuary + Guild, developer-only projects omitted, no tester/debug-signed
APK advertised, Guild stays labelled preview, unconfigured endpoints stay
`null`.

## Release boundary

Central advertises an APK only after the owner publishes a signed build as a
public SmartHub-Central GitHub Release with `central-release.json`, and the
sync verifier confirms package ID, version, SHA-256, and signing certificate
(see `docs/PUBLIC_ANDROID_RELEASE_PUBLICATION.md`). Signing, Play Console
package-ID availability, host/Cloudflare configuration, and removing the
legacy tester binaries (`downloads/`, `v1/downloads/`, and the hard-coded
`v1/` tester card) are owner actions; no APK was published or deleted by the
2026-12-12 source pass.

## Triage record (2026-12-12)

- PR #20 (Guild package ID `com.theguild.app`): correct, source-only;
  ported into the grouped replacement because its base predated main.
- PR #18 (Sanctuary `com.thesanctuary.app`, withdraw tester catalogue
  record, pending public): correct and source-safe, no APK published;
  ported adapted to the manifest-driven catalogue (C3 checks/tests updated,
  synthetic tester fixture retained for validator coverage) because its base
  predated the C3 manifest work.

## Addendum (2026-12-16)

The table and rules above are the 2026-12-12 record. Since then: The Guild's canonical origin is `https://guild-world.vercel.app` (verified, no preview label), and the owner approved one narrow exception — the debug-signed The Guild tester APK (1.1.5/code 7 as of 2026-12-20) (`com.theguild.app`) listed in `assets/distribution-manifest.json` with recorded approval, tester/debug-signed label, SHA-256, size and 2026-12-23 expiry, never presented as a stable/production/release-signed/Play build. The catalogue and release-manifest approved-release surfaces still advertise no tester/debug-signed APK; Sanctuary binaries still need Ashley's approval.
