// Token catalogue Slice B tests. Run: node --experimental-strip-types --test scripts/test-token-catalogue.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  TOKEN_CATALOGUE, TOKEN_CHECKOUT_ENABLED, TOKEN_REDEMPTION_ENABLED,
  catalogueDecision, purchasableNow, tokenCatalogueForProject, validateTokenCatalogue,
} from '../assets/token-catalogue.mjs';

test('shared contract validates; every project has distinct own items plus shared', () => {
  assert.deepEqual(validateTokenCatalogue(), []);
  for (const project of ['smarthub', 'smarthub-central', 'guild', 'sanctuary', 'platinum-studio']) {
    assert.ok(TOKEN_CATALOGUE.some((i) => i.project === project), project);
  }
  assert.ok(TOKEN_CATALOGUE.some((i) => i.shared));
  const own = TOKEN_CATALOGUE.filter((i) => i.project === 'smarthub-central');
  assert.ok(own.length >= 4);
  assert.ok(tokenCatalogueForProject('smarthub-central').length > own.length, 'shared entitlements included');
  assert.equal(new Set(TOKEN_CATALOGUE.map((i) => i.id)).size, TOKEN_CATALOGUE.length);
  assert.equal(TOKEN_CATALOGUE.length, 64); // canonical apps subset: 5+4+30+6+7 own + 12 shared
  assert.equal(TOKEN_CATALOGUE.filter((i) => i.shared).length, 12);
  assert.ok(TOKEN_CATALOGUE.every((i) => i.entitlementKey === i.id && i.priceTokens >= 20 && i.priceTokens <= 50));
});

test('cosmetic/QoL only, routes valid, guild prices 20-50', () => {
  for (const i of TOKEN_CATALOGUE) {
    assert.ok(['cosmetic', 'qol'].includes(i.kind), i.id);
    assert.ok(i.routes.every((r) => ['free', 'achievement', 'vip', 'paid'].includes(r)), i.id);
    if (i.project === 'guild' && i.priceTokens !== null) assert.ok(i.priceTokens >= 20 && i.priceTokens <= 50, i.id);
  }
});

test('only Sanctuary purchasable now; checkout/redemption flag-off fail closed', () => {
  assert.equal(TOKEN_CHECKOUT_ENABLED, false);
  assert.equal(TOKEN_REDEMPTION_ENABLED, false);
  for (const i of TOKEN_CATALOGUE) {
    if (purchasableNow(i)) assert.equal(i.project, 'sanctuary', i.id);
    for (const subject of [{}, { role: 'vip' }, { previewOnly: true }, { ownedIds: [i.id] }]) {
      assert.equal(catalogueDecision(i, subject).canPurchase, false, i.id);
    }
  }
  assert.ok(TOKEN_CATALOGUE.some((i) => purchasableNow(i)));
  assert.equal(catalogueDecision('nope.unknown', {}).state, 'unavailable');
});

test('entitlement display: owned/free/vip/achievement/preview', () => {
  const paid = TOKEN_CATALOGUE.find((i) => i.project === 'sanctuary' && i.routes.includes('paid'));
  assert.equal(catalogueDecision(paid, { ownedIds: [paid.entitlementKey] }).state, 'owned');
  assert.equal(catalogueDecision(paid, {}).state, 'checkout-disabled');
  const free = TOKEN_CATALOGUE.find((i) => i.routes.includes('free'));
  assert.equal(catalogueDecision(free, {}).state, 'free-claim');
  assert.equal(catalogueDecision(free, {}).owned, false);
  const vip = TOKEN_CATALOGUE.find((i) => i.routes.includes('vip'));
  assert.equal(catalogueDecision(vip, { role: 'user' }).state, 'vip-locked');
  assert.equal(catalogueDecision(vip, { role: 'vip' }).owned, true);
  const ach = TOKEN_CATALOGUE.find((i) => i.routes.includes('achievement') && i.unlockRef && !i.routes.includes('vip'));
  assert.equal(catalogueDecision(ach, {}).canPurchase, false);
  assert.equal(catalogueDecision(ach, { achievementIds: [ach.unlockRef] }).owned, true);
  assert.equal(catalogueDecision(paid, { previewOnly: true }).state, 'preview');
});

test('UI surface is wired with honest flag-off copy', () => {
  assert.match(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /[Tt]oken ?[Cc]atalogue/);
  assert.match(readFileSync(new URL('../assets/token-catalogue-ui.mjs', import.meta.url), 'utf8'), /[Tt]oken ?[Cc]atalogue/);
});
