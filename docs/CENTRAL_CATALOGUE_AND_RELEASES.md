# Central catalogue, modules and releases

## Current implementation status

The browser frontend reads a versioned local bootstrap catalogue. This is presentation data only; it is explicitly non-authoritative and contains only the public Sanctuary entry. The Sanctuary website destination `https://sanctuary-home.vercel.app` returned HTTP 200 on 7 December 2026 and is allow-listed for external launch; embedding remains disabled. Developer-only project names and metadata are not shipped in the public static catalogue.

No production SmartHub endpoints are currently configured. The integration review confirms that the identity-link and control-plane contracts are design-only, not verified deployed APIs. Central therefore does not invent sign-in, catalogue, entitlement, release or update URLs.

## Catalogue ownership

- SmartHub is the intended source of authenticated identity, project visibility and entitlements.
- Each project remains authoritative for its own data and project-level authorization.
- Central owns presentation, navigation, module hosting and update status display.
- Static catalogue fields may provide public introductory copy only. They must not grant access.

## Required trusted responses

When SmartHub implements and documents the endpoints, Central can be configured with:

- **Catalogue endpoint:** public project metadata plus projects available to the authenticated account.
- **Entitlements endpoint:** server-derived visible project IDs and access capabilities for the current session.
- **Releases endpoint:** approved Android release records with package ID, version, version code, HTTPS download URL, SHA-256, signing-certificate fingerprint, artifact size, minimum Android version, exact source commit and release notes. Each release record must match the corresponding project's listed Android package, version, URL, hash, signing certificate and distribution audience; mismatches are rejected.
- **Updates endpoint:** approved release notes and project announcements.
- **Sign-in URL:** the canonical SmartHub authentication entry point and its supported callback/session behavior.

The endpoint URLs are intentionally null in assets/runtime-config.json until they are confirmed from implementation. The trustedOrigins array must contain exact HTTPS origins, not broad wildcards. Do not replace null endpoints with guessed routes.

## Access policy

The intended initial catalogue policy is:

- Sanctuary: public catalogue entry.
- SmartHub, Guild and Platinum Studio: developer-and-above catalogue entries after SmartHub confirms the user's access.
- Other independent projects: added only after their visibility, owner approval and project boundaries are confirmed.

The frontend defaults to anonymous access and displays only public catalogue entries. It must not accept a role or project allow-list from query parameters, local storage or browser-controlled JavaScript as proof of authorization. A trusted server response is required before developer entries are returned to the client.

## Web modules

A web project can update independently of the Central Android APK after its own website deployment. Central may launch it externally by default. In-app embedding is disabled until the project origin, redirect behavior, CSP frame-ancestors, cookies, navigation policy and native bridge requirements are reviewed.

A future embedded module must use an exact origin allow-list, a restrictive iframe sandbox and a narrow message protocol. Never grant an arbitrary website access to the Central native bridge.

## Android applications and updates

An Android release may be advertised only after its artifact is built from an approved commit and verified for:

- expected package ID and version;
- APK signature and retained signing-certificate fingerprint;
- SHA-256 and artifact size;
- release audience and approval state (public approved releases must not be debug-signed; debug-signed builds remain explicitly owner-tester only);
- exact 40-character source commit and non-empty release notes;
- artifact size and minimum Android SDK when supplied by the trusted release service;
- HTTPS distribution URL and release notes.

Central can download a compatible APK and hand it to Android's package installer. On ordinary Android devices, the user must confirm installation or update; Central cannot silently install arbitrary APKs. The same package ID and signing certificate are required for install-over-update compatibility.

The public catalogue currently advertises no APK downloads. Debug-signed builds and temporary CI artifacts are not public releases.

## Integrated modules

Features implemented directly inside Central require a Central Android app update. Keep them separate from independently deployed web modules and separately installed native APKs in the catalogue.

## Owner controls

A future owner console may prepare catalogue visibility, release audience, draft/approved/withdrawn state and release notes. Changes must be submitted to SmartHub's trusted service. A browser-only toggle must never publish a release or grant access.


## Multi-platform coexistence model

A project may publish more than one independent delivery option without being folded into SmartHub Central:

- **Web:** a verified HTTPS website opened externally by default.
- **PWA:** a separately installable web app, shown only after its own installability and origin are verified.
- **Android:** a standalone APK with its own stable package ID, version code and signing-certificate fingerprint. It can coexist with SmartHub, Guild and Studio when package IDs are distinct. Existing installations update in place only when the package ID and signing certificate match.
- **iOS:** an App Store destination, once a real listing is published and verified.
- **Desktop:** an independently signed platform build, listed only with verified download metadata and a SHA-256 hash.

The Central card presents each channel separately. A website being available does not imply an APK, PWA, iOS or desktop build exists. Missing builds are labelled pending rather than linking to debug or stale artifacts. Projects remain independently owned and can be installed side by side; SmartHub identity is shared only through the approved account integration and does not merge project data.

The current public bootstrap still exposes only Sanctuary. Its website is verified; no signed public APK, verified PWA installation, iOS listing or desktop package is currently registered. Developer projects must arrive from the authenticated SmartHub catalogue, not be copied into this public manifest.
