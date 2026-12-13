const isRecord=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
const canonicalUtc=value=>{if(typeof value!=='string'||!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$/.test(value))return false;const date=new Date(value);return Number.isFinite(date.getTime())&&date.toISOString()===value;};
/** Validate metadata lineage for the anonymous reviewed snapshot; never fetches or publishes. */
export function validateCatalogueProvenance(catalogue){
 const errors=[];
 if(!isRecord(catalogue))return {ok:false,errors:['catalogue must be an object']};
 if(catalogue.schemaVersion!==1||catalogue.sourceStatus!=='reviewed-manifest-snapshot'||catalogue.authoritative!==false)errors.push('catalogue must remain a non-authoritative reviewed snapshot');
 const p=catalogue.provenance;
 const keys=['sourceRepository','sourceCommit','generatedAt','manifestSchemaVersion','manifestPath'];
 if(!isRecord(p)||Object.keys(p).sort().join('|')!==keys.sort().join('|'))errors.push('provenance shape is invalid');
 else{
  if(p.sourceRepository!=='platinumsoundz/SmartHub')errors.push('source repository must remain SmartHub');
  if(typeof p.sourceCommit!=='string'||! /^[a-f0-9]{40}$/.test(p.sourceCommit))errors.push('source commit must be an exact 40-character lowercase SHA');
  if(!canonicalUtc(p.generatedAt))errors.push('generatedAt must be canonical UTC RFC 3339 milliseconds');
  if(!Number.isSafeInteger(p.manifestSchemaVersion)||p.manifestSchemaVersion<1)errors.push('manifest schema version must be a positive integer');
  if(p.manifestPath!=='assets/central-catalogue-manifest.json'||p.manifestPath.startsWith('/')||p.manifestPath.includes('..')||p.manifestPath.includes('\\\\'))errors.push('manifest path must be the canonical repository-relative manifest path');
 }
 if(!Array.isArray(catalogue.projects)||!Array.isArray(catalogue.releases)||!Array.isArray(catalogue.updates))errors.push('public snapshot collections must be arrays');
 if(!isRecord(catalogue.publicScope)||catalogue.publicScope.status!=='public-only')errors.push('public scope must remain anonymous public-only');
 return {ok:errors.length===0,errors};
}
