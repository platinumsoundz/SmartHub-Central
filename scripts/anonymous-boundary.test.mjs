import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../index.html");
const app = read("../assets/app.js");
const runtime = JSON.parse(read("../assets/runtime-config.json"));
const catalogue = JSON.parse(read("../assets/catalogue.json"));
const manifest = JSON.parse(read("../assets/central-catalogue-manifest.json"));

test("Central runtime is anonymous and sends no browser credentials", () => {
  assert.match(app, /credentials:\s*["']omit["']/);
  assert.doesNotMatch(app, /credentials:\s*["']include["']/);
  assert.doesNotMatch(app, /entitlementsEndpoint|signInUrl|registerUrl|accessToken|refreshToken/);
  assert.deepEqual(Object.keys(runtime).sort(), ["environment", "trustedOrigins"]);
  assert.equal(runtime.environment, "anonymous-public-catalogue");
});

test("Central presentation contains no sign-in, registration or account panel", () => {
  assert.doesNotMatch(html, /data-signin-link|data-register-link|id=["']account["']|YOUR ECOSYSTEM ACCOUNT|SmartHub sign-in|Create account/i);
  assert.doesNotMatch(html, /One identity|SmartHub accounts|what your account is allowed to access/i);
});

test("public catalogue projection carries no account or entitlement fields", () => {
  assert.equal(catalogue.authoritative, false);
  assert.equal(catalogue.publicScope.status, "public-only");
  assert.ok(catalogue.projects.every((p) => !("accessTier" in p)));
  assert.ok(manifest.projects.every((p) => !("accessTier" in p)));
  assert.doesNotMatch(JSON.stringify(catalogue), /entitlementsEndpoint|accessToken|refreshToken|accountId|userId/);
});

test("pending releases remain no-download and contain no invented integrity data", () => {
  const release = JSON.parse(read("../assets/release-manifest.json"));
  assert.ok(release.entries.filter((e) => e.status === "pending").every((e) =>
    e.downloadUrl === null && e.sha256 === null && e.signingCertificateSha256 === null
  ));
});
