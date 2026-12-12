#!/usr/bin/env node
/** Read-only local review packet; never writes or fetches catalogue sources. */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCatalogueRefreshPacket } from "./catalogue-refresh-proposal.mjs";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");
const packet = buildCatalogueRefreshPacket({
  manifestText: read("assets/central-catalogue-manifest.json"),
  catalogueText: read("assets/catalogue.json"),
  releaseManifestText: read("assets/release-manifest.json"),
});
console.log(JSON.stringify(packet, null, 2));
if (packet.state !== "ready-for-owner-review") process.exitCode = 1;
