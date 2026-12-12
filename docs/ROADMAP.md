# SmartHub-Central roadmap — 2026-12-12

Status: roadmap build 2026-12-12, source-only, gated where owner action is required. Canonical ecosystem roadmap lives in SmartHub (`docs/ECOSYSTEM_ROADMAP.md`); this file is the per-repo slice, machine-readable in `docs/roadmap.json` and pinned by `check:roadmap`.

## Role
Public front door: anonymous presentation/discovery and approved signed downloads only. Never auth, tokens, or identity.

## Decisions (Ash, 2026-12-12)
- Stripe live payments ASAP: live is the source default where applicable, fail-closed without live keys; owner dashboard/webhook/secrets + controlled purchase required before anything is actually live.
- Registration open: open in source defaults; owner DB/Auth flips required to actually open. Terms/membership remain gated pending legal/ratification.
- Defaults elsewhere: tester APKs labelled in Central, owner signs releases, push gated until device QA, AdMob off/test, migrations source-only owner-applies, no paid storage/LFS.
- Games are another agent's lane.

## Phases
1. Go-live foundations (owner-gated): exact-head CI, branch cleanup, hosts, Firebase per canonical package ID, signing, signed APKs + checksums in Central, Stripe/registration flips, Terms/membership ratification.
2. Identity federation: SmartHub session bridge, account linking, entitlements read-model after RLS staging, Google provider.
3. Downloads & releases: Central signed-download pipeline, tester/stable channels, in-app update availability, Play listings.
4. Product depth: per-repo items below.
5. Quality: device QA matrix, two-account privacy QA, accessibility, contract coverage in CI, migration ledger closed.

## Next items
- `production-branch` (owner-gated): Cloudflare production branch = main (owner); remove legacy tester binaries/v1 card
- `signed-downloads` (done, source): release manifest catalogue implemented — `assets/release-manifest.json` (4 canonical apps, all pending/no-download), schema hardened (pending integrity fields null; published requires downloadUrl + sha256 + signingCertificateSha256 + versionCode), `scripts/validate-release-manifest.mjs` + tests wired into `check:all`, Downloads UI renders the manifest. Owner still builds/signs/publishes each APK before any entry can become published.
- `release-channels` (active): tester/stable channels exist in the manifest, the accessible Downloads channel filter, channel legend/metadata, release history and the generated release index; owner publishing remains.
- `catalogue-release-history` (done, source): manifest channel metadata + `releasedAt`/`supersedes` (pending stays null, never invented), shared `assets/release-history.mjs` derivation with pending blockers, Downloads release-history + channel legend, and catalogue clear-search/filters. Evidence: `scripts/release-history.test.mjs`; validator enforces channel metadata and history uniqueness; release index carries `channelLabel`/`releasedAt`/`supersedes`. Pending entries remain no-download until the owner builds/signs/publishes.
- `release-index` (done, source): deterministic `assets/release-index.json` generated from the authoritative manifest (`npm run generate:release-index`), drift-checked in `check:all` (`check:release-index`, 4 tests); pending entries omit download fields entirely, published requires URL + SHA-256 + signing hash + versionCode. Owner still builds/signs/publishes each APK.
- Superseded branch note (2026-12-12): `feat/daily-approved-release-index` (9a50b510, 2026-12-08) is superseded by main — its sync script pins legacy package IDs and predates the release-manifest catalogue; main carries canonical IDs, stricter manifest verification, and the generated release index above. Do not merge it; owner to delete the branch (no branch-delete tool for agent).
- `catalogue-accuracy` (done, source): catalogue and manifest pin canonical package IDs/versions and are cross-validated; pending stays no-download.

- `release-readiness-guidance` (done, source): shared `assets/release-readiness.mjs` ordered readiness checklist + next owner step per manifest entry, verify-before-install guidance naming APK + signing-certificate SHA-256 only for integrity-complete published entries (pending gets an explicit no-download explanation, tester warning kept), Downloads readiness status line + per-card guidance, and an accessible catalogue sort (name / download-ready first / category; presentation only). Benchmark notes vs OWASP MAS, Android signing and WCAG 2.2 patterns in `docs/BENCHMARK.md`. Evidence: `scripts/release-readiness.test.mjs` in `npm test`. Owner still builds/signs/publishes; 4 pending, 0 downloadable.

## Saved questions (end)
Hosts, Firebase structure, signing holders, Play availability of canonical IDs, Stripe live prices/webhook owner, Terms approval, membership ratification, AdMob IDs, CI runners/billing, audio hosting/LFS budget, concept-art rights, device QA owner. See owner handoff.

- `benchmark-headers-a11y` (done, source): root and v1 response headers share strict self-only CSP plus CORP same-origin and X-Permitted-Cross-Domain-Policies none; button/footer link targets have 44px minimum and document scroll padding is 140px. Regression tests assert the security and accessibility source contracts. Evidence: `scripts/security-headers.test.mjs`, `scripts/accessibility.test.mjs`; see `docs/BENCHMARK.md`. Runtime host header delivery and full WCAG audit remain separate verification.

- `benchmark-headers-a11y` (done, source): root and v1 response headers share strict self-only CSP plus CORP same-origin and X-Permitted-Cross-Domain-Policies none; button/footer targets have 44px minimum and document scroll padding is 140px. Regression tests assert source contracts. Runtime host delivery and full WCAG audit remain separate verification.
