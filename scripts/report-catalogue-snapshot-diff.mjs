import { readFileSync } from 'node:fs';
import { classifyCatalogueSnapshotDiff } from './catalogue-snapshot-diff.mjs';
const arg=name=>{const i=process.argv.indexOf(name);return i>=0?process.argv[i+1]:null;};
const beforePath=arg('--before'),afterPath=arg('--after');
if(!beforePath||!afterPath) throw new Error('Usage: npm run report:snapshot-diff -- --before <reviewed-snapshot.json> --after <reviewed-snapshot.json>');
const before=JSON.parse(readFileSync(beforePath,'utf8')),after=JSON.parse(readFileSync(afterPath,'utf8'));
const result=classifyCatalogueSnapshotDiff({before,after});console.log(JSON.stringify(result,null,2));if(!result.downloadGuard.ok)process.exitCode=1;
