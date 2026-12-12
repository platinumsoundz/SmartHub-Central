# AGENTS.md — SmartHub-Central

SmartHub-Central is the **public** front door and app library for the SmartHub
ecosystem. This repository is public: assume everything committed here is
world-readable forever, including in git history.

## Boundary (do not blur)

- **Central** owns anonymous public presentation, the public catalogue, and
  approved release downloads. Central never implements authentication, never
  makes authorization decisions, and never receives passwords, sessions, or
  access/refresh tokens.
- **SmartHub** (`platinumsoundz/SmartHub`, private) is the system of record
  for identity, registration, sign-in, entitlements, and the project registry.
  Sign-in/registration hand off to SmartHub by plain link; restricted
  catalogue entries require a trusted, server-derived SmartHub response.
- **Each project** owns its own application code, data, and authorization.
  Hiding a link in Central is UX, not security.
- The Sanctuary is co-owned (Ashley is lead developer/co-owner).
  Sanctuary-touching changes need Ashley's explicit approval. The public
  owner-tester/debug APK was withdrawn from the catalogue on 2026-12-12
  (Ash-authorized); Sanctuary Android stays pending/public-only
  (`com.thesanctuary.app`) until a signed build is verified. Debug APKs must
  not be uploaded here, and no new APK/binary may be added without approval.

## Origins — naming collision

- Central (this site): `https://smarthub-central-v1.pages.dev`
- SmartHub app: `https://smarthub-central.vercel.app` (`/login`, `/register`)
  — despite the name this is SmartHub, **not** Central.
- Sanctuary: `https://sanctuary-home.vercel.app` (external launch only)

Trusted origins in `assets/runtime-config.json` must be exact HTTPS origins,
never wildcards or guessed URLs. Unconfigured endpoints stay `null`.

## Working rules

- Work on feature branches and open pull requests. Nothing merges, deploys, or
  changes provider/DNS/hosting settings without the owner's explicit approval
  for that action. Note: per repo evidence the live site is served from the
  draft branch `feature/central-v1-testing-page` (root directory `/v1`),
  not `main`. C4 reconciles that branch onto `main`; deploying from
  `main` still needs the owner to confirm the Cloudflare production
  branch/root directory, so merging to `main` may not change the live
  site by itself.
- No secrets, tokens, signing keys, personal data, or private URLs in this
  repo or its browser bundle — ever. If one is ever committed, treat it as
  compromised and tell the owner immediately; history rewriting alone is not
  remediation.
- Placeholder/demo content must be labelled as such in the UI. Never claim a
  catalogue entry, download, endpoint, or deployment is live/verified unless
  actually checked; record the evidence and date.
- Zero dependencies and no build step unless the owner approves a change.
  Rendering stays XSS-safe (`textContent`/`createElement`, no `innerHTML`
  with untrusted data, no `eval`).
- Public catalogue metadata is single-sourced from SmartHub's registry via
  the reviewed manifest `assets/central-catalogue-manifest.json` (batch
  C3). Do not hand-edit project entries in `assets/catalogue.json`; update
  the SmartHub registry, re-export, PR the manifest here, and run
  `npm run sync:catalogue-manifest`. Developer-only projects are omitted
  from the public manifest entirely. The snapshot is presentation data
  only (`authoritative: false`) and never grants access.
- Basic SmartHub accounts get Sanctuary + The Guild (owner decision,
  2026-12-12); Guild launches externally via its preview origin until a
  canonical Guild production origin is verified — do not embed it or add
  preview origins to allowlists as if canonical.
- Licence: proprietary, all rights reserved (owner decision, 2026-12-12);
  see `LICENSE`. Do not change the licence without owner approval.
- Before opening a PR, run `npm run check:all` and report exact results.
  Never claim checks, builds, or deployments passed unless actually run.
