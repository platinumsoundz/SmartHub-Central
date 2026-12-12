# SmartHub Central

SmartHub Central is the public-facing home of the SmartHub ecosystem: an anonymous project catalogue, public presentation layer and verified-download directory.

## Architecture boundary

- **Central** owns anonymous public presentation, reviewed public catalogue metadata and approved signed-download information.
- **SmartHub** remains a separate system of record for identity and account services. Central does not integrate with, implement or mirror those services.
- **Each project** remains responsible for its own application code, project data and access controls.
- **Public releases** are listed only after real builds, package identity, signing certificate and file hashes have been verified.

Central never authenticates visitors, offers sign-in or registration, creates sessions, receives tokens, reads account data, requests entitlements or makes authorization decisions. Browser fetches omit credentials. A public catalogue entry is descriptive only; each destination project independently enforces its own access controls.

## Current status

The static Central shell has a manifest-driven public catalogue, project discovery, release and update surfaces, release history, readiness guidance, a deterministic release index and source checks that prevent unverified APKs from being advertised. The public catalogue contains reviewed public project summaries only; it is not authoritative and contains no account-tier or entitlement data. Each snapshot records its exact SmartHub source commit and generated time; snapshots older than seven days fail validation. Project launch links are exact-origin HTTPS, external-only and never embedded; previews remain explicitly labelled.

Catalogue update flow: edit the public projection in the reviewed SmartHub source registry, export the public-only manifest, review it by PR here, then run `npm run sync:catalogue-manifest` to regenerate `assets/catalogue.json`. The projection intentionally omits account tiers and user/entitlement data. `npm run check:all` checks manifest/catalogue consistency.

## Origins

- **SmartHub Central:** `https://smarthub-central-v1.pages.dev` (Cloudflare Pages). Existing source evidence says the live site may still use `feature/central-v1-testing-page` with root directory `/v1`, not `main`. The owner must confirm the production branch/root directory; merging to `main` does not itself prove deployment.
- **SmartHub:** `https://smarthub-central.vercel.app` is a separate SmartHub application, not Central. Central does not link to its authentication routes or integrate its account services.
- **The Sanctuary:** `https://sanctuary-home.vercel.app`, external launch only.
- **The Guild:** `https://guild-world.vercel.app`, labelled external preview only until a canonical production origin is verified.

## Verified downloads

Pending releases remain no-download. A public download requires an actual approved build, canonical package identity, positive version code, HTTPS URL, APK SHA-256 and signing-certificate SHA-256. Central must never invent artefacts or publish debug builds and temporary CI outputs as public downloads.

The Sanctuary Android package (`com.thesanctuary.app`) and Guild Android package (`com.theguild.app`) remain pending until real signed public builds are verified and owner-approved.

## Development and checks

- `npm run dev` — local preview server
- `npm test` — contract and regression tests
- `npm run check:catalogue` — public catalogue validation
- `npm run check:identity-catalogue` — canonical IDs and anonymous public scope
- `npm run check:provenance` — freshness, source-commit and snapshot provenance contracts
- `npm run check:public-links` — exact-origin HTTPS and preview-label contracts
- `npm run check:all` — complete source checks

Node.js is the only local runtime dependency; no package installation is required.

## Scope and gates

Central is an ongoing full-development target until source-complete. Central, Sanctuary, Guild, SmartHub, Platinum-Studio and Platinum-Assets remain active source-development targets until their own roadmaps reach source-complete. Source-only changes are permitted through reviewed branches and compliant PRs. No games, external apps, secrets, migrations, deployments, hosting changes or live activation. Muse owns specification review and local checks; GitHub Actions status is reported exactly and never described as green without exact-head success.

See `docs/ROADMAP.md`, `docs/ARCHITECTURE.md` and `docs/CENTRAL_CATALOGUE_AND_RELEASES.md`.