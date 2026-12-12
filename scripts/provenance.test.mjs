import test from "node:test";
import assert from "node:assert/strict";
import { validateCatalogueProvenance } from "./catalogue-provenance.mjs";

const base = {
  sourceRepository: "platinumsoundz/SmartHub",
  sourceCommit: "a".repeat(40),
  generatedAt: "2026-12-12T12:00:00.000Z",
  manifestSchemaVersion: 1,
  manifestPath: "assets/central-catalogue-manifest.json",
};
const now = Date.parse("2026-12-12T13:00:00.000Z");

test("reviewed public catalogue provenance is fresh within the seven-day policy", () => {
  assert.equal(validateCatalogueProvenance(base, { now }).fresh, true);
});
test("invalid timestamp and incomplete source provenance fail closed", () => {
  assert.throws(() => validateCatalogueProvenance({ ...base, generatedAt: "not-a-date" }, { now }), /valid timestamp/);
  assert.throws(() => validateCatalogueProvenance({ ...base, sourceCommit: "abc" }, { now }), /exact source commit/);
  assert.throws(() => validateCatalogueProvenance({ ...base, sourceRepository: "other/repo" }, { now }), /platinumsoundz\/SmartHub/);
});
test("stale snapshots fail closed after seven days", () => {
  const stale = { ...base, generatedAt: "2026-12-01T12:00:00.000Z" };
  assert.throws(() => validateCatalogueProvenance(stale, { now }), /stale/);
});
test("future-dated snapshots beyond clock skew fail closed", () => {
  const future = { ...base, generatedAt: "2026-12-12T14:00:00.000Z" };
  assert.throws(() => validateCatalogueProvenance(future, { now }), /future/);
});
test("freshness boundary is inclusive at seven days and permits five-minute clock skew", () => {
  const boundary = { ...base, generatedAt: new Date(now - 7 * 86400000).toISOString() };
  assert.equal(validateCatalogueProvenance(boundary, { now }).fresh, true);
  const skew = { ...base, generatedAt: new Date(now + 5 * 60000).toISOString() };
  assert.equal(validateCatalogueProvenance(skew, { now }).fresh, true);
});
