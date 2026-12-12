# SmartHub Central architecture

## Purpose

SmartHub Central is an anonymous public presentation and verified-download site. It publishes reviewed public project summaries, external public destinations, release information and approved downloads. It is not an application backend, identity provider, account portal or authorization service.

## Ownership boundaries

| Capability | Owner |
|---|---|
| Anonymous public landing page, catalogue presentation and navigation | SmartHub Central |
| Identity, registration, sign-in, sessions and entitlements | SmartHub (separate; no Central integration) |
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

## Static public catalogue

The committed manifest is a reviewed public projection, not a live API and not an access grant. The projection omits account tiers, roles, entitlements and user data. The generated catalogue is non-authoritative and contains only approved public presentation fields. Do not add private/developer entries or account-specific visibility rules.

## Delivery stages

1. Anonymous responsive presentation and public catalogue.
2. Public metadata provenance, schema and link-integrity checks.
3. Verified release manifest, deterministic release index and honest pending states.
4. Accessible public discovery and security regression coverage.
5. Owner-gated production-host confirmation and real signed release publication.

## Explicit non-goals

Central does not authenticate visitors, manage accounts, federate identity, check entitlements, process payments, embed sibling apps, operate project APIs or make access decisions. It does not host unverified builds.