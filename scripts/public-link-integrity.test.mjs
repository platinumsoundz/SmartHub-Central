import test from "node:test";
import assert from "node:assert/strict";
import { validatePublicProjectLinks } from "./public-link-integrity.mjs";

const origins = ["https://smarthub-central-v1.pages.dev", "https://guild-world.vercel.app"];
const project = (overrides = {}) => ({
  id: "guild",
  web: {
    url: "https://guild-world.vercel.app",
    label: "Test Guild preview",
    status: "preview",
    launchMode: "external",
    embedAllowed: false,
    preview: true,
    ...overrides,
  },
});

test("public preview links require exact HTTPS origin and explicit external preview labelling", () => {
  assert.equal(validatePublicProjectLinks([project()], origins), true);
});
test("untrusted, HTTP and credential-bearing origins fail closed", () => {
  assert.throws(() => validatePublicProjectLinks([project({ url: "https://evil.example/" })], origins), /origin must exactly match/);
  assert.throws(() => validatePublicProjectLinks([project({ url: "http://guild-world.vercel.app" })], origins), /HTTPS/);
  assert.throws(() => validatePublicProjectLinks([project({ url: "https://user:pass@guild-world.vercel.app" })], origins), /credentials/);
});
test("preview destinations cannot masquerade as canonical verified links", () => {
  assert.throws(() => validatePublicProjectLinks([project({ preview: false })], origins), /preview must be explicitly labelled/);
  assert.throws(() => validatePublicProjectLinks([project({ label: "Open Guild" })], origins), /label must say preview/);
  assert.throws(() => validatePublicProjectLinks([project({ launchMode: "embedded" })], origins), /launch externally/);
  assert.throws(() => validatePublicProjectLinks([project({ embedAllowed: true })], origins), /must not be embeddable/);
});
test("verified destinations must not carry preview flags", () => {
  const verified = project({ status: "verified", label: "Open public project", preview: false, url: "https://smarthub-central-v1.pages.dev" });
  assert.equal(validatePublicProjectLinks([verified], origins), true);
});
