# SmartHub Central

The public-facing home of the SmartHub ecosystem.

SmartHub Central is the presentation, app-discovery and launch layer for the ecosystem. It brings public projects, approved app releases, update information and account entry together in one consistent experience.

## Architecture boundary

- **SmartHub Central** owns the public website, app library, presentation and module-launch experience.
- **SmartHub** remains the system of record for identity, authentication, authorization, shared profiles, backend services and core infrastructure.
- **Each project** remains responsible for its own application code and project-scoped data.
- **Public releases** are listed only after their builds, package identity, signing certificate and file hashes have been verified.

Central must not make authorization decisions on its own. Hiding a link or download in the browser is a user-experience measure, not a security boundary. Restricted API operations and downloads must be authorized by SmartHub or the relevant trusted project service on every request.

## Current status

The static Central shell now has a manifest-driven public catalogue, release and update surfaces, a local preview server, and checks that prevent unverified links or APKs from being advertised. The bootstrap catalogue exposes only the public Sanctuary entry. Developer-only projects remain hidden until SmartHub's authenticated catalogue and entitlement service is implemented and verified.

The current frontend does not yet authenticate users, read live permissions, inspect installed Android apps or publish APKs. No production SmartHub endpoints are configured.

## Local preview

From this directory run:

- npm run dev — serves Central at http://127.0.0.1:4173
- npm test — runs the catalogue contract tests
- npm run check:catalogue — validates public catalogue and release metadata

Node.js is the only local runtime dependency; no package installation is required.

## Planned integration

1. Confirm SmartHub's implemented authentication, session and entitlement contracts.
2. Configure exact trusted origins and the documented SmartHub catalogue endpoint.
3. Load developer project entries only from a server-derived response for the current session.
4. Connect approved release metadata and the Android installed-app/update bridge.
5. Enable in-app web modules only after origin, CSP, cookie, navigation and native-bridge reviews.

See docs/ARCHITECTURE.md and docs/CENTRAL_CATALOGUE_AND_RELEASES.md for the integration boundaries and release rules.
