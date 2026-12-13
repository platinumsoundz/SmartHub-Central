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

## Completed package

- `provenance-links-a11y` (done): issue #40 / PR #41 merged to main as `9a736da933cfa7aa8ad71f9821cc4a0fe0ac0a4e`. Exact-head public Actions run #14 passed 71 tests plus catalogue, linkage and roadmap checks.

## Next Central queue

1. `catalogue-provenance-refresh` (active, issue #42): offline SHA-256 review packet for exact recorded source commit, generatedAt, manifest/catalogue/release digests, public project counts and release state; never connect to a live identity/account API. The packet does not write or publish a snapshot.
2. `public-link-change-control` (active, issue #44): deterministic offline proposal for exact-origin additions/removals; explicit reviewer, rationale, issue and approval record; no network probing, redirect following or runtime-config mutation.
3. `accessibility-audit-evidence` (active, issue #47): deterministic WCAG relative-luminance calculations for six opaque foreground/background token pairs, with human keyboard/screen-reader and responsive review still outstanding. See `docs/ACCESSIBILITY_CONTRAST_AUDIT_2026-12-12.md`; this is not a WCAG conformance claim.
4. `release-evidence-ingestion` (active, issue #51): source validator requires a real GitHub Release tag, exact APK asset filename, full source commit SHA, owner-approval issue/PR reference and UTC verification timestamp before publication; pending remains no-download and all evidence fields null. The validator does not fetch GitHub releases or prove external assets/approval exist.
5. `production-branch` (owner-gated): owner confirms Cloudflare Pages production branch and root directory. Existing source evidence says live site may use `feature/central-v1-testing-page` with root `/v1`; do not change provider settings or deploy.

## Six-repository development programme

Central, The Sanctuary, The Guild, SmartHub, Platinum-Studio and Platinum-Assets are ongoing source-development targets indefinitely until each repository's source-completion criteria are met. Each repo keeps its own issue-linked roadmap packages, branch governance, acceptance criteria and test evidence. Central is presentation/downloads only and does not connect sibling identity or project APIs. Games remain outside this lane.

## Explicit exclusions

No authentication or registration, sessions/tokens, account or entitlement data, user-specific catalogue, identity federation, authorization decisions, payment logic, games, external apps, secrets, migrations, deployments or live activation. Central does not embed sibling applications or operate their services.

## Evidence and gates

Muse owns specification review and local verification. ChatGPT performs GitHub branch, commit and PR writes. Merge requires Muse approval and local checks; public Actions status is reported exactly and is not described as green unless the exact head has successful runs. Owner-only production hosting and release-signing actions remain gated. Keep zero open PRs except SmartHub #90, aside from a temporary PR undergoing review.

- `catalogue-provenance-refresh` (active, source): `scripts/propose-catalogue-refresh.mjs` builds a deterministic offline review packet; `scripts/catalogue-refresh-proposal.mjs` validates exact provenance and public projection, hashes the three current snapshot files and reports pending/published release counts. Regression tests: `scripts/catalogue-refresh-proposal.test.mjs`; full gate: `npm run check:catalogue-refresh`. It never fetches SmartHub, invents a new source commit/timestamp, writes the manifest, or changes pending releases.


- `catalogue-provenance-refresh` (active, source): `scripts/propose-catalogue-refresh.mjs` builds a deterministic offline review packet; `scripts/catalogue-refresh-proposal.mjs` validates exact provenance and public projection, hashes the three current snapshot files and reports pending/published release counts. Regression tests: `scripts/catalogue-refresh-proposal.test.mjs`; full gate: `npm run check:catalogue-refresh`. It never fetches SmartHub, invents a new source commit/timestamp, writes the manifest, or changes pending releases.


- `accessibility-audit-evidence` (active, source; issue #47): `scripts/accessibility-contrast-audit.mjs` parses actual `assets/styles.css` root tokens and calculates six explicit contrast pairs; `scripts/accessibility-contrast-audit.test.mjs` covers token parsing, luminance, ratio and limitations. `npm run check:accessibility-audit` is registered in `check:all`. Human WCAG, keyboard, screen-reader and responsive device review remain outstanding.


- `accessibility-audit-evidence` (expanded, issue #47): adds `scripts/check-accessibility.mjs` and mutation tests for static interactive names, image alternatives, document language, heading progression, visible focus, responsive breakpoints/viewport and CSS token contrast across root and V1 surfaces. `docs/ACCESSIBILITY_AUDIT_EVIDENCE.md` records WCAG 2.2 review criteria and keyboard walkthrough. Human keyboard, screen-reader, rendered contrast and responsive checks remain UNVERIFIED; no conformance claim.


## Completed accessibility source extension (issue #52)

- accessibility-audit-evidence remains **active**. The additional source contract and mutation tests are registered as check:accessibility-evidence and included in check:all. It checks skip links and landmarks, keyboard-native interactive elements, positive tabindex, source-detectable Tab traps, visible focus, responsive CSS applying at 320 CSS px, target-size declarations and reduced-motion overrides. This is source evidence only; no rendered 320px test, keyboard walkthrough or assistive-technology review is claimed. Human WCAG 2.2 audit remains **UNVERIFIED**. Pending Central release entries remain pending/no-download; anonymous-only boundary unchanged. See docs/ACCESSIBILITY_AUDIT_EVIDENCE.md and docs/KEYBOARD_RESPONSIVE_ACCESSIBILITY_BENCHMARK.md.


- `release-evidence-ingestion` (active, source; issue #51): `assets/release-manifest.json` records nullable provenance fields; `scripts/validate-release-manifest.mjs`, `scripts/release-manifest.test.mjs` and `docs/design/release-manifest.schema.json` enforce the metadata contract. Pending entries remain no-download; source checks do not verify external release existence or owner approval authenticity.


## Completed source package — issue #55

- `catalogue-snapshot-diff-download-guard`: deterministic offline classification of added, removed and changed project/release entries between two supplied reviewed snapshots. The guard rejects a previously downloadable release losing its SHA-256, signing-certificate digest, version code or reviewed URL, and rejects a new downloadable entry without complete integrity fields and matching snapshot provenance. Pending entries remain no-download. The report never writes files, fetches a sibling API, publishes a release or creates a binary. Check: `npm run check:snapshot-diff`; report: `npm run report:snapshot-diff -- --before <snapshot.json> --after <snapshot.json>`.


## Completed source extension — issue #57

- `public-link-redirect-fixture-guard`: extends the existing issue #44 public-link change-control package with offline URL admission fixtures. Only HTTPS targets whose exact origin is explicitly allow-listed pass. Credentials, protocol-relative/backslash forms, malformed encodings, redirect-like query keys and URL-valued redirect parameters fail closed. No network request is made and no redirect is followed. Check: `npm run check:public-link-redirect-fixtures`. Central remains anonymous-only; no runtime configuration is mutated.


## Completed source package — issue #59

- `catalogue-snapshot-staleness-banner` (done, source-only): reviewed snapshot age is evaluated against the seven-day freshness rule; missing, malformed, future or stale timestamps produce an anonymous-safe notice; only HTTPS links whose origins exactly match the supplied trusted-origin allow-list are returned. No authentication/account fields or identity data are accepted. Commands: `npm run check:catalogue-snapshot-staleness` and `npm run test:catalogue-snapshot-staleness`. No deploy or catalogue publication.

## Explicit external acceptance gates — source complete, decisions pending

- `public-link-owner-approved-origin-change` (owner-gated): the existing exact-origin proposal and offline redirect fixtures are source-complete. Only a real independent owner decision plus destination/redirect verification can authorize a later reviewed runtime-config change. No origin is changed by this roadmap item.
- `release-evidence-owner-approved-publication` (owner-gated): the release manifest and evidence validator are source-complete. Actual publication requires a real signed APK, matching GitHub Release tag and exact asset, source commit, verified signing-certificate digest, owner approval reference, UTC verification and catalogue parity. Pending remains no-download; no evidence is inferred.
- `human-wcag-acceptance-audit` (owner-gated): automated source checks and review templates are present. Human keyboard, screen-reader, zoom/reflow and assistive-technology review must produce actual findings before any conformance claim. No human audit is represented as completed.

These three entries are deliberately separate from source-development completion. Central remains anonymous-only; no identity, account, credential, entitlement or sibling API integration is permitted.


## Completed source package — issue #64

- `accessibility-evidence-freshness` (done, source-only): `assets/accessibility-evidence-freshness.mjs` validates a strict anonymous evidence register with route, WCAG criterion, automated/manual method, explicit date, generic reviewer role and pass/fail/unverified result. It uses a caller-supplied as-of date, rejects evidence older than 180 days, and rejects missing/unknown fields, future dates, unsafe routes and named reviewer identities. A current manual record is labelled `MANUAL_EVIDENCE_RECORDED`; automated evidence cannot create that state, and `humanVerified` remains false in all cases. Checks: `npm run check:accessibility-evidence-freshness` and `npm run test:accessibility-evidence-freshness`. Existing issue #47/#52 accessibility audit evidence remains the underlying checklist and source-audit work; this package adds only a separate register-freshness contract. Central remains anonymous presentation/downloads only; no authentication, account data, APK binaries, network access, publication or deployment.


## Completed source package — issue #67

- `public-catalogue-privacy-boundary` (done, source-only; merged PR #68, #72): recursively inspect every public catalogue property, including nested project and release objects, and fail closed on private identity/account, role, permission, entitlement, session, credential or secret fields. Checker and mutation tests are registered in `check:all`. This protects the anonymous presentation projection only; it does not connect to SmartHub identity or inspect live APIs. Benchmark: `docs/PUBLIC_CATALOGUE_PRIVACY_BENCHMARK.md`.


## Completed source package — issue #69

- `catalogue-provenance-strict-contract` (done, source-only; merged PR #70): validate the anonymous snapshot's exact SmartHub source repository, 40-character commit SHA, canonical UTC generation time, manifest schema version and repository-relative manifest path. Reject authoritative/public-scope drift. Checker and mutation tests are registered in `check:all`. No network fetch, identity integration, publication or deployment. Benchmark: `docs/CATALOGUE_PROVENANCE_CONTRACT_BENCHMARK.md`.


## Completed source package — issue #57

- `exact-origin-redirect-target-guard` (done, source-only; merged PR #57): public links must use HTTPS and an exact allow-listed origin; credentials, protocol-relative/backslash paths, malformed percent-encoding and redirect-style query parameters/values fail closed. Offline only; no redirect is followed and no allow-list is changed. Checker and mutation tests: `npm run check:exact-origin-redirect`. Benchmark: `docs/EXACT_ORIGIN_REDIRECT_BENCHMARK.md`.


## Roadmap reconciliation — 2026-12-13

- `public-catalogue-privacy-boundary` — done, source-only; merged PR #68, #72. Anonymous public-catalogue privacy boundary built (source-only); live upstream/API privacy verification and human review of new public fields remain gated.
- `catalogue-provenance-strict-contract` — done, source-only; merged PR #70. Anonymous catalogue provenance contract built (source-only); source revision authenticity, owner review, publication and deployment remain gated.
- `exact-origin-redirect-target-guard` — done, source-only; merged PR #57. Exact-origin public-link redirect target guard built (source-only); owner-approved origin changes and publication remain gated.

## Remaining non-done work and gates

- `production-branch` (owner-gated): Owner confirms Cloudflare Pages production branch and root directory; no provider changes by Central development
- `public-link-owner-approved-origin-change` (owner-gated): Actual public-link allow-list change after independent owner approval and destination/redirect verification
- `release-evidence-owner-approved-publication` (owner-gated): Ingest real owner-approved signed APK release evidence and publish matching public catalogue entry
- `human-wcag-acceptance-audit` (owner-gated): Complete and sign the human WCAG 2.2 AA keyboard/screen-reader/responsive acceptance audit
