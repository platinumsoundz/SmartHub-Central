# SmartHub Central — Reference Product Comparison & Reuse Register

**Status:** Research baseline; not a clone/fork approval  
**Purpose:** Identify proven product patterns that can inform Central while keeping our architecture, private source and free-only constraint intact.

## 1. Executive recommendation

Build Central as a focused ecosystem portal, not a full app-store backend or generic package registry. Reuse proven patterns selectively:

- ReleaseDesk/Fenfa: release channels, distribution groups, app metadata and a clean download portal.
- Frontpage: simple Git-backed metadata and artifact catalogue, QR codes and minimal operational footprint.
- GitLab Releases: release notes, immutable version history and clear separation between release assets and repository source.
- GitHub Actions: project-owned build automation, least-privilege workflow tokens and traceable build records.
- F-Droid-style discipline (pattern only): reproducible/transparent release metadata, package identity and signing continuity. Do not assume we can use its infrastructure or that our apps meet its inclusion requirements.

Central should not clone a complete reference application. Its value is the unified ecosystem experience and the careful boundary between public presentation, shared identity, project ownership and controlled distribution.

## 2. Comparison matrix

| Reference | Useful patterns | What we should adapt | What we should not copy blindly |
|---|---|---|---|
| ReleaseDesk | Multi-channel releases, internal/external distribution, groups, release notes, update feeds | Stable/beta/development channels; developer groups; release detail pages; update manifest concepts | Full distribution backend if it adds unnecessary infrastructure or paid dependencies |
| Fenfa | Product variants, platform-aware downloads, QR install pages, package metadata extraction, admin workflows | Android APK metadata validation; platform-specific release cards; QR support; release admin concepts | Its full stack, admin-token model or storage assumptions without threat review |
| Frontpage | Git-backed metadata, static/simple web UI, no mandatory database, QR links, separated build artefact repo | Bootstrap catalogue and lightweight public pages; generated metadata; low-ops architecture | Treating a Git repo or unlisted URL as adequate authorisation for private downloads |
| GitLab Releases | Release snapshots, release notes, versioned assets, access separation from source repository | Stable release history; clear release/download permissions; source remains private | GitLab-specific role semantics or platform-specific behaviour |
| GitHub Actions | CI workflow provenance, workflow-scoped permissions, protected deployment environments | Project-owned CI, minimal GITHUB_TOKEN permissions, build evidence and gated publishing | Assuming private-repo attestations are available on every free plan |
| F-Droid (pattern reference) | Package identity, signing, metadata, transparent publishing process | Validate app ID, version code, signature and update compatibility | Assuming our proprietary apps qualify for F-Droid or copying its whole repository model |

## 3. Reference repositories and licence checks

The following are research targets, not approved dependencies:

| Project | Repository / docs | Observed licence / status | Proposed use |
|---|---|---|---|
| ReleaseDesk | https://github.com/brewbits-co/releasedesk | Verify current LICENSE and project maturity before reuse; repository describes itself as early-stage | UX and release-channel reference |
| Fenfa | https://github.com/openprx/fenfa | Repository metadata reports MIT; re-check exact LICENSE at the commit before copying code | Potentially reusable components only after code and dependency review |
| Frontpage | https://github.com/hartlco/frontpage | Verify exact LICENSE and current maintenance status before reuse | Architecture and Git-backed artifact catalogue reference |
| GitLab Releases | https://docs.gitlab.com/user/project/releases/ | Documentation/product behaviour reference | Release model and permission separation |
| GitHub Actions / attestations | https://docs.github.com/en/actions | Documentation and workflow reference | CI hardening and provenance where plan permits |

### Reuse rules
1. Prefer learning from architecture and interaction patterns before importing code.
2. Before copying any code, inspect the exact repository LICENSE file at the selected commit, copyright notices, dependency licences and any third-party assets.
3. Preserve required copyright, attribution, NOTICE and source-offer obligations.
4. Do not copy branding, product names, logos, proprietary artwork or distinctive UI assets.
5. Do not import AGPL/GPL or other reciprocal-licence code into a proprietary project without an explicit compatibility review and owner decision.
6. Keep a dependency/reuse register with source URL, commit SHA, licence, files copied, modifications, attribution and review date.
7. Pin dependencies/actions to immutable versions or commit SHAs where practical; review updates before adoption.
8. Do not copy secrets, sample credentials, weak default admin tokens or unsafe deployment recipes.
9. A GitHub repository being public does not mean its code is public domain or free of licence obligations.
10. No wholesale cloning of reference apps. Extract only small, justified, licence-compatible modules or implement the pattern independently.

## 4. What Central should take from the comparisons

### ReleaseDesk-inspired
- Channel model: development, beta, stable.
- Distribution audience groups.
- Release notes and per-version history.
- Update feed contract.
- Separate release approval from build completion.

### Fenfa-inspired
- Platform-aware package cards.
- Android package metadata inspection.
- QR code for a verified download.
- Product / variant / release relationship.
- Admin release workflow, with our own SmartHub-backed authorisation.

### Frontpage-inspired
- Simple catalogue data source and generated metadata.
- Keep the public-facing portal light.
- Build artefacts and metadata are separate from source repositories.
- Avoid a database until dynamic identity/release workflows actually require one.

### GitLab Releases-inspired
- A release is a durable snapshot, not merely “latest build”.
- Users can see release notes and download the version they are authorised to access.
- Source visibility and binary distribution are independent.
- Keep revoked and superseded states explicit.

### GitHub Actions-inspired
- Build from known commits/tags.
- Explicit minimal permissions.
- Store source commit and workflow run with release metadata.
- Keep signing and deployment credentials out of the repository.
- Use signed attestations only where available; do not make a paid-only feature a launch dependency.

## 5. Feature inventory to build or verify

### Public portal
- Landing page with clear ecosystem identity.
- Project catalogue and project detail pages.
- Project status and canonical launch links.
- Public release history, changelogs and verified downloads.
- Responsive layout, accessibility and search/filter when catalogue size justifies it.
- Clear unavailable/coming-soon states without fake actions.

### Account-aware portal
- Canonical SmartHub sign-in and sign-out.
- Session expiry and re-authentication.
- Entitlement-aware project discovery.
- Developer and owner-only areas.
- Server-side authorisation for every restricted endpoint and asset.
- Fail-closed behaviour when SmartHub is unreachable.
- No duplicated password database or second source of identity.

### Release management
- Project / platform / channel / version model.
- Release draft, validation, approval, publish, revoke and supersede states.
- APK metadata extraction and signature validation.
- SHA-256 checksums and file size.
- Release notes, minimum supported version and update policy.
- QR codes and direct download UX.
- In-app update manifest and user-confirmed installation flow.
- Download metrics only if privacy-preserving and genuinely needed.

### Admin and governance
- Owner-controlled project registration and public visibility.
- Explicit release approvers and audit history.
- Emergency hide/revoke controls.
- Role/entitlement mapping to SmartHub.
- No project can promote its own restricted release beyond its authorised governance.
- Changes are reviewable and reversible.

### Engineering / operations
- Schema and link validation in CI.
- Unit, integration, end-to-end and security tests.
- Accessibility and responsive checks.
- Health checks, logs, alerts and rollback.
- Backup/restore for any persistent service.
- Secret rotation and incident response.
- Dependency and licence inventory.
- Release checklist and launch runbook.

## 6. Suggested implementation stack (free-first, subject to repo reality)

- **Frontend:** retain the current lightweight web implementation unless evidence shows it is insufficient. Avoid a framework migration just for fashion.
- **Catalogue:** version-controlled JSON for public bootstrap data, validated in CI.
- **Identity:** SmartHub canonical auth only; wait for its actual API contract before wiring.
- **Protected API:** use the existing ecosystem-approved backend when available; do not create a parallel identity system.
- **Storage:** select only after comparing free-tier limits, access-control capability, retention, file size and bandwidth. Do not publish private assets into a public bucket.
- **CI:** project-owned GitHub Actions with minimum permissions, pinned actions, package validation and manual approval before stable publication.
- **Release evidence:** SHA-256, source commit, workflow run, package ID, version and signing-certificate fingerprint. Treat optional attestations as an enhancement, not a dependency.
- **Monitoring:** free/open-source or existing platform-native checks first; no paid observability dependency.

The architecture must remain portable: avoid provider-specific logic in the public UI and isolate storage/auth adapters behind explicit interfaces.

## 7. Threats and misuse cases to test

- Visitor guesses a restricted project or artifact ID.
- User loses developer entitlement but keeps an old download URL.
- SmartHub is offline or returns malformed entitlement data.
- A project workflow is triggered from an untrusted fork or pull request.
- Malicious catalogue content attempts script injection or open redirect.
- Release metadata points to a different binary than the checksum describes.
- APK is signed with the wrong key or has a mismatched package ID.
- A stale or revoked release remains cached by CDN/browser.
- Admin session is stolen or CSRF is attempted.
- Private repository token appears in frontend bundle, logs or generated config.
- Unreviewed dependency or copied source introduces a licence/security obligation.
- An accidental build is promoted to stable without approval.

## 8. Research gaps to close before implementation

- Inspect the exact source code, current commits, maintenance activity, dependency tree and licence text for any reference selected for reuse.
- Confirm the SmartHub repository's actual implementation state and documented API contracts.
- Determine the authoritative source for project roles and entitlements.
- Compare free storage options for APK distribution, including bandwidth, access controls and retention.
- Confirm whether current GitHub plan supports the desired workflow protection/attestation features for private repositories; design a fallback.
- Verify Central's actual deployment target and domain before calling it live.
- Validate Android update constraints against the real package IDs and signing keys; do not expose signing material.
- Define a privacy-conscious telemetry policy or omit telemetry.

## 9. Go / no-go rule

Central is not production-ready until:
- public catalogue is accurate and validated;
- SmartHub auth/entitlement contract is implemented and tested;
- protected downloads are enforced server-side;
- real approved artefacts pass integrity and install/upgrade tests;
- private source and credentials remain private;
- release approval/revocation and rollback work;
- accessibility, mobile UX, monitoring and operational runbooks pass review.

A polished landing page alone is not a production release portal.
