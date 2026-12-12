// Roadmap contract: docs/ROADMAP.md + docs/roadmap.json stay consistent,
// canonical identity pinned, gated items never claim to be live.
// Static source contract only: a pass is not CI/build/device evidence.
import { readFileSync } from 'node:fs';
const md = readFileSync(new URL('../docs/ROADMAP.md', import.meta.url), 'utf8');
const data = JSON.parse(readFileSync(new URL('../docs/roadmap.json', import.meta.url), 'utf8'));
const fail = [];
if (data.schema !== 'ecosystem-roadmap/v1') fail.push('schema');
if (!data.repo || !data.role) fail.push('repo/role');
if (!/anonymous public presentation.*verified-download/i.test(data.role)) fail.push('anonymous-only role');
if ((data.phases ?? []).some((phase) => /identity|federation|entitlement|account/i.test(phase))) fail.push('forbidden identity/account phase');
if (data.decisions?.identity !== 'Central has no identity role; SmartHub remains separate and is not integrated by Central') fail.push('identity boundary decision');
if (data.decisions?.downloads !== 'only real approved signed artefacts with complete integrity evidence; pending means no download') fail.push('verified-download decision');
if (!Array.isArray(data.items) || data.items.length < 3) fail.push('items>=3');
for (const it of data.items ?? []) {
  if (!it.id || !it.title || !['active','planned','gated','owner-gated','done'].includes(it.status)) fail.push(`item ${it.id}`);
  if (!md.includes(it.id)) fail.push(`ROADMAP.md missing ${it.id}`);
  if (it.status === 'done' && !it.evidence) fail.push(`done item ${it.id} needs evidence`);
}
if (data.packageId && !md.includes(data.packageId)) fail.push('packageId not in ROADMAP.md');
for (const legacy of data.legacyIds ?? []) {
  if (md.split('\n').some(l=>l.includes(legacy) && !/legacy/i.test(l))) fail.push(`legacy id unlabelled ${legacy}`);
}
if (/\b(is live|now live|payments are live|registration is open)\b/i.test(md)) fail.push('unqualified live claim');
if (!/owner-gated|gated/i.test(md)) fail.push('gates not documented');
if (fail.length) { console.error('check:roadmap FAIL', fail.join('; ')); process.exit(1); }
console.log(`check:roadmap passed (${data.repo}, ${data.items.length} items)`);
