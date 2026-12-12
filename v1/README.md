# SmartHub Central V1 testing page

This is a lightweight, static ecosystem link directory intended for immediate internal testing.

## Deployment

- Cloudflare Pages project: `smarthub-central-v1`
- Source repository: `platinumsoundz/SmartHub-Central` (private)
- Production branch for this temporary V1 site: `feature/central-v1-testing-page` (per repo evidence; C4 reconciles this page onto `main` — the owner must confirm the Cloudflare production branch/root directory before assuming `main` is live)
- Root directory: `/v1`
- Build command: none
- Output directory: `.`

## Contents

- Current and last-known web deployment links for SmartHub, Sanctuary, Guild, Platinum Studio and The 5 Sleeves 2D/3D.
- Project/source links for The 5 Sleeves Fighting Game, Cipher Scanner and CardsnPuzzles / Playfield. These are clearly labelled as project links rather than claimed live deployments.
- A current Sanctuary owner/tester debug APK is hosted directly in `v1/downloads/`, with its SHA-256 and debug-certificate fingerprint displayed on the page.
- Temporary GitHub Actions Android artifact links: 2 primary builds plus 9 additional branch test archives across Sanctuary and SmartHub.
- Explicit status notes for older deployments and projects without verified links/builds.

## Important limitations

- This page is public and is not access-controlled. `noindex` is a crawler hint, not security.
- Vercel preview links and GitHub artifact downloads may require an authorised account.
- The APK links open GitHub Actions ZIP artifacts. Download and extract the ZIP to obtain the APK. Private-repository artifacts require an authorised GitHub account.
- A repository-wide scan on 8 December 2026 found 78 current Android-named artifacts in Sanctuary and 33 in SmartHub; the page selects the latest useful primary build and a small set of recent branch previews rather than flooding the directory with duplicate commit builds.
- No Android APK artifacts or GitHub release assets were found for Guild, Platinum Studio, PlatinumBridge, Roblox, Platinum Assets, the 2D/3D/Fighting Game projects, Cipher Scanner or CardsnPuzzles. The 2D/3D repositories contain build metadata artifacts, not APKs.
- The Guild's current Capacitor config still declares app name `The Sanctuary` and app ID `com.guildsanctuary.app`; a Guild APK is intentionally withheld until its native identity is corrected and the correct build is verified.
- All linked Android artifacts were recorded with an expiry of 20 December 2026.
- This page is a convenience directory, not the final authenticated SmartHub Central portal.
- No source repository URLs, credentials, secrets or signing keys are exposed.
- Deployment state reflects provider metadata at the time of the check, not end-to-end app verification.

The current direct-download Sanctuary APK is a PC-built owner/tester candidate, version `1.0.5` (version code `6`), package `com.thesanctuary.app`, configured to load `https://sanctuary-home.vercel.app`. It is debug-signed, includes local unmerged worktree changes, is not a production-signed release, and is deliberately not added to `releases.json`.

Update this page only after confirming the exact deployment URL, branch/commit, APK package identity, signing status and artifact availability.


Initial Cloudflare Pages deployment trigger: 8 December 2026.


## Project link status

- Fighting Game: repository link only; README describes a playable local prototype and does not provide a hosted deployment URL.
- Cipher Scanner: repository link only; its README marks it as brainstorming/planning and not approved for implementation.
- CardsnPuzzles / Playfield: Amy-owned public repository link; no canonical live deployment URL or APK was found in the repository README / GitHub releases during this scan. The Guild borrow contract treats it as an independently hosted third-party provider, not a Guild-owned release.
