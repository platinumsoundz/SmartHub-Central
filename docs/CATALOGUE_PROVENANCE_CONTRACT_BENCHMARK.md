# Central catalogue provenance contract benchmark

W3C PROV-DM models provenance through entities, activities and agents. The public catalogue snapshot is treated as an entity derived from a reviewed SmartHub source revision and manifest; the provenance envelope records the source repository, immutable commit identifier, generation time, schema version and manifest path. This local validator verifies the envelope's internal shape and known project boundary; it does not prove that the referenced commit or manifest was fetched, signed or independently reviewed.

RFC 3339 §5.6 defines Internet date/time syntax. Central narrows generation timestamps to canonical UTC with millisecond precision so equivalent snapshot metadata has one deterministic representation. The catalogue remains explicitly non-authoritative and public-only. No identity, account, entitlement or sibling API integration is introduced.

## References
- W3C PROV-DM: https://www.w3.org/TR/prov-dm/
- RFC 3339 §5.6: https://www.rfc-editor.org/rfc/rfc3339.html#section-5.6
