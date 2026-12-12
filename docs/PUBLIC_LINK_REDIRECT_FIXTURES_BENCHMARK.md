# Public-link redirect fixture benchmark

- OWASP Unvalidated Redirects and Forwards Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
- WHATWG URL Standard: https://url.spec.whatwg.org/
- RFC 3986 URI Generic Syntax: https://www.rfc-editor.org/rfc/rfc3986

The fixture guard admits only HTTPS URLs with an exact origin match against an explicit public allow-list. Redirect-like query parameters, URL-valued redirect targets, credentials, protocol-relative paths and ambiguous encoded separators fail closed. Tests are offline: no URL is fetched and no redirect is followed. Central remains an anonymous public presentation site and does not gain identity or authorization responsibilities.
