# SmartHub-Central roadmap — 2026-12-12

Status: ongoing full-development target; source-only and gated where owner action is required. Central remains in the programme indefinitely until source-complete. This roadmap is mirrored by `docs/roadmap.json` and checked by `npm run check:roadmap`.

## Role and hard boundary

Central is an anonymous public presentation and verified-download site only. It may publish reviewed public project descriptions, external public links, release notes and verified download links. It does not implement authentication, registration, sessions, tokens, account data, entitlements, permissions or a competing identity authority. It does not request or send browser credentials. SmartHub remains a separate identity authority; Central does not integrate with it.

Pending release entries remain no-download. A published entry requires a real approved build, HTTPS URL, APK SHA-256, signing-certificate SHA-256, canonical package identity and positive version code. Never invent artefacts, hashes, release dates, source commits or signing evidence.

## Phases

1. Anonymous public presentation: static public catalogue, safe external links, accessible project discovery, no account surfaces.
2. Public catalogue integrity: reviewed provenance, freshness, schema validation, exact-origin link integrity, safe public metadata, no private/developer/account fields.
3. Verified downloads and releases: deterministic manifest/index, signing and file-integrity verification, release history and honest pending states.
4. Quality and resilience: security headers, CSP, keyboard and responsive accessibility, link integrity, regression contracts and reproducible public checks.
5. Owner-gated operations: confirm production hosting branch/root and publish only real owner-approved signed artefacts. No deployment or hosting changes by this programme.

## Completed source packages

- `anonymous-boundary` (done): issue #38 / PR #39, merged to main as `c1b17577b41c80332bd76015683545f179ce709a`. Removed account presentation, login handoff, credentialed fetches, account-tier catalogue fields and obsolete auth contracts. Exact-head Actions run #11 passed 56 tests.
- `signed-downloads` (done, source): strict release manifest and manifest-driven Downloads UI. Pending entries have null download/integrity fields; published requires URL, APK SHA-256, signing-certificate SHA-256 and versionCode. Owner still builds, signs and approves each APK.
- `release-index` (done, source): deterministic release index generated from the authoritative release manifest and drift-checked in `check:all`. Pending entries omit download fields. Current state: 4 pending, 0 published.
- `catalogue-release-history` (done, source): channel metadata, release history, pending blockers, filters and clear-search; unasserted dates remain null.
- `release-readiness-guidance` (done, source): ordered owner readiness steps and verify-before-install guidance only for integrity-complete published entries.
- `benchmark-headers-a11y` (done, source): strict self-only CSP and response-header source contracts, focus/target sizing and regression tests. Runtime host delivery and full WCAG audit remain separate.

## Active package

- `provenance-links-a11y` (active): issue #40, branch `work/40-central-provenance-links-a11y`. Add seven-day deterministic reviewed-snapshot freshness validation (five-minute future clock-skew allowance), exact-origin HTTPS external-link integrity and preview labelling, plus responsive/keyboard/accessibility regression contracts. Pending Muse review and local checks; exact-head public Actions must be reported honestly.

## Next Central queue

1. `catalogue-provenance-refresh`: source-only workflow for proposing a new reviewed public snapshot, source-commit evidence, diff summary and freshness review; never connect to a live identity/account API.
2. `public-link-change-control`: controlled allow-list change review, redirect policy documentation and offline fixture tests; no network probing of destinations.
3. `accessibility-audit-evidence`: keyboard walkthrough evidence template, automated contrast calculations for actual token pairs, responsive snapshots if available and a human WCAG review checklist. Source tests are not a WCAG conformance claim.
4. `release-evidence-ingestion` (owner-gated): auditable source-only import of real owner-approved release evidence; never create or publish binaries from placeholder data.
5. `production-branch` (owner-gated): owner confirms Cloudflare Pages production branch and root directory. Existing source evidence says live site may use `feature/central-v1-testing-page` with root `/v1`; do not change provider settings or deploy.

## Six-repository development programme

Central, The Sanctuary, The Guild, SmartHub, Platinum-Studio and Platinum-Assets are ongoing source-development targets indefinitely until each repository's source-completion criteria are met. Each repo keeps its own issue-linked roadmap packages, branch governance, acceptance criteria and test evidence. Central is presentation/downloads only and does not connect sibling identity or project APIs. Games remain outside this lane.

## Explicit exclusions

No authentication or registration, sessions/tokens, account or entitlement data, user-specific catalogue, identity federation, authorization decisions, payment logic, games, external apps, secrets, migrations, deployments or live activation. Central does not embed sibling applications or operate their services.

## Evidence and gates

Muse owns specification review and local verification. ChatGPT performs GitHub branch, commit and PR writes. Merge requires Muse approval and local checks; public Actions status is reported exactly and is not described as green unless the exact head has successful runs. Owner-only production hosting and release-signing actions remain gated. Keep zero open PRs except SmartHub #90, aside from a temporary PR undergoing review.