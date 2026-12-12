import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseHexTokens, relativeLuminance, contrastRatio, buildContrastAudit } from "./accessibility-contrast-audit.mjs";

const css = readFileSync(new URL("../assets/styles.css", import.meta.url), "utf8");

test("parses only six-digit opaque root colour tokens", () => {
  assert.deepEqual(parseHexTokens(":root{--bg:#08111f;--text:#f2f6fc;--line:rgba(0,0,0,.2)}"), { bg: "#08111f", text: "#f2f6fc" });
  assert.throws(() => parseHexTokens("body{color:#fff}"), /:root/);
});

test("implements WCAG relative luminance and contrast calculation", () => {
  assert.ok(Math.abs(relativeLuminance("#ffffff") - 1) < 1e-12);
  assert.ok(Math.abs(relativeLuminance("#000000")) < 1e-12);
  assert.ok(Math.abs(contrastRatio("#ffffff", "#000000") - 21) < 1e-12);
  assert.throws(() => relativeLuminance("white"), /hex/);
});

test("audits actual Central foreground/background tokens and keeps limitations explicit", () => {
  const report = buildContrastAudit(css);
  assert.equal(report.schema, "central-contrast-audit/v1");
  assert.equal(report.pairs.length, 6);
  assert.equal(report.allNormalTextPairsPass, true);
  assert.ok(report.pairs.every((pair) => pair.normalTextAA && pair.ratio >= 4.5));
  assert.ok(report.limitations.some((item) => /human review/i.test(item)));
});
