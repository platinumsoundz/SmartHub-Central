import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = readFileSync(new URL('../_headers', import.meta.url), 'utf8');
const v1 = readFileSync(new URL('../v1/_headers', import.meta.url), 'utf8');

function headers(source) {
  return source.split(/\r?\n/).filter((line) => line.includes(':'))
    .map((line) => { const index = line.indexOf(':'); return [line.slice(0, index).trim(), line.slice(index + 1).trim()]; });
}

function directives(csp) {
  return new Map(csp.split(';').map((part) => {
    const [name, ...sources] = part.trim().split(/\s+/);
    return [name, sources];
  }));
}

test('root and v1 publish identical strict security headers', () => {
  assert.equal(root.trim(), v1.trim(), 'root and v1 policies must be byte-identical');
  const h = new Map(headers(root));
  const csp = directives(h.get('Content-Security-Policy'));
  for (const name of ['default-src', 'script-src', 'style-src', 'img-src', 'font-src', 'connect-src', 'object-src', 'base-uri', 'form-action', 'frame-ancestors']) {
    assert.ok(csp.has(name), `CSP must define ${name}`);
  }
  for (const name of ['default-src', 'script-src', 'style-src', 'font-src', 'connect-src']) {
    assert.deepEqual(csp.get(name), ["'self'"], `${name} must be self-only`);
  }
  assert.deepEqual(csp.get('frame-ancestors'), ["'none'"]);
  assert.deepEqual(csp.get('object-src'), ["'none'"]);
  assert.ok(csp.get('img-src').every((source) => source === "'self'" || source === 'data:'));
  assert.ok(csp.get('base-uri').every((source) => source === "'self'"));
  assert.ok(csp.get('form-action').every((source) => source === "'self'"));
  assert.doesNotMatch(h.get('Content-Security-Policy'), /unsafe-inline|unsafe-eval|\*/i);
  assert.equal(h.get('Cross-Origin-Resource-Policy'), 'same-origin');
  assert.equal(h.get('X-Permitted-Cross-Domain-Policies'), 'none');
  for (const name of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy']) assert.ok(h.has(name));
});
