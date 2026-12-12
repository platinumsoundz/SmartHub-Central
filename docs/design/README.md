# Central release manifest design

`release-manifest.schema.json` is the contract for signed downloads: a `published` entry MUST carry `downloadUrl` + `sha256`; `pending` entries are no-download. No fake links/checksums. Pipeline: owner builds/signs APK -> publish artefact -> manifest entry with checksum -> catalogue renders download. Channels: tester, stable.
