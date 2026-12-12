# Catalogue snapshot diff benchmark

Patterns only; no copied code.

- RFC 8785, JSON Canonicalization Scheme: deterministic object-key ordering for stable snapshot comparison and hashing — https://www.rfc-editor.org/rfc/rfc8785
- GitHub artifact attestations: provenance and verifiable build-origin evidence are distinct from a filename or download URL — https://docs.github.com/en/code-security/supply-chain-security/understanding-your-software-supply-chain/about-artifact-attestations
- GitHub REST API compare commits: source-history comparisons are based on explicit refs, not guessed current state — https://docs.github.com/en/rest/commits/commits#compare-two-commits

Central remains anonymous presentation and verified downloads only. The tool compares caller-supplied reviewed snapshots offline, rejects integrity/provenance regressions, and never downloads or publishes binaries. It does not invent hashes, source commits, approval records or origins.
