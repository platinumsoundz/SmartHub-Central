// Drift check: committed release index must exactly match the authoritative
// release manifest. Pending = no-download; published requires the full
// integrity set (enforced in scripts/release-index.mjs).
import { readFileSync } from "node:fs";
import { checkReleaseIndex } from "./release-index.mjs";

const readJson = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const indexText = readFileSync(new URL("../assets/release-index.json", import.meta.url), "utf8");
const entries = checkReleaseIndex(
  indexText,
  readJson("../assets/release-manifest.json"),
  readJson("../assets/catalogue.json"),
  readJson("../assets/runtime-config.json"),
);
const published = entries.filter((e) => e.status === "published").length;
console.log(`check:release-index passed (${entries.length} entries, ${published} published, ${entries.length - published} pending no-download, no drift)`);
