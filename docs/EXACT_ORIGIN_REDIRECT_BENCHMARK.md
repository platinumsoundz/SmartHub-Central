# Exact-origin redirect target benchmark

This source contract is an offline admission check for anonymous public catalogue links. It does not make requests, follow redirects, or modify the allow-list.

## Standards and security references

- WHATWG URL Standard: https://url.spec.whatwg.org/ — URL parsing and origin serialization are delegated to the platform URL implementation; policy then compares the serialized origin exactly.
- OWASP Unvalidated Redirects and Forwards Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html — untrusted redirect destinations must not be accepted without strict validation.
- OWASP Input Validation Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html — allow-list validation is preferred where the accepted set is finite.

## Contract boundary

Only HTTPS targets with an exact supplied origin pass. Credentials, protocol-relative and backslash forms, malformed percent-encoding, and redirect-like query keys/values fail closed. The supplied allow-list is evidence, not modified state. Central remains anonymous presentation/downloads only; no identity, authentication, token, entitlement, publication or network behavior is introduced.
