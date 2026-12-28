import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../support.html', import.meta.url), 'utf8');
assert.match(html, /lang="en-GB"/);
assert.doesNotMatch(html, /24\/7|guaranteed response|live chat/i);
console.log('Central support honesty checks passed: 2');
