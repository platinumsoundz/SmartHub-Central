# AGENTS.md — SmartHub-Central

Central is a public repository. Assume every committed byte is world-readable forever, including in Git history.

## Non-negotiable scope

- Central provides anonymous public presentation, public catalogue information and approved verified downloads only.
- Central never implements authentication, registration, login handoff, sessions, tokens, account data, entitlements, authorization decisions or a competing identity authority.
- Central never sends browser credentials. Static public fetches use `credentials: "omit"`.
- SmartHub remains a separate identity/account authority. Central does not integrate with its account endpoints.
- Each project owns its own application code, data and access controls. Central project cards and links are descriptive only.
- The public catalogue projection omits account tiers, roles, entitlements, user/account identifiers and private/developer metadata.
- Reviewed catalogue snapshots require exact source commit provenance and must be no older than seven days (five-minute future clock-skew tolerance).
- Central canonical public origin: `https://smarthub-project-launchpad.vercel.app`. Public launch links are HTTPS, exact-origin allow-listed, external-only and non-embeddable. Preview destinations must be explicitly labelled. Tests never network-probe destinations.
- Pending release entries have no download URL, APK hash or signing-certificate hash. Never invent artefacts or publish debug/temporary CI builds.
- The Sanctuary is co-owned (Ashley is lead developer/co-owner). Sanctuary-touching changes need Ashley's explicit approval. No new Sanctuary APK/binary may be added without approval.

## Working rules

- Work on issue-linked branches named `work/<issue-number>-<description>` and compliant PRs with sections: Request and ownership, Acceptance criteria, Verification, Safety and operations.
- Merge only after Muse review and local checks. Report public GitHub Actions status honestly; CI is green only when the exact head has successful required checks.
- Nothing deploys, changes provider/DNS/hosting settings, or changes production release state without explicit owner approval.
- No secrets, tokens, signing keys, personal data, private API credentials or private URLs in this public repository or browser bundle.
- Keep zero open PRs except the explicitly retained SmartHub #90, except a temporary PR undergoing review.
- Rendering stays XSS-safe (`textContent`/DOM creation, no untrusted `innerHTML`, no `eval`).
- Do not claim WCAG conformance from source assertions alone; human audit remains a separate gate.
- Never claim a catalogue entry, download, endpoint or deployment is live/verified unless actually checked.
