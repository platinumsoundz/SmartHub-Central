# SmartHub Central architecture

## Purpose and identity boundary

Central is an anonymous public presentation and verified-download site. It publishes reviewed public project summaries, external public destinations, release information and approved downloads. It is not an application backend, identity provider, account portal or authorization service.

Central never authenticates visitors, offers sign-in or registration, creates sessions, receives tokens, reads account data, requests entitlements or makes authorization decisions. SmartHub remains a separate identity authority and Central does not integrate with it.

## Ownership boundaries

| Capability | Owner |
|---|---|
| Anonymous public landing page, catalogue presentation and navigation | SmartHub Central |
| Identity, registration, sign-in, sessions and entitlements | SmartHub, separate and not integrated with Central |
| Project-specific records, permissions and operations | The relevant project/service |
| Build and signing of each application | The relevant project's controlled release process |
| Approval and publication of public release metadata | Owner-approved release process |
| File and signing-integrity checks in the public catalogue | Central source validators |

## Anonymous request model

1. A visitor opens Central without signing in.
2. Central reads only same-origin static public catalogue and release files.
3. Browser requests explicitly omit credentials; no session, cookie, token, user identifier or entitlement response is requested.
4. Public project links open externally and are presentation only. The destination project is responsible for its own access controls.
5. A download link appears only for a published release with complete verified integrity metadata.
6. Pending entries remain visible as pending and have no download URL or integrity values.

## Catalogue provenance and freshness

The public catalogue is a reviewed static projection, not a live API and not an authority. It records the exact SmartHub source repository, 40-character source commit, manifest schema/path and generated timestamp. The source validator rejects missing/invalid provenance, snapshots older than seven days and timestamps more than five minutes in the future. A stale snapshot must be refreshed through a reviewed source change; Central must not fetch identity or account APIs to refresh it.

## Public link integrity

Every project launch URL must use HTTPS and an exact origin in `assets/runtime-config.json`. Links are external-only and embedding remains disabled. Preview entries must carry a preview flag and an explicit preview/test/beta label. Destination validation is offline and deterministic; do not probe remote links during tests or runtime. Do not follow or silently trust arbitrary redirects.

## Accessibility quality contracts

Automated source tests cover landmarks, heading order, skip navigation, keyboard menu operation, visible focus, minimum target sizes, reduced motion, named controls, concise live-region announcements, contrast token pairs and narrow viewport reflow. These are regression guards, not a complete WCAG conformance claim. A separate human audit remains planned.

## Security requirements

- No authentication, registration, login handoff, session bridge, token handling, account data, entitlement lookups or identity federation in Central.
- No browser credentialed fetches; static data requests use `credentials: "omit"`.
- No user-specific or restricted project data in the public catalogue.
- Frontend visibility is not authorization; project services enforce their own access controls.
- Never embed service-role keys, GitHub tokens, signing keys, private API credentials or other secrets.
- Public downloads require exact package identity, version, HTTPS URL, APK SHA-256 and signing-certificate SHA-256; published state is owner-approved.
- Pending metadata must not contain a download URL, file hash or signing hash.
- Use exact HTTPS origin allow-lists for external public project destinations; preview launches stay labelled and external.
- Keep rendering XSS-safe with `textContent`/DOM creation; no untrusted `innerHTML` or `eval`.
- Source tests are regression guards, not proof of production host configuration, artifact signing or complete WCAG conformance.

## Explicit non-goals

Central does not authenticate visitors, manage accounts, federate identity, check entitlements, process payments, embed sibling apps, operate project APIs or make access decisions. It does not host unverified builds.

## Reviewed catalogue refresh proposal

The offline review packet in `scripts/propose-catalogue-refresh.mjs` fingerprints the exact current manifest, public catalogue projection and release manifest with SHA-256. It reports the recorded SmartHub source repository/commit/generatedAt, seven-day freshness status, project count and pending/published release counts. It verifies that manifest and projection provenance match and that all pending releases remain no-download. It does not fetch SmartHub or any remote destination, invent provenance, rewrite source files or publish a release. A `ready-for-owner-review` result is not approval: Muse/Owner review is required before any snapshot refresh is committed.


## Public-link allow-list change control

`scripts/public-link-change-control.mjs` builds a deterministic offline proposal for exact-origin additions/removals. It rejects non-HTTPS values, credentials, paths, queries, fragments, duplicate changes, nonexistent removals and removal of Central's canonical origin. A proposal requires an independent review record with reviewer, rationale, Central issue URL, timestamp and explicit approval. The tool does not contact destinations, follow redirects, write `assets/runtime-config.json` or establish that a destination is safe. `ready-for-owner-approval` is a proposal state only; actual allow-list changes require a separate reviewed source change. Redirect destinations remain unverified and are never silently trusted.
