# SmartHub-Central roadmap — 2026-12-12

Status: design/roadmap, source-only, gated. Canonical ecosystem roadmap lives in SmartHub (`docs/ECOSYSTEM_ROADMAP.md`); this file is the per-repo slice, machine-readable in `docs/roadmap.json` and pinned by `check:roadmap`.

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
- `signed-downloads` (planned): Signed-download pipeline: release manifest -> SHA-256 checksum -> catalogue; no download without checksum
- `release-channels` (planned): Tester/stable release channels + release index automation
- `catalogue-accuracy` (active): Catalogue pins canonical package IDs/versions; pending entries stay no-download until signed APKs exist

## Saved questions (end)
Hosts, Firebase structure, signing holders, Play availability of canonical IDs, Stripe live prices/webhook owner, Terms approval, membership ratification, AdMob IDs, CI runners/billing, audio hosting/LFS budget, concept-art rights, device QA owner. See owner handoff.
