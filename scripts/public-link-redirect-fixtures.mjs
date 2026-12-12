const REDIRECT_KEYS=new Set(['redirect','redirect_uri','redirecturl','next','nexturl','return','returnto','return_url','continue','continue_to','url','target','destination','dest']);
const decode=(value)=>{try{return decodeURIComponent(value);}catch{return null;}};
export function evaluatePublicLinkTarget(value,allowedOrigins){
 if(typeof value!=='string'||!Array.isArray(allowedOrigins))return {allowed:false,reason:'invalid-input'};
 let url;try{url=new URL(value);}catch{return {allowed:false,reason:'malformed-url'};}
 if(url.protocol!=='https:')return {allowed:false,reason:'https-required'};
 if(url.username||url.password)return {allowed:false,reason:'credentials-forbidden'};
 if(!allowedOrigins.includes(url.origin))return {allowed:false,reason:'origin-not-allow-listed'};
 if(value.includes('\\')||url.pathname.startsWith('//')||/%2f|%5c/i.test(url.pathname))return {allowed:false,reason:'ambiguous-path'};
 for(const [key,param] of url.searchParams.entries()){
  const normalized=key.toLowerCase().replace(/[\s-]/g,'_');
  if(REDIRECT_KEYS.has(normalized))return {allowed:false,reason:'redirect-parameter'};
  const decoded=decode(param);
  if(decoded===null)return {allowed:false,reason:'malformed-encoding'};
  if(decoded.startsWith('//')||decoded.startsWith('\\')||/^https?:/i.test(decoded)||/^\/\//.test(decoded))return {allowed:false,reason:'redirect-target-value'};
 }
 return {allowed:true,reason:'exact-origin-allow-listed',origin:url.origin,path:url.pathname};
}
