import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isDownloadableDistributionItem } from "../assets/distribution-gate.mjs";

const manifest = JSON.parse(readFileSync(new URL("../assets/distribution-manifest.json", import.meta.url), "utf8"));
const published = manifest.items.find((i) => i.status === "published");
const now = Date.parse("2026-12-16T12:00:00.000Z");

test("owner-approved tester item is downloadable before expiry, pending never is", () => {
  assert.equal(isDownloadableDistributionItem(published, now), true);
  for (const item of manifest.items.filter((i) => i.status === "pending")) {
    assert.equal(isDownloadableDistributionItem(item, now), false, item.id);
  }
});

test("runtime gate rejects expired/tampered manifest entries", () => {
  const mutations = [
    (i) => { i.expiresAt = "2026-12-16T11:59:59.000Z"; },
    (i) => { i.downloadUrl = "http://example.com/app.apk"; },
    (i) => { i.downloadUrl = "javascript:alert(1)"; },
    (i) => { i.sha256 = null; },
    (i) => { i.sizeBytes = 0; },
    (i) => { delete i.label; },
    (i) => { i.label = "Stable release"; },
    (i) => { delete i.ownerApproval; },
    (i) => { i.channel = "stable"; },
    (i) => { delete i.signing; },
  ];
  for (const mutate of mutations) {
    const item = JSON.parse(JSON.stringify(published));
    mutate(item);
    assert.equal(isDownloadableDistributionItem(item, now), false);
  }
  assert.equal(isDownloadableDistributionItem(null, now), false);
  assert.equal(isDownloadableDistributionItem({ status: "published" }, now), false);
});
