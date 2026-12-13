import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validatePublicCataloguePrivacy } from "../assets/public-catalogue-privacy.mjs";
const catalogue=JSON.parse(readFileSync(new URL("../assets/catalogue.json",import.meta.url),"utf8"));
const result=validatePublicCataloguePrivacy(catalogue);
assert.deepEqual(result,{ok:true,errors:[]},result.errors.join("; "));
console.log("Anonymous public catalogue recursive privacy boundary passed; no identity authority or live API is inspected.");
