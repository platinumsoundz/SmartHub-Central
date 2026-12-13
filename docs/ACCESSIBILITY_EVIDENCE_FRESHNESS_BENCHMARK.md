# Accessibility evidence freshness benchmark

This package validates the shape and age of a source-maintained evidence register for Central's anonymous public catalogue. It is a provenance/freshness contract, not an accessibility scanner, browser test, audit service or WCAG conformance assertion.

## Contract

- Every entry identifies a local route, WCAG 2.2 success criterion, method (`automated` or `manual`), explicit calendar evidence date, generic reviewer role and result (`pass`, `fail` or `unverified`).
- The caller supplies an explicit `asOfDate`; the validator never reads the ambient clock. Evidence more than 180 days old is rejected. Missing, malformed, future-dated, stale, unknown or extra fields fail closed.
- Reviewer roles are constrained to generic role slugs; named individuals and private reviewer identity fields are not accepted.
- A current manual entry may be reported as `MANUAL_EVIDENCE_RECORDED`. Automated evidence can never produce that state. Neither state upgrades the overall human audit to verified: `humanVerified` remains `false`, and no WCAG conformance claim is made.
- The input/output contain no authentication, session, account, token or entitlement data. No network access, external service, APK binary, publication or runtime mutation is involved.

## Official WCAG 2.2 references

- W3C, [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/) — normative success criteria and conformance requirements.
- W3C WAI, [Understanding Success Criterion 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) — keyboard operability.
- W3C WAI, [Understanding Success Criterion 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) — reflow expectations.
- W3C WAI, [Understanding Success Criterion 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) — visible keyboard focus.
- W3C WAI, [Understanding Success Criterion 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) — minimum target-size guidance.
- W3C WAI, [Understanding Success Criterion 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) — programmatic control semantics.

The 180-day age limit is a Central evidence-governance policy, not a WCAG-prescribed review interval. The validator does not prove that a recorded test occurred or that a result is correct. Human keyboard, screen-reader, rendered contrast and responsive review remain **UNVERIFIED** until separately observed and recorded by a responsible human reviewer.
