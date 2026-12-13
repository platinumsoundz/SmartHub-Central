import test from "node:test";
import assert from "node:assert/strict";
import { validatePublicLinkTarget as validate } from "./public-link-target-policy.mjs";
const allow=["https://smarthub-central.vercel.app","https://sanctuary-home.vercel.app"];
test("accepts only HTTPS URLs at exact allow-listed origins",()=>{assert.equal(validate("https://smarthub-central.vercel.app/a",allow).ok,true);assert.equal(validate("https://sanctuary-home.vercel.app",allow).ok,true);for(const bad of ["http://smarthub-central.vercel.app","https://evil.example","https://smarthub-central.vercel.app.evil.example"])assert.equal(validate(bad,allow).ok,false);});
test("mutation: credentials, protocol-relative and backslash forms fail closed",()=>{for(const bad of ["https://u:p@smarthub-central.vercel.app","//smarthub-central.vercel.app","https://smarthub-central.vercel.app/\\evil","https://smarthub-central.vercel.app/%5c%5cevil"])assert.equal(validate(bad,allow).ok,false);});
test("mutation: malformed encoding and redirect keys/values fail closed",()=>{for(const bad of ["https://smarthub-central.vercel.app/%ZZ","https://smarthub-central.vercel.app/?next=/x","https://smarthub-central.vercel.app/?return=https://evil.example","https://smarthub-central.vercel.app/?x=%2f%2fevil.example"])assert.equal(validate(bad,allow).ok,false);});
test("mutation: invalid or wildcard allow-lists fail closed",()=>{for(const list of [[],["*"],["http://smarthub-central.vercel.app"],["https://user@smarthub-central.vercel.app"]])assert.equal(validate("https://smarthub-central.vercel.app",list).ok,false);});
