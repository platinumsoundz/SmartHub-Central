import assert from "node:assert/strict";
import { validatePublicLinkTarget } from "./public-link-target-policy.mjs";
const allowed=["https://smarthub-central.vercel.app","https://sanctuary-home.vercel.app"];
assert.equal(validatePublicLinkTarget("https://smarthub-central.vercel.app/downloads",allowed).ok,true);
assert.equal(validatePublicLinkTarget("https://sanctuary-home.vercel.app/",allowed).ok,true);
for (const value of ["http://smarthub-central.vercel.app/","https://evil.example/","https://user:pass@smarthub-central.vercel.app/","//smarthub-central.vercel.app/","https://smarthub-central.vercel.app/\\evil","https://smarthub-central.vercel.app/%ZZ","https://smarthub-central.vercel.app/?next=/login","https://smarthub-central.vercel.app/?x=https%3A%2F%2Fevil.example","https://smarthub-central.vercel.app/?continue=%2F%2Fevil.example"]) assert.equal(validatePublicLinkTarget(value,allowed).ok,false,value);
assert.equal(validatePublicLinkTarget("https://smarthub-central.vercel.app",["*"]).ok,false);
console.log("exact-origin redirect guard checker passed");
