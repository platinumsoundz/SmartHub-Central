import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export function parseHexTokens(css) {
  const root = css.match(/:root\s*\{([^}]*)\}/);
  if (!root) throw new Error("CSS :root custom-property block is missing");
  const tokens = {};
  for (const match of root[1].matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-f]{6})(?=\s*;)/gi)) {
    tokens[match[1]] = match[2].toLowerCase();
  }
  return tokens;
}

function linearChannel(value) {
  const channel = value / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new TypeError("Expected a six-digit hex colour");
  const channels = [1, 3, 5].map((index) => linearChannel(Number.parseInt(hex.slice(index, index + 2), 16)));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

export function contrastRatio(foreground, background) {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function buildContrastAudit(css) {
  const tokens = parseHexTokens(css);
  const pairs = [
    ["text", "bg"], ["text", "panel"],
    ["muted", "bg"], ["muted", "panel"],
    ["blue", "bg"], ["cyan", "bg"],
  ];
  const results = pairs.map(([foreground, background]) => {
    assert.ok(tokens[foreground], `Missing --${foreground} colour token`);
    assert.ok(tokens[background], `Missing --${background} colour token`);
    const ratio = contrastRatio(tokens[foreground], tokens[background]);
    return {
      foreground: `--${foreground}`, foregroundHex: tokens[foreground],
      background: `--${background}`, backgroundHex: tokens[background],
      ratio: Number(ratio.toFixed(2)),
      normalTextAA: ratio >= 4.5,
      largeTextAA: ratio >= 3,
    };
  });
  return {
    schema: "central-contrast-audit/v1",
    method: "WCAG 2.x relative luminance and contrast ratio",
    source: "assets/styles.css :root custom properties",
    scope: "opaque six-digit hex token pairs only",
    pairs: results,
    allNormalTextPairsPass: results.every((pair) => pair.normalTextAA),
    limitations: [
      "Does not inspect gradients, alpha colours, images, hover/focus/disabled states or rendered compositing.",
      "Does not prove font size/weight, keyboard access, screen-reader behaviour or full WCAG conformance.",
      "Human review and responsive browser/device checks remain required.",
    ],
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const css = readFileSync(new URL("../assets/styles.css", import.meta.url), "utf8");
  const report = buildContrastAudit(css);
  console.log(JSON.stringify(report, null, 2));
  if (!report.allNormalTextPairsPass) process.exitCode = 1;
}
