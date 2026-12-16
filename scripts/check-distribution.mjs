import {readFileSync,readdirSync,statSync} from "node:fs";import assert from "node:assert";
const m=JSON.parse(readFileSync("assets/distribution-manifest.json","utf8"));
assert.equal(m.schema,"central-distribution/v1");assert.equal(m.role,"public-distribution-only");assert.equal(m.systemOfRecord,"SmartHub");
assert.ok(Date.parse(m.reviewBy)>Date.now(),"distribution manifest review date expired — refresh before publishing");
const kinds=new Set(m.items.map(i=>i.kind));for(const k of ["apk","game-pack","music-pack"])assert.ok(kinds.has(k),`missing ${k}`);
for(const i of m.items){if(i.status==="published"){assert.match(i.downloadUrl,/^https:\/\//);assert.match(i.sha256,/^[a-f0-9]{64}$/);assert.ok(i.version&&i.sizeBytes>0&&i.expiresAt);}else{assert.equal(i.status,"pending");assert.equal(i.downloadUrl,null);assert.equal(i.sha256,null);}}
// Public surface: no private repo/artifact links, no duplicate account/settings/payment UI
const files=["index.html","privacy.html","support.html","assets/app.js","assets/catalogue.json","assets/distribution-manifest.json","v1/index.html","v1/releases.json"];
for(const f of files){const s=readFileSync(f,"utf8");
 assert.ok(!/github\.com\/platinumsoundz\/(?!SmartHub-Central)/.test(s),`${f} exposes private repo link`);
 assert.ok(!/github\.com\/[^\"']*(actions\/runs|artifacts)/.test(s),`${f} exposes private artifact link`);
 assert.ok(!/quick-settings|morality-standing/.test(s),`${f} duplicates app/settings surface`);}
const idx=readFileSync("index.html","utf8");
for(const href of ["privacy.html","support.html","#downloads"])assert.ok(idx.includes(href),`missing ${href}`);
console.log(`distribution PASS (${m.items.length} items, ${m.items.filter(i=>i.status==="published").length} published)`);
