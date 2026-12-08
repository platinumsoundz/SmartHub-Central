# SmartHub Central architecture

## Purpose

SmartHub Central is the ecosystem's public presentation layer and consistent entry point. It is not a replacement for the SmartHub application or backend.

## Ownership boundaries

| Capability | Owner |
|---|---|
| Public landing pages, navigation and visual design | SmartHub Central |
| Project directory presentation | Central UI, with catalogue data from a trusted source |
| Shared accounts and authentication | SmartHub |
| Identity and shared profiles | SmartHub |
| Entitlements and cross-project access decisions | SmartHub authorization services |
| Project-specific records and permissions | The relevant project/service |
| APK build and signing | The relevant project's controlled build pipeline |
| Release metadata and public binary distribution | Approved release process |

## Required request flow

1. A visitor opens Central. Public content can render without signing in.
2. When a user chooses to sign in, Central redirects to the canonical SmartHub authentication flow.
3. SmartHub establishes the session using its supported secure mechanism.
4. Central requests the user's permitted navigation and entitlements from a trusted SmartHub endpoint.
5. The UI displays the permitted options, but every protected API and download independently checks authorization on the server.
6. Project services continue to enforce project-scoped access for their own data.

## Security requirements

- Frontend visibility is not authorization.
- Never embed Supabase service-role keys, GitHub tokens, signing keys, private API credentials or other secrets in this repository or its browser bundle.
- Do not copy SmartHub's authentication implementation into Central.
- Prefer a same-site session or a documented OAuth/OIDC flow with secure, HttpOnly cookies where supported by the existing SmartHub infrastructure.
- Validate redirect destinations and use exact allow-lists for trusted origins.
- Public release assets must be explicitly approved for public distribution.
- Do not expose private project source, internal workflow logs, draft builds or restricted release metadata through public endpoints.
- Do not change production authentication, database, RLS, storage or grants as part of frontend scaffolding.

## Integration contract to agree with SmartHub

Before wiring live services, inspect the current SmartHub implementation and document:

- canonical public application origin and authentication entry point;
- supported callback/redirect URLs and session transport;
- endpoint for public project catalogue data;
- authenticated endpoint for current-user entitlements/navigation;
- endpoint or manifest for approved public release metadata;
- CORS, CSRF, cookie and origin requirements;
- error and unauthenticated response behavior.

Do not invent endpoint paths or assume that a frontend-only role check is secure.

## Delivery stages

1. Static responsive Central shell (this repository's initial scope).
2. Confirm SmartHub's existing authentication and authorization contracts.
3. Connect the canonical sign-in and session flow without duplicating infrastructure.
4. Load project catalogue and entitlement-aware navigation.
5. Connect approved release metadata and download links.
6. Add update feeds and project-specific landing pages.
7. Add automated checks for broken links, public-data leakage and authorization regressions.


## Independent app coexistence

Central is a catalogue and launcher, not a monolithic container for every product. Each project can provide a website, installable PWA, standalone Android package, App Store listing or desktop installer independently. The catalogue displays only verified channels. Android package IDs must be unique across projects; signing continuity is required for in-place updates of each individual app. Cross-project sign-in is a separate SmartHub identity integration and must not couple project storage or permissions.
