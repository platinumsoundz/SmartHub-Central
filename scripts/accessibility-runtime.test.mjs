import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../index.html");
const app = read("../assets/app.js");
const styles = read("../assets/styles.css");
const store = read("../assets/store.css");

test("narrow viewport layouts reflow catalogue and navigation without fixed-width overflow contracts", () => {
  assert.match(styles, /@media\(max-width:900px\)/);
  assert.match(styles, /@media\(max-width:680px\)/);
  assert.match(styles, /\.project-grid\{grid-template-columns:1fr\}/);
  assert.match(styles, /\.hero\{grid-template-columns:1fr/);
  assert.match(styles, /\.download-band\{grid-template-columns:1fr/);
  assert.match(html, /name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/);
});

test("keyboard navigation exposes a skip link, named navigation and operable menu state", () => {
  assert.match(html, /class="skip-link" href="#main"/);
  assert.match(html, /<main id="main" tabindex="-1">/);
  assert.match(html, /<nav id="primary-nav" class="primary-nav" aria-label="Main navigation">/);
  assert.match(html, /<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav">Menu<\/button>/);
  assert.match(app, /event\.key === "Escape"/);
  assert.match(app, /toggle\.focus\(\)/);
});

test("dynamic external links use safe new-tab relations and accessible announcements", () => {
  assert.match(app, /link\.target = "_blank"/);
  assert.match(app, /link\.rel = "noopener noreferrer"/);
  assert.match(app, /\(opens in a new tab\)/);
  assert.match(app, /glyph\.setAttribute\("aria-hidden", "true"\)/);
});

test("interactive controls have visible focus and minimum target sizes", () => {
  assert.match(styles, /:focus-visible\{outline:3px solid/);
  assert.match(styles, /\.primary-nav a\{[^}]*min-height:44px/);
  assert.match(styles, /\.menu-toggle\{[^}]*min-width:44px;min-height:44px/);
  assert.match(store, /\.store-action\{min-height:44px/);
  assert.match(styles, /prefers-reduced-motion:reduce/);
});

test("search, filtering and asynchronous status have accessible labels and concise announcements", () => {
  for (const id of ["project-search", "project-category", "project-sort"]) {
    assert.match(html, new RegExp("id=\"" + id + "\""));
  }
  assert.match(html, /<span class="visually-hidden">Search public apps<\/span>/);
  assert.match(html, /<span class="visually-hidden">Filter by category<\/span>/);
  assert.match(html, /id="project-results-status" role="status" aria-live="polite"/);
  assert.match(html, /id="release-status" role="status" aria-live="polite"/);
  assert.match(html, /id="updates-status" role="status" aria-live="polite"/);
  assert.doesNotMatch(html, /id="project-grid"[^>]+aria-live/);
});

test("public pending downloads remain unavailable in the rendered catalogue", () => {
  assert.match(app, /Download pending verification/);
  assert.match(app, /if \(published\)/);
  assert.match(app, /entry\.downloadUrl/);
});
