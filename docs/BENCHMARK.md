# Benchmark notes — SmartHub-Central (2026-12-12)

Patterns only, licence-safe: no third-party code or copy is reproduced here;
each note paraphrases the practice and cites the official source checked.

## Download integrity (OWASP MAS / Android signing)

- Practice: a downloadable build should let the visitor verify both the
  exact file (APK SHA-256) and the signing identity (signing-certificate
  SHA-256) — two different hashes answering two different questions — and
  the signing identity is the app's cryptographic identity.
  Sources: OWASP MASWE-0056 (app attestation / signing identity),
  https://mas.owasp.org/MASWE-0056/ ; OWASP MASTG-TEST-0038 (app properly
  signed, `apksigner verify --print-certs`),
  https://mas.owasp.org/MASTG/tests/android/MASVS-RESILIENCE/MASTG-TEST-0038/ ;
  Google Android Developer Console Help, obtaining the SHA-256 certificate
  fingerprint, https://support.google.com/android-developer-console/answer/16641489
- Central state: manifest already requires URL + APK SHA-256 + signing
  certificate + versionCode before a download renders (pending =
  no-download). Round 3 adds `assets/release-readiness.mjs`:
  verify-before-install guidance naming both hashes, produced only for
  integrity-complete entries, plus an ordered readiness checklist with the
  next owner step per pending entry.
- Remaining gaps (owner): no signed builds published yet, so no entry is
  downloadable; signing-scheme version (v2/v3) and key-rotation posture
  cannot be asserted until real builds exist — record them in the manifest
  at publish time rather than claiming them now.

## Accessibility (WCAG 2.2 AA patterns)

- Practice: status changes are announced without moving focus (SC 4.1.3
  Status Messages, role=status live regions), keyboard focus stays visible
  (SC 2.4.7) and not obscured (SC 2.4.11), targets are at least 24×24 CSS
  px (SC 2.5.8), and controls expose name/role/state (SC 4.1.2).
  Sources: W3C Understanding SC 4.1.3,
  https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html ;
  W3C WCAG 2.2 techniques changelog (focus-visible C45, scroll-padding C43,
  role=status ARIA22), https://www.w3.org/WAI/WCAG22/Techniques/changelog.html
- Central state: catalogue/release/history results already use
  `role="status"` live regions, channel filter buttons expose
  `aria-pressed`, clear/channel controls are ≥44px with `:focus-visible`
  outlines. Round 3 keeps that pattern for the new catalogue sort select
  (labelled, described by the results status) and the release-readiness
  status line.
- Remaining gaps (benchmark pass): no automated axe/contrast run in CI,
  focus-not-obscured under the sticky header not device-verified, and
  reflow at 320px not formally checked. Source checks
  (`scripts/accessibility.test.mjs`) assert structure only — they are not
  a WCAG conformance claim.

## Not applicable here

Next.js/Supabase/Stripe/FCM/Capacitor patterns belong to SmartHub and the
product apps, not Central (anonymous presentation/downloads only, no auth
or tokens — see `AGENTS.md`). Those benchmarks are noted for the SmartHub
benchmark pass after round 3.
