# Public catalogue privacy boundary benchmark

Status: source-only benchmark; no claim of API authorization or deployment verification.

## Design comparison

- **OWASP API Security Top 10 API3:2023 — Broken Object Property Level Authorization:** recommends schema-based response validation, explicitly selecting properties, and keeping returned structures to the minimum required. Central's public catalogue is a reviewed static projection, so this contract recursively rejects private identity/account property names even when nested below project or release records. It is a static regression guard, not proof about upstream SmartHub APIs.
- **OWASP Web Security Testing Guide — Excessive Data Exposure:** warns that filtering only in the UI is insufficient because raw response objects remain inspectable. Central therefore validates the serialized catalogue data source itself rather than relying on hidden UI fields.
- **OWASP ASVS 5.0.0:** provides a verification framework for web applications and services; this narrow source check is not an ASVS conformance claim.

## Contract and limits

The checker rejects nested property names for account/user identifiers, email/phone, roles/permissions, access tiers, entitlements, auth/session material, credentials, passwords, API keys and private keys. It does not log property values, alter the catalogue, connect to identity services, prove all sensitive values use known key names, or replace human review of new public fields.

## References

- OWASP API3:2023: https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/
- OWASP WSTG Excessive Data Exposure: https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/12-API_Testing/03-Excessive_Data_Exposure
- OWASP ASVS 5.0.0: https://asvs.owasp.org/
