// Distribution manifest validation, incl. the narrow owner-approved
// debug-signed tester exception (owner decision 2026-12-16, see AGENTS.md):
// a debug-signed tester item publishes ONLY with recorded explicit owner
// approval, a tester/debug-signed label, expiry, SHA-256 and size, and must
// never claim stable/production/release-signed/Play status. Negative
// fixtures below prove each of those failures is rejected.
import { readFileSync } from "node:fs";
import assert from "node:assert";

const isDebug = (i) =>
  i.debugSigned === true || i.signing === "debug-signed" || i.channel === "tester" ||
  /\bdebug-signed\b/i.test(`${i.label ?? ""} ${i.notes ?? ""}`);

// Strip negated clauses ("not a Play/release build") before claim detection.
const claimsRelease = (i) => {
  if (["stable", "production", "release", "public"].includes(i.channel)) return true;
  const text = [i.label ?? "", i.notes ?? "", i.statusLabel ?? ""].join("; ")
    .replace(/\bnot\b[^.;]*/gi, "");
  return /\b(stable|production|release-signed|release build|play store|google play)\b/i.test(text);
};

export function validateDistribution(m, now = Date.now()) {
  assert.equal(m.schema, "central-distribution/v1");
  assert.equal(m.role, "public-distribution-only");
  assert.equal(m.systemOfRecord, "SmartHub");
  assert.ok(Date.parse(m.reviewBy) > now, "distribution manifest review date expired — refresh before publishing");
  const kinds = new Set(m.items.map((i) => i.kind));
  for (const k of ["apk", "game-pack", "music-pack"]) assert.ok(kinds.has(k), `missing ${k}`);
  // Every ecosystem APK is listed exactly once (owner direction 2026-12-20);
  // internal proof APKs are not public products and must not be listed.
  const REQUIRED_APKS = ["apk-guild", "apk-smarthub", "apk-central", "apk-sanctuary", "apk-studio",
    "apk-multiverse", "apk-fighting", "apk-sleeves-2d", "apk-sleeves-3d",
    "apk-threejs", "apk-cipher", "apk-playfield", "apk-unity"];
  const ids = m.items.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length, "distribution item ids must be unique");
  for (const id of REQUIRED_APKS) {
    const item = m.items.find((i) => i.id === id);
    assert.ok(item && item.kind === "apk", `missing APK listing ${id}`);
  }
  assert.ok(!m.items.some((i) => /proof/i.test(`${i.id} ${i.name}`)),
    "internal proof APKs must not be listed as public products");
  const AVAILABILITY = ["tester-download", "coming-soon", "gated", "in-development"];
  for (const i of m.items) {
    assert.ok(!/cards/i.test(`${i.id} ${i.name}`), `${i.id}: Cards & Puzzles must not be listed (Playfield replaces it)`);
    assert.ok(AVAILABILITY.includes(i.availability),
      `${i.id}: availability must be one of ${AVAILABILITY.join("/")}`);
    assert.ok(typeof i.statusLabel === "string" && i.statusLabel.trim(),
      `${i.id}: statusLabel required so the listing renders its honest status`);
    if (i.status === "pending") {
      assert.equal(i.downloadUrl, null, `${i.id}: pending item must have no download URL`);
      assert.equal(i.sha256, null, `${i.id}: pending item must have no SHA-256`);
      assert.notEqual(i.availability, "tester-download",
        `${i.id}: pending item must not claim a tester download`);
      continue;
    }
    assert.equal(i.status, "published", `${i.id}: unknown status ${i.status}`);
    assert.ok(!["gated", "in-development", "coming-soon"].includes(i.availability),
      `${i.id}: published item must not still claim ${i.availability}`);
    assert.match(i.downloadUrl ?? "", /^https:\/\//, `${i.id}: published item needs HTTPS download URL`);
    assert.match(i.sha256 ?? "", /^[a-f0-9]{64}$/, `${i.id}: published item needs SHA-256`);
    assert.ok(i.version && i.sizeBytes > 0, `${i.id}: published item needs version and size`);
    assert.ok(i.expiresAt && Date.parse(i.expiresAt) > now, `${i.id}: published item needs a future expiry`);
    if (i.kind === "apk") {
      assert.ok(["debug-signed", "release-signed"].includes(i.signing),
        `${i.id}: published APK must declare signing (debug-signed or release-signed)`);
    }
    if (isDebug(i)) {
      assert.equal(i.channel, "tester", `${i.id}: debug-signed item must use the tester channel`);
      assert.equal(i.signing, "debug-signed", `${i.id}: debug-signed item must declare signing`);
      assert.equal(i.debugSigned, true, `${i.id}: debug-signed item must set debugSigned`);
      assert.match(i.label ?? "", /tester/i, `${i.id}: debug-signed item must be labelled tester`);
      assert.match(i.label ?? "", /debug-signed/i, `${i.id}: debug-signed item label must say debug-signed`);
      const a = i.ownerApproval;
      assert.ok(a && typeof a.approvedBy === "string" && a.approvedBy.trim(),
        `${i.id}: debug-signed tester item lacks recorded owner approval (approvedBy)`);
      assert.ok(a && !Number.isNaN(Date.parse(a.approvedAt ?? "")),
        `${i.id}: debug-signed tester item lacks recorded owner approval date`);
      assert.ok(a && typeof a.scope === "string" && a.scope.trim(),
        `${i.id}: debug-signed tester item lacks recorded owner approval scope`);
      assert.ok(!claimsRelease(i),
        `${i.id}: debug-signed tester item must never claim stable/production/release/Play status`);
    }
  }
  return m;
}

const m = JSON.parse(readFileSync("assets/distribution-manifest.json", "utf8"));
validateDistribution(m);

// Negative fixtures: each mutation of a published debug item must fail.
const debugItem = m.items.find((i) => i.status === "published" && isDebug(i));
let negativeFixtures = 0;
if (debugItem) {
  const mutations = [
    ["approval removed", (i) => { delete i.ownerApproval; }],
    ["approval approver blank", (i) => { i.ownerApproval.approvedBy = " "; }],
    ["approval date invalid", (i) => { i.ownerApproval.approvedAt = "soon"; }],
    ["approval scope removed", (i) => { delete i.ownerApproval.scope; }],
    ["expiry removed", (i) => { i.expiresAt = null; }],
    ["expiry in the past", (i) => { i.expiresAt = "2020-01-01T00:00:00.000Z"; }],
    ["hash removed", (i) => { i.sha256 = null; }],
    ["hash malformed", (i) => { i.sha256 = "abc123"; }],
    ["size removed", (i) => { i.sizeBytes = null; }],
    ["label removed", (i) => { delete i.label; }],
    ["label drops debug-signed", (i) => { i.label = "Tester build"; }],
    ["channel claims stable", (i) => { i.channel = "stable"; }],
    ["notes claim release build", (i) => { i.notes = "Stable release build for Google Play."; }],
    ["signing undeclared", (i) => { delete i.signing; }],
  ];
  for (const [name, mutate] of mutations) {
    const fixture = JSON.parse(JSON.stringify(m));
    mutate(fixture.items.find((i) => i.id === debugItem.id));
    assert.throws(() => validateDistribution(fixture), undefined,
      `negative fixture must fail: ${name}`);
    negativeFixtures++;
  }
}

// Public surface: no private repo/artifact links, no duplicate
// account/settings/payment UI, no retired eu.org domain, no Cards listing.
const files = ["index.html", "privacy.html", "support.html", "assets/app.js",
  "assets/catalogue.json", "assets/distribution-manifest.json",
  "v1/index.html", "v1/releases.json", "v1/releases.js"];
for (const f of files) {
  const s = readFileSync(f, "utf8");
  assert.ok(!/github\.com\/platinumsoundz\/(?!SmartHub-Central)/.test(s), `${f} exposes private repo link`);
  assert.ok(!/github\.com\/[^"']*(actions\/runs|artifacts)/.test(s), `${f} exposes private artifact link`);
  assert.ok(!/quick-settings|morality-standing/.test(s), `${f} duplicates app/settings surface`);
  assert.ok(!/eu\.org/i.test(s), `${f} references the retired eu.org domain`);
  assert.ok(!/cards\s*(&|and)\s*puzzles|cardsnpuzzles/i.test(s), `${f} lists Cards & Puzzles`);
}
const idx = readFileSync("index.html", "utf8");
for (const href of ["privacy.html", "support.html", "#downloads"]) assert.ok(idx.includes(href), `missing ${href}`);
assert.ok(idx.includes('id="distribution-list"'), "index.html must host the distribution list");
// Tester labelling must reach the rendered surface, not just the manifest.
const appJs = readFileSync("assets/app.js", "utf8");
assert.ok(appJs.includes("item.label") && appJs.includes("Download tester APK (debug-signed)"),
  "app.js must render the tester/debug-signed label");
assert.ok(appJs.includes("tester build expired") && appJs.includes("download no longer available"),
  "app.js must render expired tester builds as expired, not as downloads");
assert.ok(appJs.includes("item.statusLabel"), "app.js must render each item's honest statusLabel");
const v1Js = readFileSync("v1/releases.js", "utf8");
assert.ok(v1Js.includes("i.label") && v1Js.includes("Download tester APK (debug-signed)"),
  "v1/releases.js must render the tester/debug-signed label");
assert.ok(v1Js.includes("tester build expired"), "v1/releases.js must render expired tester builds as expired");
assert.ok(v1Js.includes("i.statusLabel"), "v1/releases.js must render each item's honest statusLabel");
assert.ok(!v1Js.includes("Download verified APK"), "v1 must not call a tester APK verified/release");
// Unity/Three.js equality guard on catalogue copy: Three.js supersedes the
// legacy 3D prototype only; it is not sole/final and Unity is not cancelled.
const catalogue = readFileSync("assets/catalogue.json", "utf8");
assert.ok(!/three\.js[^"]*\b(sole|only|final)\b/i.test(catalogue), "catalogue must not call Three.js sole/final");
assert.ok(!/unity[^"]*\b(cancelled|canceled|retired|dropped)\b/i.test(catalogue), "catalogue must not call Unity cancelled");
assert.match(catalogue, /equal with (the )?Unity|Unity[^"]*equal/i,
  "catalogue Three.js copy must state Unity/Three.js equality");

// Dated expiry fixture: a fully-labelled, owner-approved tester item
// is downloadable before expiry and refused at/after expiry.
{
  const { isDownloadableDistributionItem } = await import("../assets/distribution-gate.mjs");
  const item = {
    status: "published", kind: "apk", channel: "tester", signing: "debug-signed",
    debugSigned: true, label: "Tester APK (debug-signed)", version: "1.1.5",
    sizeBytes: 12345, sha256: "a".repeat(64),
    downloadUrl: "https://smarthub-central.vercel.app/downloads/tester.apk",
    expiresAt: "2026-12-23T20:58:27.715Z",
    ownerApproval: { approvedBy: "owner", approvedAt: "2026-12-16T00:00:00Z", scope: "tester" },
  };
  assert.equal(isDownloadableDistributionItem(item, Date.parse("2026-12-23T20:58:27.714Z")), true,
    "tester item must be downloadable before expiry");
  assert.equal(isDownloadableDistributionItem(item, Date.parse("2026-12-23T20:58:27.715Z")), false,
    "tester item must be refused at expiry");
  assert.equal(isDownloadableDistributionItem(item, Date.parse("2026-12-27T00:00:00Z")), false,
    "expired tester item must stay refused");
}
console.log(`distribution PASS (${m.items.length} items, ${m.items.filter((i) => i.status === "published").length} published, ${negativeFixtures} negative fixtures rejected)`);
