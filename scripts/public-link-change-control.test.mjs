import test from "node:test";
import assert from "node:assert/strict";
import { buildPublicLinkChangeProposal } from "./public-link-change-control.mjs";

const central = "https://smarthub-central-v1.pages.dev";
const guild = "https://guild-world.vercel.app";
const review = {
  reviewer: "Muse reviewer",
  reason: "Confirm this exact public preview origin for an owner-reviewed listing.",
  issueUrl: "https://github.com/platinumsoundz/SmartHub-Central/issues/44",
  reviewedAt: "2026-12-12T12:00:00.000Z",
  approved: true,
};
const input = { currentOrigins: [central], add: [guild], review, now: Date.parse("2026-12-12T13:00:00.000Z") };

test("creates deterministic offline proposal for a reviewed exact-origin addition", () => {
  const a = buildPublicLinkChangeProposal(input);
  assert.deepEqual(a, buildPublicLinkChangeProposal(input));
  assert.equal(a.state, "ready-for-owner-approval");
  assert.deepEqual(a.proposedOrigins, [central, guild].sort());
  assert.equal(a.networkRequestsPerformed, false);
  assert.equal(a.runtimeConfigWritten, false);
});

test("blocks missing or unapproved review evidence", () => {
  assert.equal(buildPublicLinkChangeProposal({ ...input, review: null }).state, "blocked");
  assert.ok(buildPublicLinkChangeProposal({ ...input, review: { ...review, approved: false } }).blockers.some((x) => /explicitly approve/.test(x)));
  assert.ok(buildPublicLinkChangeProposal({ ...input, review: { ...review, issueUrl: "https://example.invalid/44" } }).blockers.some((x) => /Central issue URL/.test(x)));
});

test("rejects non-origin, HTTP, credential-bearing and malformed allow-list values", () => {
  for (const value of ["http://example.com", "https://user:pass@example.com", "https://example.com/path", "https://example.com?x=1", "https://example.com#x", "not a url"]) {
    assert.throws(() => buildPublicLinkChangeProposal({ ...input, add: [value] }));
  }
});

test("canonical Central origin cannot be removed and duplicate changes fail closed", () => {
  const removeCanonical = buildPublicLinkChangeProposal({ ...input, add: [], remove: [central] });
  assert.equal(removeCanonical.state, "blocked");
  assert.ok(removeCanonical.blockers.some((x) => /cannot be removed/.test(x)));
  const duplicate = buildPublicLinkChangeProposal({ ...input, add: [guild, guild] });
  assert.equal(duplicate.state, "blocked");
  assert.ok(duplicate.blockers.some((x) => /duplicate origin/.test(x)));
});

test("rejects future review timestamps and removals absent from the current list", () => {
  assert.ok(buildPublicLinkChangeProposal({ ...input, review: { ...review, reviewedAt: "2027-01-01T00:00:00.000Z" } }).blockers.some((x) => /future/.test(x)));
  assert.ok(buildPublicLinkChangeProposal({ ...input, add: [], remove: [guild] }).blockers.some((x) => /does not exist/.test(x)));
});

test("mutation: invalid proposal clock, extra review fields and impossible review dates block readiness", () => {
  assert.ok(buildPublicLinkChangeProposal({ ...input, now: Number.NaN }).blockers.some((x) => /finite timestamp/.test(x)));
  assert.ok(buildPublicLinkChangeProposal({ ...input, review: { ...review, internal: true } }).blockers.some((x) => /exactly reviewer/.test(x)));
  assert.ok(buildPublicLinkChangeProposal({ ...input, review: { ...review, reviewedAt: "2026-02-30T12:00:00Z" } }).blockers.some((x) => /real RFC3339/.test(x)));
});
