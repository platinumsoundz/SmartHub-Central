// Slice E screen-reader prep (2026-12-17): static guards only.
// This is NOT a screen-reader pass — NVDA/JAWS/VoiceOver remain pending.
import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
test('skip link + main landmark', () => {
  assert.match(html, /class="skip-link" href="#main"/);
  assert.match(html, /<main id="main" tabindex="-1">/);
});
test('labelled navs and sections', () => {
  assert.ok((html.match(/aria-label=/g) || []).length >= 5);
  assert.ok((html.match(/aria-labelledby=/g) || []).length >= 5);
});
test('live status regions for async catalogue/releases', () => {
  assert.ok((html.match(/aria-live="polite"/g) || []).length >= 5);
  assert.match(html, /id="project-results-status"[^>]*role="status"/);
});
test('menu toggle exposes state; decorative art hidden; logo alt present', () => {
  assert.match(html, /aria-expanded="false" aria-controls="primary-nav"/);
  assert.match(html, /class="hero-art" aria-hidden="true"/);
  assert.match(html, /alt="The 5 Sleeves"/);
});
test('search/filter/sort have accessible names', () => {
  for (const id of ['project-search','project-category','project-sort'])
    assert.match(html, new RegExp(`id="${id}"`));
  assert.ok((html.match(/visually-hidden/g) || []).length >= 3);
});
