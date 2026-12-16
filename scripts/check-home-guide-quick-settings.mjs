import {readFileSync,existsSync} from "node:fs";import assert from "node:assert";
assert.ok(!existsSync("assets/quick-settings.js"),"quick-settings removed: SmartHub owns settings");
assert.ok(!readFileSync("index.html","utf8").includes("quick-settings"));
console.log("home-guide slim PASS (no duplicate settings)");
