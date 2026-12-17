import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { expiryReport, evaluateListingReadiness, validateTesterChannel } from "../assets/distribution-prep.mjs";
const manifest = JSON.parse(readFileSync(new URL("../assets/distribution-manifest.json", import.meta.url)));
const NOW = Date.parse("2026-12-17T00:30:00Z");
test("expiry report flags review date + published tester item before 2026-12-23 expiry", () => {
  const r = expiryReport(manifest, NOW);
  assert.equal(r.rows.find((x) => x.id === "apk-guild").state, "ok"); // expires 2026-12-23
  const soon = expiryReport(manifest, Date.parse("2026-12-21T00:00:00Z"));
  assert.ok(soon.actionNeeded.includes("apk-guild") && soon.actionNeeded.includes("manifest-reviewBy"));
  const gone = expiryReport(manifest, Date.parse("2026-12-24T00:00:00Z"));
  assert.equal(gone.rows.find((x) => x.id === "apk-guild").state, "expired");
  assert.ok(r.rows.filter((x) => x.state === "pending").length >= 8);
});
test("listing readiness fail-closed; debug tester can never list", () => {
  assert.equal(evaluateListingReadiness().ready, false);
  const full = Object.fromEntries(["playFeeApproved","releaseSignedAabWithSha256","privacyPolicyUrlLive","dataSafetyFormComplete","ageRatingComplete","screenshotsFromRealBuild","closedTestPassed","supportContactRecorded"].map((k) => [k, true]));
  assert.equal(evaluateListingReadiness(full, { id: "apk-guild", channel: "stable" }).ready, true);
  assert.equal(evaluateListingReadiness(full, { id: "apk-guild", debugSigned: true, channel: "tester" }).ready, false);
});
test("tester channel validation on the real Guild item + negatives", () => {
  const guild = manifest.items.find((i) => i.id === "apk-guild");
  assert.equal(validateTesterChannel(guild, NOW).ok, true);
  assert.equal(validateTesterChannel({ ...guild, label: "Guild APK" }, NOW).ok, false);
  assert.equal(validateTesterChannel({ ...guild, expiresAt: "2026-12-16T00:00:00Z" }, NOW).ok, false);
  assert.equal(validateTesterChannel({ ...guild, notes: "mail tester@example.com" }, NOW).ok, false);
});
