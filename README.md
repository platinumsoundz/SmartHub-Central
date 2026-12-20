# SmartHub Central

SmartHub Central is the public-facing home of the SmartHub ecosystem: an anonymous project catalogue, public presentation layer and verified-download directory.

## Architecture boundary

- **Central** owns anonymous public presentation, reviewed public catalogue metadata and approved signed-download information.
- **SmartHub** remains a separate system of record for identity and account services. Central does not integrate with, implement or mirror those services.
- **Each project** remains responsible for its own application code, project data and access controls.
- **Public releases** are listed only after real builds, package identity, signing certificate and file hashes have been verified.

Central never authenticates visitors, offers sign-in or registration, creates sessions, receives tokens, reads account data, requests entitlements or makes authorization decisions. Browser fetches omit credentials. A public catalogue entry is descriptive only; each destination project independently enforces its own access controls.

## Current status

The static Central shell has a manifest-driven public catalogue, project discovery, release and update surfaces, release history, readiness guidance, a deterministic release index and source checks that prevent unverified APKs from being advertised. The distribution manifest lists every ecosystem APK (Guild tester download; SmartHub/Central/Studio/Fighting/2D/3D/Three.js/Playfield coming soon; Sanctuary/Cipher/Unity gated; Multiverse in development) with no download link unless a signed, checksum-verified build is actually published — see `docs/PUBLIC_ANDROID_RELEASE_PUBLICATION.md`. The public catalogue contains reviewed public project summaries only; it is not authoritative and contains no account-tier or entitlement data. The Vercel production project deploys from the `main` branch at the repository root. Each snapshot records its exact SmartHub source commit and generated time; snapshots older than seven days fail validation. Project launch links are exact-origin HTTPS, external-only and never embedded; previews remain explicitly labelled.

Catalogue update flow: edit the public projection in the reviewed SmartHub source registry, export the public-only manifest, review it by PR here, then run `npm run sync:catalogue-manifest` to regenerate `assets/catalogue.json`. The projection intentionally omits account tiers and user/entitlement data. `npm run check:all` checks manifest/catalogue consistency.

## Origins

- **SmartHub Central:** `https://smarthub-central.vercel.app` — canonical public catalogue (platinum, 2026-12-15).
- **SmartHub:** `https://smarthub-home.vercel.app` — identity/account centre; Central does not integrate its account services.
- **The Sanctuary:** `https://sanctuary-home.vercel.app`.
- **The Guild:** `https://guild-world.vercel.app` — canonical, verified; no preview label.
- **Playfield:** `https://playfield-home.vercel.app`.
- **Platinum Studio:** `https://platinum-studio-editor.vercel.app`.
- **The 5 Sleeves 2D:** `https://the-5-sleeves-2d.vercel.app`.
- **The 5 Sleeves Three.js:** `https://the-5-sleeves-gameweb.vercel.app` (live web 3D build, equal with Unity; supersedes the legacy 3D prototype).
- **The 5 Sleeves 3D:** `https://sleeves-world.vercel.app` (legacy prototype).
- **The 5 Sleeves Fighting Game:** `https://sleeves-fighter.vercel.app`.
- **Cipher Scanner:** `https://cipher-scanner-game.vercel.app` — developer prep, not a finished playable game.
- Cards & Puzzles is developer-only and excluded from this catalogue.
