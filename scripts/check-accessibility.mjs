import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const SOURCES = {
  "index.html": read("index.html"),
  "v1/index.html": read("v1/index.html"),
  "assets/app.js": read("assets/app.js"),
  "v1/releases.js": read("v1/releases.js"),
  "assets/styles.css": read("assets/styles.css"),
  "assets/store.css": read("assets/store.css"),
  "v1/styles.css": read("v1/styles.css"),
};

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const INTERACTIVE = new Set(["a", "button", "input", "select", "textarea", "summary"]);
const FOREGROUND_TOKENS = ["text", "muted", "blue", "cyan", "green", "amber"];
const BACKGROUND_TOKENS = ["bg", "panel", "panel2"];

function parseAttributes(source) {
  const attributes = {};
  const pattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const match of source.matchAll(pattern)) {
    const key = match[1].toLowerCase();
    if (key) attributes[key] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return attributes;
}

function parseMarkup(html) {
  const root = { tag: "#root", attrs: {}, text: "", children: [], parent: null };
  const stack = [root];
  const ids = new Map();
  const tokenPattern = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/g;
  for (const token of html.match(tokenPattern) ?? []) {
    if (token.startsWith("<!--")) continue;
    if (token.startsWith("</")) {
      const tag = token.match(/^<\/\s*([\w-]+)/)?.[1]?.toLowerCase();
      if (!tag) continue;
      for (let i = stack.length - 1; i > 0; i -= 1) {
        if (stack[i].tag === tag) { stack.length = i; break; }
      }
      continue;
    }
    if (token.startsWith("<")) {
      const match = token.match(/^<\s*([\w-]+)([\s\S]*?)\/?\s*>$/);
      if (!match) continue;
      const tag = match[1].toLowerCase();
      const node = { tag, attrs: parseAttributes(match[2]), text: "", children: [], parent: stack.at(-1) };
      stack.at(-1).children.push(node);
      if (node.attrs.id) {
        if (ids.has(node.attrs.id)) ids.set(node.attrs.id, null);
        else ids.set(node.attrs.id, node);
      }
      if (!VOID.has(tag) && !/\/\s*>$/.test(token)) stack.push(node);
      continue;
    }
    const value = token.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">");
    if (!stack.some((node) => node.attrs?.["aria-hidden"] === "true" || "hidden" in (node.attrs ?? {}))) {
      for (const node of stack) node.text += value;
    }
  }
  return { root, ids };
}

function allNodes(node) {
  return [node, ...node.children.flatMap(allNodes)];
}

function nameFor(node, ids, nodes) {
  const ariaLabel = node.attrs["aria-label"]?.trim();
  if (ariaLabel) return ariaLabel;
  const labelledBy = node.attrs["aria-labelledby"]?.trim();
  if (labelledBy) {
    const parts = labelledBy.split(/\s+/).map((id) => ids.get(id)?.text.trim() ?? "");
    if (parts.every(Boolean)) return parts.join(" ");
  }
  if (node.text.trim()) return node.text.trim();
  if (node.tag === "input" || node.tag === "select" || node.tag === "textarea") {
    const id = node.attrs.id;
    const explicit = id && nodes.find((candidate) =>
      candidate.tag === "label" && candidate.attrs.for === id);
    if (explicit?.text.trim()) return explicit.text.trim();
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (parent.tag === "label" && parent.text.trim()) return parent.text.trim();
    }
  }
  return "";
}

function parseHex(value) {
  const match = value.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i);
  if (!match) return null;
  const raw = match[1].length === 3 ? [...match[1]].map((x) => x + x).join("") : match[1];
  return [0, 2, 4].map((offset) => parseInt(raw.slice(offset, offset + 2), 16) / 255);
}

function luminance(rgb) {
  const linear = rgb.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastRatio(foreground, background) {
  const fg = parseHex(foreground);
  const bg = parseHex(background);
  if (!fg || !bg) throw new Error("Contrast inputs must be #RGB or #RRGGBB values.");
  const values = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function rootTokens(css) {
  const match = css.match(/:root\s*\{([^}]*)\}/);
  if (!match) return null;
  const tokens = {};
  for (const item of match[1].split(";")) {
    const pair = item.match(/^\s*--([\w-]+)\s*:\s*(.*?)\s*$/);
    if (pair) tokens[pair[1]] = pair[2];
  }
  return tokens;
}

function add(errors, condition, message) {
  if (!condition) errors.push(message);
}

export function auditAccessibility(sources) {
  const errors = [];
  const pages = ["index.html", "v1/index.html"];
  const stylesheets = ["assets/styles.css", "assets/store.css", "v1/styles.css"];

  for (const page of pages) {
    const html = sources[page];
    add(errors, typeof html === "string", page + ": source is missing.");
    if (typeof html !== "string") continue;
    const { root, ids } = parseMarkup(html);
    const nodes = allNodes(root);
    const htmlNode = nodes.find((node) => node.tag === "html");
    add(errors, Boolean(htmlNode?.attrs.lang?.trim()), page + ": <html> must declare a non-empty lang attribute (WCAG 3.1.1).");
    add(errors, /<meta\s+[^>]*name=["']viewport["'][^>]*content=["'][^"']*width=device-width/i.test(html),
      page + ": responsive meta viewport is missing or incomplete (WCAG 1.4.10).");
    // Safe-area parity (2026-12-16): env(safe-area-inset-*) padding
    // is dead code on notched iPhones without viewport-fit=cover,
    // and zoom must never be locked to get it.
    add(errors, /<meta\s+[^>]*name=["']viewport["'][^>]*content=["'][^"']*viewport-fit=cover/i.test(html),
      page + ": viewport-fit=cover missing; safe-area insets resolve to 0.");
    add(errors, !/maximum-scale|user-scalable\s*=\s*(no|0)/i.test(html),
      page + ": viewport must not lock pinch zoom.");

    for (const node of nodes) {
      if (node.tag === "img") add(errors, Object.hasOwn(node.attrs, "alt"),
        page + ": every <img> needs an alt attribute (empty is allowed only for decorative images; WCAG 1.1.1).");
      const role = node.attrs.role?.toLowerCase();
      const isInteractive = (INTERACTIVE.has(node.tag) && !(node.tag === "input" && node.attrs.type === "hidden")) ||
        ["button", "link", "checkbox", "switch", "tab", "menuitem"].includes(role) ||
        Object.hasOwn(node.attrs, "contenteditable");
      if (isInteractive) add(errors, Boolean(nameFor(node, ids, nodes)),
        page + ": unnamed interactive element <" + node.tag + "> (WCAG 4.1.2; use text, aria-label or aria-labelledby).");
      if (node.attrs["aria-labelledby"]) {
        for (const id of node.attrs["aria-labelledby"].trim().split(/\s+/)) {
          add(errors, Boolean(ids.get(id)), page + ": aria-labelledby references missing or duplicate id #" + id + ".");
        }
      }
    }

    const headings = nodes.filter((node) => /^h[1-6]$/.test(node.tag)).map((node) => Number(node.tag[1]));
    add(errors, headings.length > 0 && headings[0] === 1 && headings.filter((level) => level === 1).length === 1,
      page + ": static heading outline must start with exactly one h1.");
    for (let index = 1; index < headings.length; index += 1) {
      add(errors, headings[index] <= headings[index - 1] + 1,
        page + ": static heading order skips from h" + headings[index - 1] + " to h" + headings[index] + ".");
    }
  }

  for (const cssPath of stylesheets) {
    const css = sources[cssPath];
    add(errors, typeof css === "string", cssPath + ": stylesheet source is missing.");
    if (typeof css !== "string") continue;
    add(errors, /:focus-visible\s*\{[^}]*outline\s*:\s*(?!none\b)[^;}]+/i.test(css),
      cssPath + ": visible :focus-visible outline is missing (WCAG 2.4.7).");
    const breakpoints = [...css.matchAll(/@media\s*\([^)]*(?:max|min)-width\s*:\s*\d+(?:\.\d+)?(?:px|em|rem)/gi)];
    add(errors, breakpoints.length > 0, cssPath + ": responsive width breakpoint is missing (WCAG 1.4.10).");

    if (cssPath === "assets/store.css") continue; // Tokens are defined in the root stylesheet loaded before this layer.
    const tokens = rootTokens(css);
    add(errors, Boolean(tokens), cssPath + ": missing :root custom-property tokens.");
    if (!tokens) continue;
    const foregrounds = FOREGROUND_TOKENS.filter((name) =>
      tokens[name] && new RegExp("var\\(\\s*--" + name + "\\s*\\)").test(css));
    const backgrounds = BACKGROUND_TOKENS.filter((name) => tokens[name]); // Audit every declared surface token, including currently unused aliases.
    add(errors, foregrounds.length > 0, cssPath + ": no supported foreground colour tokens are used in CSS.");
    add(errors, backgrounds.length > 0, cssPath + ": no supported background colour tokens are used in CSS.");
    for (const foreground of foregrounds) {
      const fg = parseHex(tokens[foreground]);
      add(errors, Boolean(fg), cssPath + ": --" + foreground + " must be a literal #RGB or #RRGGBB colour.");
      if (!fg) continue;
      for (const background of backgrounds) {
        const bg = parseHex(tokens[background]);
        add(errors, Boolean(bg), cssPath + ": --" + background + " must be a literal #RGB or #RRGGBB colour.");
        if (!bg) continue;
        const ratio = contrastRatio(tokens[foreground], tokens[background]);
        add(errors, ratio >= 4.5,
          cssPath + ": --" + foreground + " on --" + background + " is " + ratio.toFixed(2) + ":1; normal text requires 4.5:1 (WCAG 1.4.3).");
        add(errors, ratio >= 3,
          cssPath + ": --" + foreground + " on --" + background + " is " + ratio.toFixed(2) + ":1; large text/UI contrast requires 3:1 (WCAG 1.4.3/1.4.11).");
      }
    }
  }

  add(errors, /element\("a",\s*className\s*\|\|\s*"store-action",\s*label\)/.test(sources["assets/app.js"]),
    "assets/app.js: generated catalogue links must receive their visible label text (WCAG 4.1.2).");
  add(errors, /make\('a',\s*'button primary',\s*'Download verified APK\s*'\)/.test(sources["v1/releases.js"]),
    "v1/releases.js: generated release link must receive visible label text (WCAG 4.1.2).");
  for (const [path, js] of [["assets/app.js", sources["assets/app.js"]], ["v1/releases.js", sources["v1/releases.js"]]]) {
    add(errors, !/createElement\(\s*["']img["']\s*\)|(?:element|make)\(\s*["']img["']/.test(js),
      path + ": dynamic images require an explicit alt-text audit before this check can pass (WCAG 1.1.1).");
  }
  return errors;
}

export function runAccessibilityCheck(sources = SOURCES) {
  const errors = auditAccessibility(sources);
  if (errors.length) {
    console.error("Accessibility source check FAILED:");
    for (const error of errors) console.error(" - " + error);
    process.exitCode = 1;
    return false;
  }
  console.log("Accessibility source checks passed: names, image alternatives, language, heading order, focus, token contrast and responsive source markers.");
  console.log("Scope: static/source assertions only. Human WCAG 2.2 review remains UNVERIFIED; no conformance claim.");
  return true;
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) runAccessibilityCheck();
