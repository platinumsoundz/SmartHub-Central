import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyCatalogueSnapshotDiff } from './catalogue-snapshot-diff.mjs';
const sha='a'.repeat(64), cert='b'.repeat(64), commit='c'.repeat(40), generatedAt='2026-12-12T12:00:00.000Z';
const snapshot=(projects,entries)=>({manifest:{sourceRepository:'platinumsoundz/SmartHub',sourceCommit:commit,generatedAt},catalogue:{authoritative:false,provenance:{sourceRepository:'platinumsoundz/SmartHub',sourceCommit:commit,generatedAt},projects},releaseManifest:{entries}});
const pending={app:'guild',status:'pending',downloadUrl:null,sha256:null,signingCertificateSha256:null,versionCode:null};
test('classifies added, removed and changed project/release records deterministically',()=>{
 const before=snapshot([{id:'keep',name:'old'},{id:'remove',name:'gone'}],[pending]);
 const after=snapshot([{id:'keep',name:'new'},{id:'add',name:'new'}],[{...pending,notes:'reviewed'}]);
 const a=classifyCatalogueSnapshotDiff({before,after}), b=classifyCatalogueSnapshotDiff({before,after});
 assert.deepEqual(a,b); assert.equal(a.counts.added,1); assert.equal(a.counts.removed,1); assert.equal(a.counts.changed,2); assert.equal(a.downloadGuard.ok,true);
});
test('rejects a previously downloadable release that loses integrity or URL evidence',()=>{
 const published={app:'guild',status:'published',downloadUrl:'https://downloads.example/guild.apk',sha256:sha,signingCertificateSha256:cert,versionCode:3};
 const before=snapshot([{id:'guild'}],[published]); const after=snapshot([{id:'guild'}],[{...published,sha256:null,signingCertificateSha256:null,downloadUrl:null,status:'pending'}]);
 const result=classifyCatalogueSnapshotDiff({before,after}); assert.equal(result.downloadGuard.ok,false); assert.ok(result.downloadGuard.errors.some(x=>x.includes('lost required integrity fields'))); assert.ok(result.downloadGuard.errors.some(x=>x.includes('changed or removed')));
});
test('rejects a new downloadable entry without matching provenance or complete integrity fields',()=>{
 const after=snapshot([{id:'guild'}],[{app:'guild',status:'published',downloadUrl:'https://downloads.example/guild.apk',sha256:sha,signingCertificateSha256:null,versionCode:3}]);
 after.manifest.sourceCommit='d'.repeat(40); const result=classifyCatalogueSnapshotDiff({before:snapshot([],[]),after}); assert.equal(result.downloadGuard.ok,false); assert.ok(result.downloadGuard.errors.some(x=>x.includes('provenance'))); assert.ok(result.downloadGuard.errors.some(x=>x.includes('lacks SHA-256')));
});
test('pending entries remain no-download with null integrity fields',()=>{
 const result=classifyCatalogueSnapshotDiff({before:snapshot([],[]),after:snapshot([{id:'guild'}],[pending])}); assert.equal(result.downloadGuard.ok,true); assert.equal(result.downloadsPublished,false);
});

test('rejects removal of a previously downloadable release entry',()=>{
 const published={app:'guild',status:'published',downloadUrl:'https://downloads.example/guild.apk',sha256:sha,signingCertificateSha256:cert,versionCode:3};
 const result=classifyCatalogueSnapshotDiff({before:snapshot([{id:'guild'}],[published]),after:snapshot([{id:'guild'}],[])});
 assert.equal(result.downloadGuard.ok,false); assert.ok(result.downloadGuard.errors.some(x=>x.includes('previously downloadable release guild was removed')));
});
