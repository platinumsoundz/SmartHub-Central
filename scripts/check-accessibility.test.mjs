import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { auditAccessibility, contrastRatio } from "./check-accessibility.mjs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const base = {
  "index.html": read("index.html"),
  "v1/index.html": read("v1/index.html"),
  "assets/app.js": read("assets/app.js"),
  "v1/releases.js": read("v1/releases.js"),
  "assets/styles.css": read("assets/styles.css"),
  "assets/store.css": read("assets/store.css"),
  "v1/styles.css": read("v1/styles.css"),
};
const mutate = (path, before, after) => {
  const next = { ...base };
  assert.ok(next[path].includes(before), "mutation fixture must match " + path);
  next[path] = next[path].replace(before, after);
  return next;
};

test("WCAG contrast calculation uses known reference vectors", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.ok(Math.abs(contrastRatio("#777777", "#ffffff") - 4.478) < 0.01);
  assert.ok(contrastRatio("#777777", "#ffffff") < 4.5);
});

test("current root and V1 source satisfy the automated source assertions", () => {
  assert.deepEqual(auditAccessibility(base), []);
});

test("mutation: missing document language fails closed", () => {
  const errors = auditAccessibility(mutate("index.html", '<html lang="en">', "<html>"));
  assert.ok(errors.some((error) => error.includes("lang attribute")));
});

test("mutation: image without alt fails closed", () => {
  const errors = auditAccessibility(mutate("index.html", "</body>", '<img src="decorative.svg"></body>'));
  assert.ok(errors.some((error) => error.includes("every <img> needs an alt")));
});

test("mutation: unnamed interactive element fails closed", () => {
  const errors = auditAccessibility(mutate("index.html", "</body>", "<button></button></body>"));
  assert.ok(errors.some((error) => error.includes("unnamed interactive element")));
});

test("mutation: skipped heading level fails closed", () => {
  const errors = auditAccessibility(mutate("index.html", "<h2 id=\"projects-heading\">Apps & projects</h2>", "<h3 id=\"projects-heading\">Apps & projects</h3>"));
  assert.ok(errors.some((error) => error.includes("heading order skips")));
});

test("mutation: missing visible focus styling fails closed", () => {
  // Strip every :focus-visible outline (base + forced-colors block),
  // not just the first, or the surviving rule satisfies the audit.
  const sources = mutate("assets/styles.css", ":focus-visible{outline:3px solid var(--cyan);outline-offset:3px;border-radius:4px}", ":focus-visible{outline:none}");
  sources["assets/styles.css"] = sources["assets/styles.css"]
    .replace(":focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}", ":focus-visible{outline:none}")
    .replace(":focus-visible{outline:3px solid currentColor;outline-offset:2px}", ":focus-visible{outline:none}");
  const errors = auditAccessibility(sources);
  assert.ok(errors.some((error) => error.includes("visible :focus-visible outline is missing")));
});

test("mutation: low-contrast foreground token fails closed with computed ratio", () => {
  const errors = auditAccessibility(mutate("assets/styles.css", "--muted:#9aabc1", "--muted:#101d30"));
  assert.ok(errors.some((error) => error.includes("--muted on --bg") && error.includes("requires 4.5:1")));
});

test("mutation: low-contrast panel surface token fails closed", () => {
  const errors = auditAccessibility(mutate("assets/styles.css", "--panel:#101d30", "--panel:#9aabc1"));
  assert.ok(errors.some((error) => error.includes("--muted on --panel") && error.includes("requires 4.5:1")));
});

test("mutation: missing responsive viewport fails closed", () => {
  const errors = auditAccessibility(mutate("v1/index.html", '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">', ""));
  assert.ok(errors.some((error) => error.includes("meta viewport is missing")));
});
