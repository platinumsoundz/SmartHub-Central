# SmartHub Central

The public-facing home of the SmartHub ecosystem.

SmartHub Central is the presentation and discovery layer for the ecosystem. It brings projects, public information, announcements and approved downloads together in one consistent experience.

## Architecture boundary

- **SmartHub Central** owns the public website and user-facing navigation.
- **SmartHub** remains the system of record for identity, authentication, authorization, shared profiles, backend services and core infrastructure.
- **Each project** remains responsible for its own application code and project-scoped data.
- **Public releases** are published only after their builds have been verified.

Central must not make authorization decisions on its own. Hiding a link or download in the browser is a user-experience measure, not a security boundary. Restricted API operations and downloads must be authorized by SmartHub or the relevant trusted project service on every request.

## Current status

This repository is the clean starting point for the Central frontend. The initial website is a static, responsive shell with clearly marked integration points. It does not yet authenticate users, read live permissions, or publish APKs.

## Local preview

Open `index.html` in a browser, or serve this directory with any static web server.

## Planned integration

1. Connect sign-in to SmartHub's supported authentication flow.
2. Load the project catalogue and public release metadata from a trusted SmartHub endpoint.
3. Request the current user's entitlements from SmartHub.
4. Render permitted navigation and downloads from those responses.
5. Keep authorization enforcement on the server; never expose service-role keys, signing keys or private credentials in this repository.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the integration contract and boundaries.
