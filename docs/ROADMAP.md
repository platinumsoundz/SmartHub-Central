# SmartHub-Central roadmap — 2026-12-12

Status: ongoing full-development target; source-only and gated where owner action is required. Central remains in the development programme indefinitely until its source is complete. This repository roadmap is mirrored by `docs/roadmap.json` and checked by `npm run check:roadmap`.

## Role and hard boundary

SmartHub-Central is an anonymous public presentation and verified-download site only. It may publish approved public project descriptions, external public links, release notes, and verified download links. It does not implement authentication, registration, sessions, tokens, account data, entitlements, permissions, or a competing identity authority. It does not request or send browser credentials. SmartHub remains the separate identity authority; Central does not integrate with it.

Pending release entries remain no-download. A published entry requires a real approved build, HTTPS URL, APK SHA-256, signing-certificate SHA-256, canonical package identity and positive version code. Never invent artefacts, hashes, release dates, source commits or signing evidence.

## Phases

1. Anonymous public presentation: static public catalogue, safe external links, accessible project discovery, no account surfaces.
2. Public catalogue integrity: provenance, schema validation, safe public metadata, no private/developer/account fields.
3. Verified downloads and releases: deterministic manifest/index, signing and file-integrity verification, release history and honest pending states.
4. Quality and resilience: security headers, CSP, link integrity, accessibility, regression contracts and reproducible public checks.
5. Owner-gated operations: confirm production hosting branch/root and publish only real owner-approved signed artefacts. No deployment or hosting changes by this programme.

## Current and next items

- `anonymous-boundary` (active): remove sign-in/account UI, credentialed fetches, remote entitlement hooks and account-tier metadata; add regression tests and align docs. Branch: `work/38-central-anonymous-public-boundary`, issue #38. Merge only after Muse review and local checks; public Actions result must be reported exactly.
- `production-branch` (owner-gated): owner confirms Cloudflare Pages production branch and root directory. Existing repository evidence says the live site may use `feature/central-v1-testing-page` with root `/v1`; do not change provider settings or deploy.
- `signed-downloads` (done, source): `assets/release-manifest.json`, validator and manifest-driven Downloads UI. Pending entries have null download/integrity fields; published requires URL, APK SHA-256, signing-certificate SHA-256 and versionCode. Owner still builds, signs and approves each APK.
- `release-index` (done, source): deterministic `assets/release-index.json` generated from the authoritative release manifest and drift-checked in `check:all`. Pending entries omit download fields. Current state: 4 pending, 0 published.
- `catalogue-release-history` (done, source): channel metadata, release history, pending blockers, filters and clear-search; unasserted dates remain null.
- `release-readiness-guidance` (done, source): ordered owner readiness steps and verify-before-install guidance only for integrity-complete published entries.
- `benchmark-headers-a11y` (done, source): strict self-only CSP and response-header source contracts, focus/target sizing and regression tests. Runtime host delivery and full WCAG audit remain separate.
- `catalogue-provenance-freshness` (planned): add a deterministic freshness/age contract for the reviewed SmartHub public-catalogue snapshot without connecting Central to a live identity or account API.
- `public-link-integrity` (planned): verify every public external launch destination against exact HTTPS origins and ensure preview destinations remain labelled external previews.
- `release-evidence-ingestion` (planned, owner-gated): design an auditable, source-only import of real owner-approved release evidence; never create or publish binaries from placeholder data.
- `accessibility-runtime-audit` (planned): expand automated keyboard, focus visibility, contrast and narrow-viewport checks; source assertions are not a WCAG conformance claim.

## Explicit exclusions

No authentication or registration, no sessions/tokens, no account or entitlement data, no user-specific catalogue, no identity federation, no authorization decisions, no payment/Stripe logic, no games, no external apps, no secrets, no migrations, no deployment or live activation. Central does not embed sibling applications or operate their services.

## Evidence and gates

Muse owns specification review and local verification. ChatGPT performs GitHub branch, commit and PR writes. Merge requires Muse approval and local checks; public GitHub Actions status is reported honestly and is not described as green unless the exact head has successful runs. Owner-only production hosting and release-signing actions remain gated.