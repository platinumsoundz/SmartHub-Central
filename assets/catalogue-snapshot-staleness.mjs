const DAY=24*60*60*1000,MAX_AGE=7*DAY;
const RFC3339=/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d+)?(?:Z|[+-]\\d{2}:\\d{2})$/;
function timestamp(v){if(typeof v!=='string'||!RFC3339.test(v))return null;const n=Date.parse(v);if(!Number.isFinite(n))return null;const m=/^(\\d{4})-(\\d{2})-(\\d{2})T/.exec(v);if(!m)return null;const d=new Date(0);d.setUTCHours(0,0,0,0);d.setUTCFullYear(+m[1],+m[2]-1,+m[3]);return d.getUTCFullYear()===+m[1]&&d.getUTCMonth()===+m[2]-1&&d.getUTCDate()===+m[3]?n:null;}
/** Anonymous-only presentation contract; never consumes identity/account/session fields. */
export function buildCatalogueSnapshotStaleness(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).sort().join(',')!=='generatedAt,links,now,trustedOrigins')throw new Error('invalid anonymous snapshot input shape');
 const now=timestamp(input.now);if(now===null)throw new Error('explicit valid now timestamp required');
 const generated=timestamp(input.generatedAt);let state='fresh',ageMs=null,notice=null;
 if(generated===null){state='unknown';notice='Catalogue snapshot freshness cannot be verified. The public catalogue may be out of date; check back after a reviewed update.';}
 else {ageMs=now-generated;if(ageMs<0){state='unknown';notice='Catalogue snapshot timestamp is invalid or in the future. Freshness cannot be verified.';}else if(ageMs>MAX_AGE){state='stale';notice='This catalogue snapshot is more than seven days old. Some project details may have changed; use caution until a reviewed update is available.';}}
 const origins=new Set(Array.isArray(input.trustedOrigins)?input.trustedOrigins.filter(x=>typeof x==='string'&&/^https:\\/\\//.test(x)).map(x=>{try{return new URL(x).origin;}catch{return '';}}):[]);
 const safeLinks=[];let rejectedLinks=0;
 for(const raw of Array.isArray(input.links)?input.links:[]){if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).sort().join(',')!=='href,label'||typeof raw.label!=='string'||typeof raw.href!=='string'){rejectedLinks++;continue;}try{const u=new URL(raw.href);if(u.protocol!=='https:'||u.username||u.password||!origins.has(u.origin)){rejectedLinks++;continue;}safeLinks.push({label:raw.label,href:u.href});}catch{rejectedLinks++;}}
 safeLinks.sort((a,b)=>a.label.localeCompare(b.label)||a.href.localeCompare(b.href));
 return {schema:'smarthub-central-catalogue-freshness/v1',state,bannerVisible:notice!==null,notice,generatedAt:generated===null?null:input.generatedAt,ageMs,maxAgeMs:MAX_AGE,safeLinks,rejectedLinks,anonymousOnly:true,accountDataIncluded:false,authRequired:false};
}
