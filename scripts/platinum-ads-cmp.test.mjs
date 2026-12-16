// CMP gate (2026-12-16): static platinum-ads.js must fail closed
// without a declared Google-certified CMP, mirroring Next config.ts.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const src = readFileSync(new URL("../assets/platinum-ads.js", import.meta.url), "utf8");
const mod = { exports: {} };
vm.runInNewContext(src, { module: mod, console });
const { canShow, isCertifiedCmpDeclared } = mod.exports;
const granted = { getItem: (k) => (k === "platinum-ads-consent" ? "granted" : null) };
const base = { enabled: true, client: "ca-pub-1234567890", slot: "1234567890" };

test("no/unknown CMP = ads off even with every other flag true", () => {
  for (const cmp of [undefined, "", "true", "first-party", "google", "certified"]) {
    assert.equal(isCertifiedCmpDeclared(cmp), false, String(cmp));
    assert.equal(canShow({ ...base, cmp }, granted), false, String(cmp));
  }
});
test("declared certified CMP + consent + valid ids = can show", () => {
  for (const cmp of ["google-privacy-messaging", "certified-third-party"]) {
    assert.equal(canShow({ ...base, cmp }, granted), true, cmp);
  }
});
test("CMP alone never enables: flag/consent/VIP still gate", () => {
  const cmp = "google-privacy-messaging";
  assert.equal(canShow({ ...base, cmp, enabled: false }, granted), false);
  assert.equal(canShow({ ...base, cmp }, { getItem: () => null }), false);
  assert.equal(canShow({ ...base, cmp },
    { getItem: (k) => (k === "platinum-no-ads" ? "true" : "granted") }), false);
  assert.equal(canShow(null, granted), false);
});
test("rewarded/banner paths carry the same CMP gate in source", () => {
  assert.match(src, /rewardedEnabled \|\| !isCertifiedCmpDeclared\(cfg\.cmp\)/);
  assert.match(src, /platinum-adsense-cmp/);
  assert.match(src, /isVip\(safeStorage\(\)\)/, "rewarded VIP/no-ads gate");
});
