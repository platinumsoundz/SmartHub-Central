import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validatePublicCataloguePrivacy } from "../assets/public-catalogue-privacy.mjs";
const current=JSON.parse(readFileSync(new URL("../assets/catalogue.json",import.meta.url),"utf8"));
const clone=value=>structuredClone(value);
test("current public catalogue contains no nested private account properties",()=>assert.deepEqual(validatePublicCataloguePrivacy(current),{ok:true,errors:[]}));
test("mutation: nested project identifiers and roles fail closed",()=>{const value=clone(current);value.projects[0].metadata={owner_user_id:"private",access_role:"admin"};const result=validatePublicCataloguePrivacy(value);assert.equal(result.ok,false);assert.ok(result.errors.some(error=>/owner_user_id/.test(error)));assert.ok(result.errors.some(error=>/access_role/.test(error)));});
test("mutation: nested release credentials and session tokens fail closed",()=>{const value=clone(current);value.releases=[{provenance:{accessToken:"private",session_id:"private"}}];const result=validatePublicCataloguePrivacy(value);assert.equal(result.ok,false);assert.equal(result.errors.length,2);});
test("mutation: arrays are traversed and harmless public metadata remains valid",()=>{const value=clone(current);value.projects[0].publicNotes=[{label:"Public preview",documentationUrl:"https://example.com/docs"}];assert.deepEqual(validatePublicCataloguePrivacy(value),{ok:true,errors:[]});});
test("mutation: invalid top-level shapes fail closed",()=>{assert.equal(validatePublicCataloguePrivacy(null).ok,false);assert.equal(validatePublicCataloguePrivacy([]).ok,false);});

test('mutation: punctuation and compatibility separators cannot disguise private keys',()=>{
 for(const key of ['access.token','auth\u200Bcontext','Ａｕｔｈ＿Ｃｏｎｔｅｘｔ','member-id','user.identity']){
  const value=clone(current);value.projects[0][key]='private';
  assert.equal(validatePublicCataloguePrivacy(value).ok,false,key);
 }
});
test('mutation: identity, principal, subject, claims and member identifiers are forbidden at any depth',()=>{
 for(const key of ['identity','identityProvider','principal','subject','claims','memberId','currentUser','currentAccount','userIdentity']){
  const value=clone(current);value.projects[0].metadata={[key]:'private'};
  assert.equal(validatePublicCataloguePrivacy(value).ok,false,key);
 }
});
test('mutation: cookie and bearer credential material is forbidden at any depth',()=>{
 for(const key of ['cookie','setCookie','bearerToken','authorization']){
  const value=clone(current);value.releases=[{download:{headers:{[key]:'private'}}}];
  assert.equal(validatePublicCataloguePrivacy(value).ok,false,key);
 }
});
