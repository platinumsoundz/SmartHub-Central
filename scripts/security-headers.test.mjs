import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = readFileSync(new URL('../_headers', import.meta.url), 'utf8');
const v1 = readFileSync(new URL('../v1/_headers', import.meta.url), 'utf8');

function policy(source, name) {
  const line = source.split(/\r?\n/).find((entry) => entry.trimStart().startsWith(name + ':'));
  assert.ok(line, `missing ${name}`);
  return line.slice(line.indexOf(':') + 1).trim();
}

test('root and v1 publish identical strict security headers', () => {
  assert.equal(root.trim(), v1.trim(), 'root and v1 header policies must remain byte-identical');
  const csp = policy(root, 'Content-Security-Policy');
  for (const directive of ['default-src', 'script-src', 'style-src', 'img-src', 'font-src', 'connect-src', 'object-src', 'base-uri', 'form-action', 'frame-ancestors']) {
    assert.match(csp, new RegExp(`(?:^|;\\s*)${directive}\\s`), `CSP must define ${directive}`);
  }
  assert.match(csp, /(?:^|;\\s*)default-src 'self'(?:;|$)/);
  assert.match(csp, /(?:^|;\\s*)script-src 'self'(?:;|$)/);
  assert.match(csp, /(?:^|;\\s*)style-src 'self'(?:;|$)/);
  assert.match(csp, /(?:^|;\\s*)frame-ancestors 'none'(?:;|$)/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|\*/i);
  for (const header of ['Cross-Origin-Resource-Policy', 'X-Permitted-Cross-Domain-Policies', 'X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy']) {
    assert.ok(policy(root, header), `missing ${header}`);
  }
  assert.equal(policy(root, 'Cross-Origin-Resource-Policy'), 'same-origin');
  assert.equal(policy(root, 'X-Permitted-Cross-Domain-Policies'), 'none');
});
