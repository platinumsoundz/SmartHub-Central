import { createHash } from 'node:crypto';

const sha256 = value => /^[a-f0-9]{64}$/i.test(String(value ?? ''));
const commit = value => /^[a-f0-9]{40}$/i.test(String(value ?? ''));
const stable = value => {
  if (Array.isArray(value)) return '['+value.map(stable).join(',')+']';
  if (value && typeof value==='object') return '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+stable(value[key])).join(',')+'}';
  return JSON.stringify(value);
};
const digest = value => createHash('sha256').update(stable(value),'utf8').digest('hex');
const mapBy = (items,key) => new Map((Array.isArray(items)?items:[]).filter(x=>x&&typeof x[key]==='string'&&x[key]).map(x=>[x[key],x]));
function diffCollection(before,after,key,kind){
 const a=mapBy(before,key), b=mapBy(after,key), added=[],removed=[],changed=[];
 for(const [id,item] of b){if(!a.has(id)) added.push({kind,id}); else if(stable(a.get(id))!==stable(item)) changed.push({kind,id,beforeSha256:digest(a.get(id)),afterSha256:digest(item)});}
 for(const id of a.keys()) if(!b.has(id)) removed.push({kind,id});
 return {added,removed,changed};
}
function provenanceErrors(snapshot){
 const errors=[]; const p=snapshot?.catalogue?.provenance; const m=snapshot?.manifest;
 if(!p||!m||typeof p.sourceRepository!=='string'||!p.sourceRepository||!commit(p.sourceCommit)||!Number.isFinite(Date.parse(p.generatedAt))) errors.push('downloadable snapshot requires complete catalogue provenance');
 else if(m.sourceRepository!==p.sourceRepository||m.sourceCommit!==p.sourceCommit||m.generatedAt!==p.generatedAt) errors.push('manifest and catalogue provenance must match exactly');
 return errors;
}
function validateDownloads(snapshot,label){
 const errors=[]; const entries=snapshot?.releaseManifest?.entries;
 if(!Array.isArray(entries)){errors.push(label+': release manifest entries must be an array');return errors;}
 const seen=new Set();
 for(const entry of entries){
  const app=String(entry?.app??'(unknown)');
  if(seen.has(app)) errors.push(label+': duplicate release entry '+app); seen.add(app);
  const downloadable=entry?.status==='published'||(typeof entry?.downloadUrl==='string'&&entry.downloadUrl.length>0);
  if(entry?.status==='pending'&&(entry.downloadUrl!==null||entry.sha256!==null||entry.signingCertificateSha256!==null)) errors.push(label+': pending release '+app+' must remain no-download with null integrity fields');
  if(downloadable){
   if(entry.status!=='published'||typeof entry.downloadUrl!=='string'||!/^https:\/\//i.test(entry.downloadUrl)) errors.push(label+': downloadable release '+app+' must be published with HTTPS URL');
   if(!sha256(entry.sha256)||!sha256(entry.signingCertificateSha256)||!Number.isInteger(entry.versionCode)||entry.versionCode<=0) errors.push(label+': downloadable release '+app+' lacks SHA-256, signing-certificate SHA-256 or positive versionCode');
  }
 }
 if(entries.some(entry=>entry?.status==='published'||(typeof entry?.downloadUrl==='string'&&entry.downloadUrl.length>0))) errors.push(...provenanceErrors(snapshot).map(error=>label+': '+error));
 return errors;
}
export function classifyCatalogueSnapshotDiff({before,after}){
 const projects=diffCollection(before?.catalogue?.projects,after?.catalogue?.projects,'id','project');
 const releases=diffCollection(before?.releaseManifest?.entries,after?.releaseManifest?.entries,'app','release');
 const errors=[...validateDownloads(before,'before'),...validateDownloads(after,'after')];
 const oldReleases=mapBy(before?.releaseManifest?.entries,'app');
 const newReleases=mapBy(after?.releaseManifest?.entries,'app');
 for(const [app,old] of oldReleases){
  const oldDownloadable=old.status==='published'||(typeof old.downloadUrl==='string'&&old.downloadUrl.length>0);
  if(oldDownloadable&&!newReleases.has(app)) errors.push('after: previously downloadable release '+app+' was removed');
 }
 for(const entry of after?.releaseManifest?.entries??[]){
  const old=oldReleases.get(entry?.app); if(!old) continue;
  const oldDownloadable=old.status==='published'||(typeof old.downloadUrl==='string'&&old.downloadUrl.length>0);
  if(oldDownloadable){
   if(!sha256(entry.sha256)||!sha256(entry.signingCertificateSha256)||!Number.isInteger(entry.versionCode)||entry.versionCode<=0) errors.push('after: release '+entry.app+' lost required integrity fields');
   if(entry.downloadUrl!==old.downloadUrl) errors.push('after: release '+entry.app+' changed or removed its previously reviewed download URL');
  }
 }
 const added=[...projects.added,...releases.added].sort((a,b)=>(a.kind+a.id).localeCompare(b.kind+b.id));
 const removed=[...projects.removed,...releases.removed].sort((a,b)=>(a.kind+a.id).localeCompare(b.kind+b.id));
 const changed=[...projects.changed,...releases.changed].sort((a,b)=>(a.kind+a.id).localeCompare(b.kind+b.id));
 return {schema:'smarthub-central-snapshot-diff/v1',added,removed,changed,counts:{added:added.length,removed:removed.length,changed:changed.length},downloadGuard:{ok:errors.length===0,errors},writesPerformed:false,networkRequestsPerformed:false,downloadsPublished:false,note:'Read-only comparison of two reviewed snapshots. Provenance and download integrity are guards only; no catalogue or release manifest is written and no artefact is created.'};
}
