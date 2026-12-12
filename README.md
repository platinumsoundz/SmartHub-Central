# SmartHub Central

The public-facing home of the SmartHub ecosystem.

SmartHub Central is the presentation, app-discovery and launch layer for the ecosystem. It brings public projects, approved app releases, update information and account entry together in one consistent experience.

## Architecture boundary

- **SmartHub Central** owns the public website, app library, presentation and module-launch experience.
- **SmartHub** remains the system of record for identity, authentication, authorization, shared profiles, backend services and core infrastructure.
- **Each project** remains responsible for its own application code and project-scoped data.
- **Public releases** are listed only after their builds, package identity, signing certificate and file hashes have been verified.

Central must not make authorization decisions on its own. Hiding a link or download in the browser is a user-experience measure, not a security boundary. Restricted API operations and downloads must be authorized by SmartHub or the relevant trusted project service on every request.

## Current status

The static Central shell now has a manifest-driven public catalogue, release and update surfaces, a local preview server, and checks that prevent unverified links or APKs from being advertised. The public catalogue is a reviewed manifest snapshot exported from SmartHub's project registry (batch C3): SmartHub, SmartHub Central, The Sanctuary and The Guild (external preview launch, labelled preview). Developer-only projects are omitted entirely until SmartHub's authenticated catalogue and entitlement service is implemented and verified.

Catalogue update flow: edit the registry in SmartHub (`src/lib/project-registry.ts`, `publicCatalogue` opt-in), run SmartHub's `scripts/export-central-catalogue.mjs`, copy the manifest to `assets/central-catalogue-manifest.json` here by PR, then run `npm run sync:catalogue-manifest` to regenerate `assets/catalogue.json` (release records are preserved). `npm run check:all` fails on manifest/catalogue drift. The snapshot is `authoritative: false` — presentation data only, never an access grant.

The current frontend does not authenticate users itself, read live permissions, inspect installed Android apps or publish APKs. Sign-in and registration hand off to SmartHub (below); catalogue, entitlement, release and update endpoints are not configured yet.

## Origins — which is which

- **SmartHub Central (this public site):** `https://smarthub-central-v1.pages.dev` (Cloudflare Pages). Per repo evidence the live site is served from the draft branch `feature/central-v1-testing-page` (Cloudflare root directory `/v1`), not `main`. The C4 reconciliation brings that branch's `v1/` testing page and docs onto `main`; until the owner confirms the Cloudflare production branch/root directory, changes on `main` are not automatically live.
- **SmartHub (authenticated app):** `https://smarthub-central.vercel.app` (Vercel), with `/login` and `/register`. Despite the name, this origin is SmartHub itself, **not** Central. Do not wire Central links to it except for the sign-in/register handoff, and do not treat it as Central in allowlists.
- **The Sanctuary:** `https://sanctuary-home.vercel.app`, external launch only.

Central never receives passwords, sessions or access tokens. Basic SmartHub accounts get Sanctuary + The Guild (Guild via labelled external preview launch until a canonical Guild origin is verified); restricted catalogue entries still require a trusted SmartHub entitlements response.

Licence: proprietary — all rights reserved (owner decision, 2026-12-12); see [LICENSE](LICENSE). The Sanctuary owner-tester/debug APK was withdrawn from the catalogue on 2026-12-12 (Ash-authorized): Sanctuary Android (`com.thesanctuary.app`, source v1.0.8/code 9) and The Guild Android (`com.theguild.app`, source v1.1.1/code 3, web preview only) stay pending until signed builds are verified and published by the owner. See docs/ECOSYSTEM_IDENTITY_AND_CATALOGUE.md for the canonical SmartHub/Central split and catalogue accuracy rules.

## Local preview

From this directory run:

- npm run dev — serves Central at http://127.0.0.1:4173
- npm test — runs the catalogue contract tests
- npm run check:catalogue — validates public catalogue and release metadata
- npm run check:identity-catalogue — canonical package IDs, public/basic/developer-only catalogue accuracy
- npm run check:all — catalogue + manifest + identity-catalogue + linkage + releases checks + tests

Environment variable names (release-sync tooling only; never commit values) are listed in `.env.example`.

Node.js is the only local runtime dependency; no package installation is required.

## Planned integration

1. ~~Confirm SmartHub's implemented authentication flow~~ — sign-in/register link handoff configured 12 December 2026; session/entitlement contracts still to confirm.
2. Configure the documented SmartHub catalogue endpoint (exact trusted origins for auth handoff are configured).
3. Load developer project entries only from a server-derived response for the current session.
4. Connect approved release metadata and the Android installed-app/update bridge.
5. Enable in-app web modules only after origin, CSP, cookie, navigation and native-bridge reviews.

See docs/ARCHITECTURE.md and docs/CENTRAL_CATALOGUE_AND_RELEASES.md for the integration boundaries and release rules.
