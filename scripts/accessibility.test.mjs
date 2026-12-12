import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const index = read("../index.html");
const appJs = read("../assets/app.js");
const styles = read("../assets/styles.css");
const store = read("../assets/store.css");
const v1 = read("../v1/index.html");
const v1Styles = read("../v1/styles.css");
const v1Js = read("../v1/releases.js");

function headingLevels(html) {
  return [...html.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
}

function luminance(hex) {
  const channels = [0, 2, 4].map((offset) => {
    const value = parseInt(hex.slice(1 + offset, 3 + offset), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground, background) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

test("both pages have a skip link to a focusable main landmark", () => {
  assert.match(index, /class="skip-link" href="#main"/);
  assert.match(index, /<main id="main" tabindex="-1">/);
  assert.match(v1, /class="skip-link" href="#top"/);
  assert.match(v1, /<main id="top" tabindex="-1">/);
  for (const html of [index, v1]) {
    assert.match(html, /<header[\s>]/);
    assert.match(html, /<nav[^>]+aria-label=/);
    assert.match(html, /<footer[\s>]/);
  }
});

test("heading order starts at one h1 and never skips a level", () => {
  for (const html of [index, v1]) {
    const levels = headingLevels(html);
    assert.equal(levels.filter((level) => level === 1).length, 1);
    assert.equal(levels[0], 1);
    for (let i = 1; i < levels.length; i += 1) {
      assert.ok(levels[i] <= levels[i - 1] + 1, `heading jump h${levels[i - 1]} -> h${levels[i]}`);
    }
  }
});

test("catalogue search announces a results count, not the whole grid", () => {
  assert.match(index, /id="project-results-status" role="status" aria-live="polite"/);
  assert.match(index, /id="project-search"[^>]+aria-describedby="project-results-status"/);
  assert.doesNotMatch(index, /id="project-grid"[^>]+aria-live/);
  assert.match(appJs, /public apps"\) \+ " shown\."/);
  assert.match(index, /<span class="visually-hidden">Search public apps<\/span>/);
  assert.match(index, /<span class="visually-hidden">Filter by category<\/span>/);
});

test("new-tab links are indicated visually and to assistive technology", () => {
  assert.match(appJs, /\(opens in a new tab\)/);
  assert.match(appJs, /glyph\.setAttribute\("aria-hidden", "true"\)/);
  assert.match(v1Js, /\(opens in a new tab\)/);
  const blankLinks = (v1.match(/target="_blank"/g) || []).length;
  const indications = (v1.match(/\(opens in a new tab\)/g) || []).length;
  assert.ok(blankLinks > 0);
  assert.equal(indications, blankLinks);
});

test("decorative glyphs are hidden from assistive technology", () => {
  assert.match(index, /class="pulse" aria-hidden="true"/);
  assert.equal((index.match(/class="trust-icon" aria-hidden="true"/g) || []).length, 3);
  const symbols = v1.match(/class="(?:project-symbol|apk-icon|brand-icon)[^"]*"/g) || [];
  const hiddenSymbols = v1.match(/class="(?:project-symbol|apk-icon|brand-icon)[^"]*" aria-hidden="true"/g) || [];
  assert.ok(symbols.length > 0);
  assert.equal(hiddenSymbols.length, symbols.length);
  assert.match(v1, /class="notice-icon" aria-hidden="true"/);
  assert.match(v1, /class="live-dot" aria-hidden="true"/);
});

test("focus is visible, targets are at least 44px, motion is reducible", () => {
  for (const css of [styles, v1Styles]) {
    assert.match(css, /:focus-visible\{outline:3px solid/);
    assert.match(css, /prefers-reduced-motion:reduce/);
    assert.match(css, /transform:none/);
  }
  assert.match(styles, /\.primary-nav a\{[^}]*min-height:44px/);
  assert.match(styles, /\.menu-toggle\{[^}]*min-height:44px/);
  assert.match(store, /\.store-action\{min-height:44px/);
  assert.match(v1Styles, /\.topbar nav a\{[^}]*min-height:44px/);
  assert.match(v1Styles, /\.card-link\{min-height:44px\}/);
  assert.match(v1Styles, /\.text-link\{[^}]*min-height:44px/);
  assert.match(v1Styles, /\.more-builds summary\{[^}]*min-height:44px/);
});

test("menu closes on Escape and returns focus to the toggle", () => {
  assert.match(appJs, /event\.key === "Escape"/);
  assert.match(appJs, /toggle\.focus\(\)/);
});

test("key text colours meet WCAG AA contrast (4.5:1) on their backgrounds", () => {
  const pairs = [
    ["#9aabc1", "#14253b"], // root muted on card
    ["#8195ae", "#08111f"], // root section count
    ["#8294aa", "#08111f"], // root footer
    ["#8193aa", "#0d1929"], // store footnote
    ["#8b9bb1", "#14253b"], // platform pending
    ["#081525", "#6fa8ff"], // primary button text on lightest gradient stop
    ["#9aabc0", "#12243a"], // v1 muted on card
    ["#86a3bd", "#12243a"], // v1 category
    ["#7f96b0", "#12243a"], // v1 apk meta (lowest measured pair)
    ["#8298b2", "#07111f"], // v1 brand small print
  ];
  for (const [foreground, background] of pairs) {
    assert.ok(contrast(foreground, background) >= 4.5, `${foreground} on ${background} is ${contrast(foreground, background).toFixed(2)}:1`);
  }
});

test("no inline scripts, styles or event handlers (CSP-safe)", () => {
  for (const html of [index, v1]) {
    assert.doesNotMatch(html, /<script(?![^>]+src=)/);
    assert.doesNotMatch(html, /\sstyle="/);
    assert.doesNotMatch(html, /\son\w+="/);
  }
});

test("release and update content is not a live region; summaries announce instead", () => {
  for (const id of ["release-grid", "updates-list", "installed-apps", "public-catalogue-note"]) {
    assert.doesNotMatch(index, new RegExp(`id="${id}"[^>]*(aria-live|role="status")`), id);
  }
  assert.match(index, /id="release-status" role="status" aria-live="polite"/);
  assert.match(index, /id="updates-status" role="status" aria-live="polite"/);
  assert.match(appJs, /setStatus\("release-status", "No approved public releases listed yet\."\)/);
  assert.match(appJs, /" downloads"\) \+ " available\."/);
  assert.match(index, /data-release-channel="stable" aria-pressed="false"/);
  assert.match(index, /role="group" aria-label="Filter releases by channel"/);
  assert.match(appJs, /setStatus\("updates-status", "Project updates are not connected yet\."\)/);
  assert.match(appJs, /" project updates"\) \+ " listed\."/);
});

test("load errors announce concisely, not full section contents", () => {
  assert.match(appJs, /setStatus\("release-status", "Approved release information is temporarily unavailable\."\)/);
  assert.match(appJs, /setStatus\("updates-status", "Project updates are temporarily unavailable\."\)/);
  assert.match(appJs, /The public catalogue could not be loaded/);
  assert.doesNotMatch(appJs, /notice\(/);
  assert.doesNotMatch(appJs, /No project access or release availability has been assumed/);
  for (const match of appJs.matchAll(/notice\("([^"]+)"\)/g)) {
    assert.ok(match[1].length <= 90, `notice too long: ${match[1]}`);
  }
});

test("primary buttons and footer links retain 44px targets and bottom scroll padding", () => {
  assert.ok(styles.includes('.button{display:inline-flex;align-items:center;gap:14px;min-height:44px;'));
  assert.ok(styles.includes('.site-footer a{display:inline-flex;align-items:center;min-height:44px}'));
  assert.ok(styles.includes('html{scroll-behavior:smooth;scroll-padding-bottom:140px}'));
});
