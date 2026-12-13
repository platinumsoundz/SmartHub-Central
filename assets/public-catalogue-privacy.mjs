const FORBIDDEN_KEYS = new Set(["accountid","userid","memberid","currentuser","currentaccount","identity","identityprovider","useridentity","principal","subject","claims","authcontext","authorization","cookie","setcookie","bearer","bearertoken","email","phone","role","permissions","accesstier","entitlements","accesstoken","refreshtoken","session","sessionid","sessiontoken","credential","credentials","password","secret","apikey","privatekey","auth"]);
const normaliseKey = key => key.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "");
/** Recursively guard the anonymous public projection; values are never logged. */
export function validatePublicCataloguePrivacy(catalogue) {
 const errors=[];
 if(!catalogue||typeof catalogue!=="object"||Array.isArray(catalogue)) return {ok:false,errors:["public catalogue must be an object"]};
 const visit=(value,path)=>{if(Array.isArray(value)){value.forEach((entry,index)=>visit(entry,path+"["+index+"]"));return;}if(!value||typeof value!=="object")return;for(const [key,child] of Object.entries(value)){const childPath=path?path+"."+key:key;const normalisedKey=normaliseKey(key);if(FORBIDDEN_KEYS.has(normalisedKey)||[...FORBIDDEN_KEYS].some(sensitive=>normalisedKey.endsWith(sensitive)))errors.push("private catalogue property is forbidden: "+childPath);visit(child,childPath);}};
 visit(catalogue,"");return {ok:errors.length===0,errors};
}
