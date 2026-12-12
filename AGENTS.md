# AGENTS.md — SmartHub-Central

SmartHub-Central is a **public** repository. Assume every committed byte is world-readable forever, including in Git history.

## Boundary (non-negotiable)

- Central provides anonymous public presentation, public catalogue information and approved verified downloads only.
- Central never implements authentication, registration, login handoff, sessions, tokens, account data, entitlements, authorization decisions or a competing identity authority.
- Central never sends browser credentials. Static public fetches use `credentials: "omit"`.
- SmartHub remains a separate identity/account authority. Central does not integrate with its account endpoints.
- Each project owns its own application code, data and access controls. Central project cards and links are descriptive only.
- The public catalogue projection must omit account tiers, roles, entitlements, user/account identifiers and private/developer metadata.
- Pending release entries have no download URL, APK hash or signing-certificate hash. Never invent artefacts or publish debug/temporary CI builds.
- The Sanctuary is co-owned (Ashley is lead developer/co-owner). Sanctuary-touching changes need Ashley's explicit approval. No new Sanctuary APK/binary may be added without approval.

## Public origins and links

- Central: `https://smarthub-central-v1.pages.dev`
- Sanctuary: `https://sanctuary-home.vercel.app` (external launch only)
- Guild: `https://guild-world.vercel.app` (labelled external preview only)

Trusted origins must be exact HTTPS origins, never wildcards or guessed URLs. Do not add SmartHub login/register routes or account endpoints to runtime config.

## Working rules

- Work on issue-linked branches named `work/<issue-number>-<description>` and compliant PRs with sections: Request and ownership, Acceptance criteria, Verification, Safety and operations.
- Merge only after Muse review and local checks. Report public GitHub Actions status honestly; CI is green only when the exact head has successful runs.
- Nothing deploys, changes provider/DNS/hosting settings, or changes production release state without explicit owner approval.
- No secrets, tokens, signing keys, personal data, private API credentials or private URLs in this public repository or browser bundle.
- Keep zero open PRs except the explicitly retained SmartHub #90.
- Rendering stays XSS-safe (`textContent`/DOM creation, no untrusted `innerHTML`, no `eval`).
- No dependencies or build step unless the owner approves a change.
- Never claim a catalogue entry, download, endpoint or deployment is live/verified unless actually checked.
