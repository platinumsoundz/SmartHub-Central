import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {validateCatalogueProvenance} from '../assets/catalogue-provenance.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');const catalogue=JSON.parse(read('assets/catalogue.json'));const pkg=JSON.parse(read('package.json'));const roadmap=JSON.parse(read('docs/roadmap.json'));
assert.deepEqual(validateCatalogueProvenance(catalogue),{ok:true,errors:[]});assert.ok(pkg.scripts['check:catalogue-provenance']&&pkg.scripts['check:all'].includes('check:catalogue-provenance'));assert.ok(roadmap.items.some(x=>x.id==='catalogue-provenance-strict-contract'));
console.log('Central anonymous catalogue provenance contract passed.');
