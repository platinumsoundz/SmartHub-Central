import {readFileSync} from "node:fs";import assert from "node:assert";
const idx=readFileSync("index.html","utf8");
assert.ok(idx.includes("skip"),"skip link");assert.ok(!idx.includes("quick-settings"),"Central slim: no duplicate settings panel");
for(const h of ["privacy.html","support.html","#downloads"])assert.ok(idx.includes(h),h);
console.log("universal-ui slim PASS");
