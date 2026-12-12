import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const config = JSON.parse(read("assets/runtime-config.json"));
const app = read("assets/app.js");
const index = read("index.html");
const headers = read("_headers");
const agents = read("AGENTS.md");

// Auth handoff: exact SmartHub origin/paths, plain links, no tokens to Central.
assert.equal(config.signInUrl, "https://smarthub-central.vercel.app/login");
assert.equal(config.registerUrl, "https://smarthub-central.vercel.app/register");
assert.ok(config.trustedOrigins.includes("https://smarthub-central.vercel.app"));
assert.ok(config.trustedOrigins.includes("https://smarthub-central-v1.pages.dev"));
for (const key of ["catalogueEndpoint", "entitlementsEndpoint", "releasesEndpoint", "updatesEndpoint"]) {
  assert.equal(config[key], null, key + " must stay null until a verified SmartHub API exists");
}
assert.match(index, /data-signin-link/);
assert.match(index, /data-register-link/);
assert.match(app, /data-register-link/);
assert.doesNotMatch(app, /access_token|refresh_token|localStorage/, "Central must never handle tokens or browser-side role state");

// Security headers for the static public site.
for (const header of ["Content-Security-Policy:", "frame-ancestors 'none'", "X-Content-Type-Options: nosniff", "X-Frame-Options: DENY", "Referrer-Policy:", "Permissions-Policy:"]) {
  assert.ok(headers.includes(header), "_headers must include " + header);
}

// Governance boundary is recorded for contributors/agents.
assert.match(agents, /never receives passwords, sessions, or/);
assert.match(agents, /smarthub-central-v1\.pages\.dev/);
assert.match(agents, /withdrawn from the catalogue on 2026-12-12/);

console.log("Central linkage checks passed: SmartHub auth handoff, headers, governance.");
