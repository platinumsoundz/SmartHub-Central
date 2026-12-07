# SmartHub integration review for Central

**Reviewed:** 7 December 2026  
**Repositories:** `platinumsoundz/SmartHub-Central` (public) and `platinumsoundz/SmartHub` (private, default branch `main`).

## Confirmed repository facts

- SmartHub Central is a newly created public repository. Its initial commit establishes a standalone static frontend.
- SmartHub is a separate private Next.js 16 / React 19 application with its own application code and existing Vercel homepage configuration.
- SmartHub already contains a project directory UI and a local TypeScript project registry.
- The SmartHub project registry currently includes saved project URLs and status labels. Its own UI explicitly distinguishes saved links from live provider connections.
- SmartHub's account-link and entitlement document says the contract is provider-neutral design/types only: no authentication provider, database, token exchange or product adapter is connected.
- SmartHub's control-plane API contract is explicitly a design specification; it does not establish that the described endpoints are implemented or deployed.
- SmartHub's project registry document says registration is not a permission grant and is not a live connection inventory.

## Architectural conclusion

Central can own the public presentation layer while SmartHub retains the existing application, identity design, control-plane code and infrastructure. Central should consume only documented, implemented SmartHub endpoints when those exist.

At this review point, do not wire Central to guessed endpoints such as `/v1/projects` or `/v1/identity/me`. Those paths appear in design documentation, not as verified deployed endpoints.

## Safe implementation sequence

1. Keep Central as an independent public frontend repository.
2. Keep SmartHub private and retain its existing application/backend infrastructure.
3. Reconcile SmartHub's existing project directory and registry with the Central presentation so there is one agreed source of project metadata.
4. Confirm which parts of SmartHub authentication are currently implemented versus design-only, then document the actual provider, origin, callback and session behavior.
5. Implement or expose the smallest read-only public catalogue contract in SmartHub, if it is not already available.
6. Separately implement an authenticated, server-derived entitlements/navigation response. Never trust browser-supplied roles or user IDs.
7. Connect Central sign-in to the canonical SmartHub flow only after its real session contract is verified.
8. Keep each product's local permissions authoritative for its own protected data and actions.
9. Publish only approved public release metadata and binaries. Do not expose private repositories, workflow logs, draft artifacts or signing material.

## Explicit non-goals for this frontend phase

- No production database, Supabase Auth, RLS, grants, Storage, provider, secret or DNS changes.
- No copying SmartHub's backend into Central.
- No client-side role check treated as security.
- No deployment or production cutover until the public content and hosting configuration are reviewed.

## Open integration questions to resolve from code

- Which current SmartHub routes implement real authentication versus UI placeholders?
- What session mechanism is actually wired in the current deployment?
- Is there a live, server-backed project catalogue, or is the current directory still sourced from local TypeScript data?
- Which project URLs and public visibility statuses are verified today?
- What exact API response should Central use for public project metadata and signed-in navigation?
