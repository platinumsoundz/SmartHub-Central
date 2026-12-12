# Central catalogue snapshot staleness benchmark

Patterns only; no external code copied. This is an anonymous public-presentation source contract, not a snapshot fetcher or publisher.

- RFC 3339 timestamps: https://www.rfc-editor.org/rfc/rfc3339 — explicit timezone-qualified reviewedAt/generatedAt values.
- WCAG 2.2 status messages: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html — freshness notices should be clear and perceivable without moving focus.
- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/ — minimize data exposure and validate externally supplied destinations.
- WHATWG URL Standard: https://url.spec.whatwg.org/ — parse URLs structurally; allow exact HTTPS origins rather than suffix or substring matching.

The seven-day limit matches Central's existing catalogue freshness policy. Missing, malformed, future and stale timestamps display an anonymous-safe notice. Links require HTTPS and exact origin membership; credentials and non-allowlisted origins are rejected. No auth, session, account, token or entitlement data is accepted or emitted. No network requests, redirects, writes, publication or deployment occur.
