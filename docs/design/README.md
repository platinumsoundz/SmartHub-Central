# Central release manifest

Implemented 2026-12-12 (roadmap `signed-downloads`):
- Data: `assets/release-manifest.json` — one stable entry per canonical app
  (Sanctuary `com.thesanctuary.app` 1.0.8/9, Guild `com.theguild.app` 1.1.1/3,
  Platinum Studio `com.platinumstudio.app` 0.1.1, SmartHub `com.smarthub.app`
  0.1.1), all `pending` with null download/integrity fields. No fake links
  or checksums; Studio/SmartHub version codes are null until asserted.
- Contract: `release-manifest.schema.json` — a `published` entry MUST carry
  `downloadUrl` + `sha256` + `signingCertificateSha256` + positive
  `versionCode`; a `pending` entry MUST carry nulls (no-download).
- Validation: `scripts/validate-release-manifest.mjs` (`check:release-manifest`,
  in `check:all`) enforces the contract, canonical IDs, Central-hosted or
  allow-listed download origins, and catalogue cross-checks. Tests:
  `scripts/release-manifest.test.mjs`.
- UI: Downloads renders the manifest with an accessible tester/stable/all
  channel filter; only published entries get a download action.
- Pipeline: owner builds/signs APK -> publish artefact (Central GitHub
  Releases) -> set entry published with URL + SHA-256 + signing hash +
  versionCode and mirror it in `assets/catalogue.json` -> checks pass ->
  catalogue renders the download.
