# SmartHub Central — Production Blueprint (v1)

**Status:** Architecture baseline / implementation plan  
**Repository:** `platinumsoundz/SmartHub-Central`  
**Baseline branch:** `feat/manifest-driven-central-launchpad-2026-12-07`  
**Working branch:** `docs/central-production-blueprint-v1`  
**Decision:** Central is the public-facing portal and release catalogue for the ecosystem. It is not a source-code mirror, a replacement for SmartHub identity, or the runtime home of sibling products.

## 1. Product definition

SmartHub Central is the trusted public front door for the Platinum Soundz ecosystem. It presents a coherent, polished place to discover projects, open their live experiences, read public information, view approved releases, and—where the user's entitlement permits—download project builds.

The private project repositories remain private and independently governed. Central consumes only approved public presentation data and release metadata, plus authorised release artefacts. It does not expose repository contents, private issues, source archives, CI logs, secrets, signing keys, or development branches.

### Product outcomes
- One memorable public portal for the ecosystem.
- A consistent project catalogue with accurate availability and release state.
- A clear route from Central to each project's canonical live website/app.
- Controlled access to developer/owner-only project listings and downloads.
- Trustworthy release history, changelogs, version metadata and integrity checks.
- Mobile-first experience that works well on Android and desktop.
- A maintainable system that can grow as Sanctuary, Guild, Platinum Studio and later projects mature.

### Explicit non-goals
- Replacing each product's own application, domain, database or permission model.
- Moving all project source code into Central or making private repositories public.
- Making frontend visibility checks the security boundary.
- Giving Central direct ownership of project-specific content, messages, games, billing records or other product data.
- Automatically publishing every successful build or every branch.
- Introducing paid infrastructure or services as a requirement.

## 2. Ecosystem boundaries and ownership

| Area | System of record | Central's responsibility |
|---|---|---|
| Shared identity, global profile, cross-project entitlements | SmartHub | Redirect to canonical sign-in; consume trusted identity/entitlement results |
| Project content and user-generated data | Each project | Link/launch only; do not copy or own it |
| Project-specific roles and permissions | Each project, coordinated by shared contracts where appropriate | Respect the authoritative decision returned by the trusted service |
| Public project catalogue and presentation | Central | Own descriptions, public artwork, navigation and catalogue presentation |
| Release approval and release metadata | Project release pipeline / approved release registry | Display only approved release records |
| Build source and signing | Private project repository and controlled build environment | Never expose source credentials or signing secrets |
| Public distribution artefacts | Approved release storage/location | Display and deliver only explicitly public releases |
| Restricted distribution artefacts | Protected release endpoint/storage | Request server-side authorisation for each download |

SmartHub is the shared identity/control plane, not the owner of sibling product data. A project's local permission changes must be reflected through an agreed trusted entitlement contract; Central must not invent or infer access.

## 3. Audience and access model

The UI can adapt to these audiences, but all restricted operations must be authorised server-side.

1. **Visitor:** public Central pages, public project descriptions, public links and public releases.
2. **Basic account:** visitor capabilities plus the public/basic-user project experience. Sanctuary is the first public product surface.
3. **Developer:** authorised developer catalogue, internal previews and developer-only downloads where explicitly granted.
4. **Owner / authorised administrator:** owner controls, release approval and catalogue administration according to the SmartHub authority model.

Rules:
- Do not reveal restricted project names, release metadata or asset URLs to unauthorised users if those details are themselves confidential.
- Hiding a card is presentation only, never access control.
- Re-check entitlement at the backend for every protected API and download.
- Use deny-by-default behaviour when identity or entitlement services are unavailable.
- Do not treat a stale browser session or cached entitlement as sufficient proof for a protected download.
- Owner authority is determined by the trusted SmartHub policy, not by a client-supplied role string.

## 4. Proposed system architecture

```text
Visitor / User
     |
     v
SmartHub Central (public presentation + catalogue UI)
     |                         |
     | public catalogue        | sign-in / entitlement lookup
     v                         v
Public catalogue data      SmartHub identity/control plane
     |                         |
     |                         v
     |                    Trusted entitlement result
     |                         |
     v                         v
Project launch links      Central backend / server-side API
                               |
                               +--> approved release registry
                               |
                               +--> protected artifact storage
                               |
                               +--> audit / security events

Private project repositories
     |
     +--> project-owned CI/build workflow
               |
               +--> tests + package validation
               +--> release approval gate
               +--> release metadata + checksums
               +--> approved public or restricted artifact destination
               +--> catalogue/release registry update
```

### Deployment separation
- Central is deployed independently from the product applications.
- Sanctuary, Guild and Studio keep their own build and deployment pipelines.
- Central opens canonical product URLs; it must not iframe/embed an application unless that application explicitly supports and secures embedding.
- A project being listed does not mean its APK exists or is ready.
- A release record is not a deployment health check. Show these states separately.

### Server-side trust boundary
Private repository access, release authorisation, signing credentials and privileged tokens must remain in backend/CI secret stores. No GitHub token, Supabase service-role key, signing key, private storage credential or admin secret may appear in browser code, static JSON, source maps or public logs.

## 5. Catalogue and release data contracts

The existing manifest-driven catalogue is a good bootstrap foundation. Keep it schema-versioned and validate it in CI. Do not let a static frontend configuration become the authority for protected access.

### Project record (proposed fields)
- `schemaVersion`
- `projectId` (stable, immutable identifier)
- `displayName`, `shortDescription`, `longDescription`
- `logo`, `icon`, optional screenshots and accessible alt text
- `visibility`: public / authenticated / developer / owner
- `status`: planned / preview / available / paused / retired
- `canonicalWebUrl` and optional platform-specific launch URLs
- `repositoryRef`: server-side internal identifier only; never a private clone URL or token
- `releaseChannelIds`
- `ownerProjectId` / responsible project identifier
- `lastReviewedAt`, `catalogueVersion`

### Release record (proposed fields)
- `releaseId`, `projectId`, `channel` (development / beta / stable)
- `version`, `versionCode` where relevant, `platform`, `packageType`
- `releaseStatus`: draft / validating / pending-approval / approved / revoked / superseded
- `publishedAt`, `releaseNotes`, `minimumSupportedVersion`
- `artifactId` (opaque backend identifier; not necessarily a raw URL)
- `fileName`, `fileSizeBytes`, `sha256`
- `packageId` / application ID, signing-certificate fingerprint where relevant
- `sourceRepositoryId`, `sourceCommitSha`, `workflowRunId`, `buildEnvironment`
- `approvalActorId`, `approvalTimestamp`, `revocationReason`
- `updatePolicy` and rollout status

### Data contract rules
- Separate catalogue visibility from release availability and deployment health.
- No null/placeholder release may be presented as downloadable.
- A release cannot be approved without a real artifact, validated package metadata and checksum.
- Never invent version numbers, package identifiers, download links or verification states.
- Prefer opaque artifact IDs resolved by a trusted endpoint over embedding private storage URLs.
- Public JSON may contain public project metadata only. Entitlement and restricted release metadata are returned by authenticated server-side APIs.

## 6. Release and download lifecycle

1. A project-owned workflow builds from a named protected branch or approved tag.
2. Automated checks run: unit/integration tests, lint/type checks, dependency review where available, package validation and malware/security scanning where free tooling is available.
3. The workflow records source commit, workflow run, version, package identity, file size and SHA-256.
4. For Android, validate APK package ID, version code/name, signing certificate and install/upgrade behaviour. Never publish an unsigned or incorrectly signed production package.
5. Produce release notes and a machine-readable release manifest.
6. Mark the release pending approval. Do not auto-promote a build to stable solely because CI passed.
7. An authorised owner/release approver approves or rejects it.
8. Publish the artefact to the appropriate public or protected destination.
9. Update the trusted release registry and Central catalogue view.
10. Verify the final download from a clean visitor and an authorised account, including checksum and install/launch checks.
11. Record rollback/revocation path and communicate the release status.

### Public versus restricted assets
- Public releases can use a stable public download location after approval.
- Restricted releases must be served through a backend that checks the current authenticated identity and entitlement, then returns a short-lived download URL or streams the file.
- Do not rely on obscurity, unlisted URLs, query-string role flags or hidden frontend controls.
- Avoid using a private GitHub repository's release URL as a browser-visible download mechanism.
- A downloadable binary is a release artefact, not permission to access its source repository.

### Updates
- Maintain a signed/validated update manifest where platform support allows.
- Android updates must preserve package identity and signing continuity; otherwise the OS may reject the update.
- In-app update UX should show version, release notes, download size, integrity status and restart/install instructions.
- Do not silently install APKs or bypass Android's user-consent/security controls.
- Website/PWA update behaviour remains distinct from native APK update behaviour.

## 7. Security, privacy and abuse prevention

- Deny by default; enforce authorisation server-side.
- Use least-privilege service credentials and short-lived tokens where supported.
- Never ship secrets to the browser or commit them to Git.
- Validate all catalogue/release input; escape rendered text and validate allowed URL schemes/origins.
- Protect admin/release approval routes with strong authentication and explicit role checks.
- Add rate limits to sign-in callbacks, entitlement lookups, release APIs and downloads.
- Use CSRF protections for cookie-authenticated state changes; use secure, HttpOnly, SameSite cookies where applicable.
- Validate redirect destinations against an allowlist to prevent open redirects.
- Do not expose private project names, user lists, internal build logs or repository metadata.
- Minimise personal data; do not collect telemetry that is not necessary.
- Keep audit events for release approvals, revocations, entitlement denials and administrative changes; avoid logging secrets or full tokens.
- Establish a vulnerability-reporting contact and incident response procedure.
- Document retention and deletion expectations for logs and user data.

## 8. User experience and accessibility

- Mobile-first, fast-loading and readable on small Android screens.
- Clear project cards with name, concise purpose, availability, platform support and next action.
- Avoid empty sections, fake counters, placeholder downloads and decorative clutter.
- Provide explicit status labels: Website available, Preview, APK not published, Download restricted, Release withdrawn.
- Show useful empty states and recovery guidance when sign-in or entitlement services are unavailable.
- Keyboard navigation, visible focus, semantic headings, accessible names, sufficient contrast and reduced-motion support.
- QR codes may supplement—not replace—ordinary links and clear download instructions.
- Keep project launch and download actions visually distinct.
- Provide a concise release history and changelog, with stable URLs to version details.

## 9. Operational readiness

- Health checks for Central frontend and trusted backend dependencies.
- Deployment status and rollback procedure for Central itself.
- Monitoring for API errors, failed entitlement checks, failed downloads and broken project links.
- Structured logs with request correlation IDs; no credentials or sensitive personal content.
- Backups and restore tests for any persistent catalogue/admin data.
- Documented key/secret rotation and access revocation.
- Release revocation and emergency disable switch.
- Incident response runbook and owner contact.
- Periodic link checks and catalogue validation.
- Browser/device testing on current Android Chrome/Firefox and desktop browsers.
- A status page or clear incident notice path if the portal or a project is unavailable.

## 10. Testing and acceptance gates

### Catalogue
- Schema validation passes.
- Every project has a stable ID, correct visibility and canonical URL.
- No unverified URLs or unpublished packages are advertised as ready.
- Broken links and invalid origins fail CI.
- Public build contains no private metadata.

### Identity and permissions
- Visitor, basic, developer and owner cases tested.
- Direct API calls are tested, not only hidden/visible cards.
- Revoked entitlements take effect on the next protected request.
- Expired sessions fail closed.
- SmartHub outage does not grant access.
- Project-level permission changes are reflected according to the agreed contract.

### Releases and downloads
- Valid release appears only after approval.
- Pending, revoked and superseded releases cannot be downloaded.
- Wrong user cannot fetch restricted artefact by guessing ID or URL.
- Checksums match the delivered file.
- APK installs cleanly and upgrades over the previous signed version.
- Rollback/revocation path is exercised.
- Download interruptions and retry behaviour are tested.

### UX and operations
- Responsive layout and accessibility checks pass.
- All primary actions work on phone and desktop.
- Deployment rollback and backup restore are demonstrated.
- Monitoring alerts are tested.
- No secrets in client bundle, logs, repository files or generated artefacts.

## 11. Delivery plan (documentation-first, incremental)

**Phase 0 — Blueprint and evidence (current):** architecture, comparison register, data contracts, threat model, acceptance gates and decision log. No production service changes.

**Phase 1 — Catalogue foundation:** finalise schema, validate all records, separate public metadata from restricted metadata, improve the portal UI and add automated link/catalogue tests. Keep bootstrap status honest.

**Phase 2 — SmartHub integration contract:** agree canonical sign-in, session and entitlement APIs with SmartHub. Specify request/response shapes, failure behaviour, token/session handling and project permission synchronisation. Do not guess endpoints.

**Phase 3 — Release pipeline contract:** define project-owned build outputs, metadata, checksums, approvals, public/restricted storage and revocation. Prove it with a non-production sample artefact first.

**Phase 4 — Protected distribution:** implement server-side entitlement checks and short-lived downloads; test direct URL/API abuse and revocation.

**Phase 5 — Production hardening:** monitoring, backup/restore, incident response, accessibility, performance, security review and deployment rollback.

**Phase 6 — Launch:** publish only projects and releases that pass their individual acceptance gates. Sanctuary first; additional projects appear as they are genuinely ready and according to the access policy.

## 12. Decisions that are locked as architecture

1. Central is the public portal and catalogue, not a public source-code mirror.
2. Private repositories remain private.
3. Project apps remain independently built, deployed and data-owning.
4. SmartHub is the shared identity/control plane; product data stays with each project.
5. All protected data and downloads require server-side authorisation.
6. Only approved, verified release artefacts may be advertised as downloadable.
7. Build metadata, checksums, package identity and release history are first-class.
8. Public and restricted release paths are separate.
9. Central must not guess auth endpoints, expose secrets or duplicate SmartHub identity.
10. Free-first implementation is the baseline; no paid service is a prerequisite. Any unavoidable platform limitation must be documented and met with a free alternative where feasible.
11. Documentation and tests precede production integrations.
12. No production database/auth/secrets/DNS/deployment changes are implied by this blueprint.

## 13. Open decisions (must be resolved with evidence)

- Exact SmartHub sign-in/session API and entitlement contract.
- Where the authoritative release registry lives (SmartHub service, Central backend, or project-owned release metadata with a trusted aggregator).
- Free, reliable storage location for public and restricted binaries, including retention and bandwidth limits.
- Whether restricted binary delivery uses a server-side proxy or short-lived object-storage URLs.
- Which project roles and entitlement names are canonical.
- Whether Central requires a persistent backend or can remain static for public catalogue pages while calling trusted APIs for protected actions.
- Domain and deployment ownership for Central.
- Release approval delegation and emergency revocation authority.
- Android update delivery approach compatible with package signing and Android user consent.

Do not mark these decisions complete until an implementation, test or explicit owner decision provides evidence.

## 14. Current known baseline (must be re-verified before implementation)

The inspected manifest-driven branch was a bootstrap-only catalogue. Its runtime configuration had no production catalogue, entitlement, release or sign-in endpoints configured. The branch README stated that frontend authentication, live permissions, installed-app inspection and APK publication were not implemented. The SmartHub repository README described its implementation as a documentation/architecture baseline, not a completed production identity service.

These are baseline observations from the prior inspection, not a claim about the current live deployment. Re-check repository heads, deployment targets and service state before acting.
