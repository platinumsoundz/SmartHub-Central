// Slice C: Central public persistence boundary — user story/unlock
// state is refused here; public snapshots are exactly-once/conflict-safe.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CENTRAL_PERSISTENCE, classifyPersistenceRequest, parsePublicSnapshot,
  decidePublicSnapshot,
} from "../assets/public-persistence-contract.mjs";

const sha = (c) => c.repeat(64);
const snap = (revision, c = "a", domain = "catalogue") =>
  ({ domain, revision, checksumSha256: sha(c), generatedAt: 1000 });

test("Central stores no user state and uses no browser storage", () => {
  assert.equal(CENTRAL_PERSISTENCE.storesUserState, false);
  assert.equal(CENTRAL_PERSISTENCE.browserStorage, false);
  assert.equal(CENTRAL_PERSISTENCE.database, null);
  assert.equal(CENTRAL_PERSISTENCE.credentials, "omit");
  const src = readFileSync(
    new URL("../assets/public-persistence-contract.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|document\.cookie/);
});

test("story progress, unlocks and account state are refused with an owner", () => {
  for (const domain of ["story-progress", "unlock", "save", "account",
    "profile", "achievement", "entitlement", "payment", "morality"]) {
    const r = classifyPersistenceRequest(domain);
    assert.equal(r.allowed, false, domain);
    assert.equal(r.reason, "user_state_not_on_central", domain);
    assert.equal(r.owner, "smarthub", domain);
    assert.equal(r.storesUserState, false, domain);
  }
  for (const domain of ["catalogue", "release-manifest", "public-docs"]) {
    assert.equal(classifyPersistenceRequest(domain).allowed, true, domain);
  }
  assert.equal(classifyPersistenceRequest("mystery").allowed, false);
  assert.equal(classifyPersistenceRequest(null).allowed, false);
});

test("snapshot freshness: duplicate no-op, newer accepts, older refused", () => {
  assert.equal(decidePublicSnapshot(null, snap(1)).outcome, "accept_first");
  assert.equal(decidePublicSnapshot(snap(1), snap(1)).outcome, "duplicate_noop");
  const newer = decidePublicSnapshot(snap(1), snap(2, "b"));
  assert.equal(newer.outcome, "accept_newer");
  assert.equal(newer.snapshot.revision, 2);
  const older = decidePublicSnapshot(snap(2, "b"), snap(1));
  assert.equal(older.outcome, "refused_older");
  assert.equal(older.snapshot.revision, 2, "catalogue never rewinds");
});

test("same-revision divergence is a conflict keeping the current snapshot", () => {
  const r = decidePublicSnapshot(snap(3, "a"), snap(3, "b"));
  assert.equal(r.outcome, "conflict_needs_review");
  assert.equal(r.keepCurrent, true);
  assert.equal(r.snapshot.checksumSha256, sha("a"));
});

test("account/token/paid fields reject a snapshot whole", () => {
  for (const patch of [{ accountId: "x" }, { accessToken: "x" },
    { paidBalance: 5 }, { nested: { email: "x@example.invalid" } }]) {
    assert.equal(parsePublicSnapshot({ ...snap(1), ...patch }), null);
    assert.equal(decidePublicSnapshot(null, { ...snap(1), ...patch }).outcome,
      "rejected_invalid");
  }
  assert.equal(parsePublicSnapshot(snap(1, "z")), null, "checksum must be sha256 hex");
  assert.equal(parsePublicSnapshot({ ...snap(1), revision: -1 }), null);
  assert.equal(decidePublicSnapshot(snap(1), snap(2, "b", "release-manifest")).outcome,
    "rejected_domain_mismatch");
});
