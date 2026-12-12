import { readFileSync } from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('scripts/catalogue-snapshot-diff.mjs');const pkg=JSON.parse(read('package.json'));const roadmap=JSON.parse(read('docs/roadmap.json'));
for(const token of ['added','removed','changed','lost required integrity fields','provenance','writesPerformed:false'])if(!source.includes(token))throw new Error('snapshot diff contract missing '+token);
if(!pkg.scripts['check:snapshot-diff']||!pkg.scripts['report:snapshot-diff'])throw new Error('snapshot diff commands are not registered');
if(!roadmap.items.some(item=>item.id==='catalogue-snapshot-diff-download-guard'))throw new Error('snapshot diff roadmap item missing');
console.log('catalogue snapshot diff source contract passed');
