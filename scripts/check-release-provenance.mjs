import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateReleaseProvenance, validatePublishedV1Agreement } from "./release-provenance.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const manifest = readJson("../assets/release-manifest.json");
const verified = readJson("../v1/releases.json");
validateReleaseProvenance(manifest.entries);
const agreement = validatePublishedV1Agreement(manifest.entries, verified.releases);
assert.equal(agreement.published, manifest.entries.filter((entry) => entry.status === "published").length);
console.log("check:release-provenance passed (" + agreement.published + " published manifest entries exactly matched to the approved public V1 index; pending entries remain no-download)");
