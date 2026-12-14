import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const config = JSON.parse(read("assets/runtime-config.json"));
const app = read("assets/app.js");
const index = read("index.html");
const headers = read("_headers");
const agents = read("AGENTS.md");

// Anonymous-only public runtime: no auth URLs, remote API endpoints or
// credentialed fetches may be configured or used by Central.
assert.deepEqual(Object.keys(config).sort(), ["environment", "trustedOrigins"]);
assert.equal(config.environment, "anonymous-public-catalogue");
assert.ok(config.trustedOrigins.includes("https://smarthub-project-launchpad.vercel.app"));
assert.match(app, /credentials:\s*["']omit["']/);
assert.doesNotMatch(app, /credentials:\s*["']include|entitlementsEndpoint|signInUrl|registerUrl|access_token|refresh_token|localStorage/);
assert.doesNotMatch(index, /data-signin-link|data-register-link|id=["']account["']|SmartHub sign-in|Create account/i);

// Security headers for the static public site.
for (const header of ["Content-Security-Policy:", "frame-ancestors 'none'", "X-Content-Type-Options: nosniff", "X-Frame-Options: DENY", "Referrer-Policy:", "Permissions-Policy:"]) {
  assert.ok(headers.includes(header), "_headers must include " + header);
}

// Governance boundary is recorded for contributors/agents.
assert.match(agents, /never implements authentication, registration, login handoff, sessions, tokens, account data/);
assert.match(agents, /smarthub-project-launchpad\.vercel\.app/);
assert.match(agents, /No new Sanctuary APK\/binary may be added without approval/);

console.log("Central linkage checks passed: anonymous public boundary, headers, governance.");
