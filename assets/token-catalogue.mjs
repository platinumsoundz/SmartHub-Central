/**
 * Shared token catalogue contract (Slice B apps, 2026-12-16).
 * One shape in The Guild, The Sanctuary, Platinum Studio and SmartHub
 * Central: every project has its OWN distinct items, plus shared
 * entitlements that apply across projects where marked `shared`.
 *
 * Hard rules, enforced here (not just documented):
 *  - Cosmetic / quality-of-life only. No power, stats, currency,
 *    vehicles, guns or ranked advantage is ever a catalogue item.
 *  - In-game credits are play-earned only and never map to, convert
 *    to, or buy into any paid/token balance.
 *  - Checkout and token redemption are flag-off and fail closed:
 *    `catalogueDecision` never authorises a purchase or a grant.
 *  - Only Sanctuary items are purchasable now (`purchasableNow`);
 *    other projects' paid items are preview until their own checkout
 *    is approved. Central is public preview only: it never sells,
 *    holds accounts, or duplicates payment/entitlement state.
 *  - Prices are token prices, never cash prices. Guild cosmetics stay
 *    in the approved 20-50 token range.
 */
export const TOKEN_CHECKOUT_ENABLED = false;
export const TOKEN_REDEMPTION_ENABLED = false;
export const TOKEN_CATALOGUE_PROJECTS = ['guild', 'sanctuary', 'studio', 'central', 'shared'];
export const TOKEN_CATALOGUE_ROUTES = ['free', 'achievement', 'vip', 'paid'];
export const TOKEN_CATALOGUE_KINDS = ['cosmetic', 'qol'];
export const PURCHASABLE_NOW_PROJECT = 'sanctuary';

const item = (id, project, name, description, kind, priceTokens, routes, extra = {}) => Object.freeze({
  id, project, name, description, kind, priceTokens,
  routes: Object.freeze([...routes]),
  // Intended to be buyable with tokens once that project's checkout opens.
  purchasable: routes.includes('paid'),
  shared: project === 'shared',
  entitlementKey: extra.entitlementKey ?? id,
  unlockRef: extra.unlockRef ?? null,
});

export const TOKEN_CATALOGUE = Object.freeze([
  // --- The Guild's own items (20-50 tokens, per TOKEN_CATALOG_PROPOSAL) ---
  item('guild.theme.loot-gold', 'guild', 'Loot Gold theme', 'Treasure-vault gold Guild palette.', 'cosmetic', 50, ['paid'], { entitlementKey: 'theme_loot-gold' }),
  item('guild.theme.dragon-scale', 'guild', 'Dragon Scale theme', 'Deep green scale Guild palette for VIP members.', 'cosmetic', null, ['vip'], { entitlementKey: 'theme_dragon-scale' }),
  item('guild.theme.obsidian-rank', 'guild', 'Obsidian Rank theme', 'Black stone and silver trim, earned by ranked play.', 'cosmetic', null, ['achievement'], { entitlementKey: 'theme_obsidian-rank', unlockRef: 'ranked-veteran' }),
  item('guild.sticker.golden-sleeve', 'guild', 'Golden Sleeve sticker', 'A gold Sleeve sticker for Guild chat and profile.', 'cosmetic', 20, ['paid']),
  item('guild.frame.aurora', 'guild', 'Aurora frame', 'Aurora-lit Guild profile frame.', 'cosmetic', 30, ['paid']),
  item('guild.emote.guild-salute', 'guild', 'Guild Salute emote', 'A friendly salute for every Guild member.', 'cosmetic', null, ['free']),
  // --- The Sanctuary's own items (the only purchasable-now project) ---
  item('sanctuary.theme.nebula', 'sanctuary', 'Nebula theme', 'Vivid violet deep-space Sanctuary palette.', 'cosmetic', 50, ['paid', 'vip'], { entitlementKey: 'theme:nebula' }),
  item('sanctuary.theme.aurora', 'sanctuary', 'Aurora theme', 'Luminous teal and emerald Sanctuary palette.', 'cosmetic', 50, ['paid'], { entitlementKey: 'theme:aurora' }),
  item('sanctuary.theme.celestial', 'sanctuary', 'Celestial theme', 'Warm rose-gold cosmic Sanctuary palette.', 'cosmetic', 40, ['paid'], { entitlementKey: 'theme:celestial' }),
  item('sanctuary.theme.eclipse', 'sanctuary', 'Eclipse theme', 'Midnight and solar-gold palette for VIP members.', 'cosmetic', null, ['vip'], { entitlementKey: 'theme:eclipse' }),
  item('sanctuary.frame.garden', 'sanctuary', 'Garden frame', 'A calm garden profile frame.', 'cosmetic', 25, ['paid']),
  item('sanctuary.badge.calm-practice', 'sanctuary', 'Calm Practice badge', 'Earned through Sanctuary practice milestones.', 'cosmetic', null, ['achievement'], { unlockRef: 'practice-milestone' }),
  item('sanctuary.banner.dawn', 'sanctuary', 'Dawn banner', 'A gentle dawn banner for every member.', 'cosmetic', null, ['free']),
  // --- Platinum Studio's own items (creator cosmetics/QoL; core editing stays free) ---
  item('studio.theme.creator-pack', 'studio', 'Creator theme pack', 'Extra Studio editor colour themes.', 'cosmetic', 50, ['paid']),
  item('studio.qol.export-presets', 'studio', 'Export preset pack', 'Saved export presets for video, image and music projects.', 'qol', 30, ['paid']),
  item('studio.assets.icon-pack', 'studio', 'Studio icon pack', 'Extra icons for menus and project artwork.', 'cosmetic', 25, ['paid']),
  item('studio.assets.template-pack', 'studio', 'VIP template pack', 'Extra project templates for VIP creators.', 'qol', null, ['vip']),
  item('studio.badge.first-project', 'studio', 'First Project badge', 'Earned by finishing a first Studio project.', 'cosmetic', null, ['achievement'], { unlockRef: 'first-project' }),
  item('studio.assets.starter-templates', 'studio', 'Starter templates', 'Starter templates for every creator.', 'qol', null, ['free']),
  // --- SmartHub Central's own items (public preview; obtained in-app, never sold on Central) ---
  item('central.theme.hub', 'central', 'Central Hub theme', 'Central-inspired profile theme, obtained through your account app.', 'cosmetic', 30, ['paid']),
  item('central.badge.founder-visitor', 'central', 'Founder Visitor badge', 'A VIP badge recognising early ecosystem supporters.', 'cosmetic', null, ['vip']),
  item('central.banner.ecosystem', 'central', 'Ecosystem banner', 'Earned by exploring projects across the ecosystem.', 'cosmetic', null, ['achievement'], { unlockRef: 'ecosystem-explorer' }),
  item('central.sticker.hub-wave', 'central', 'Hub Wave sticker', 'A welcome sticker for everyone.', 'cosmetic', null, ['free']),
  // --- Shared entitlements (identical id/price to Slice C games) ---
  item('shared.theme.nebula', 'shared', 'Nebula Theme', 'Shared nebula theme recognised across projects.', 'cosmetic', 50, ['paid', 'vip']),
  item('shared.theme.aurora', 'shared', 'Aurora Theme', 'Shared aurora theme recognised across projects.', 'cosmetic', 50, ['paid', 'vip', 'achievement'], { unlockRef: 'shared-theme-explorer' }),
  item('shared.frame.aurora', 'shared', 'Aurora Profile Frame', 'Shared aurora profile frame.', 'cosmetic', 30, ['paid', 'achievement'], { unlockRef: 'shared-first-profile' }),
  item('shared.frame.ember', 'shared', 'Ember Profile Frame', 'Shared ember profile frame.', 'cosmetic', 30, ['paid']),
  item('shared.effect.sparkle', 'shared', 'Sparkle Portrait Effect', 'Shared sparkle portrait effect.', 'cosmetic', 20, ['free', 'achievement'], { unlockRef: 'shared-first-steps' }),
  item('shared.badge.sparkle', 'shared', 'Sparkle Badge', 'Shared sparkle badge.', 'cosmetic', 20, ['paid', 'achievement'], { unlockRef: 'shared-first-steps' }),
  item('shared.banner.aurora', 'shared', 'Aurora Profile Banner', 'Shared aurora profile banner.', 'cosmetic', 30, ['paid', 'vip']),
  item('shared.banner.starry-sky', 'shared', 'Starry Sky Banner', 'Shared VIP starry sky banner.', 'cosmetic', 40, ['vip']),
]);

const byId = new Map(TOKEN_CATALOGUE.map((i) => [i.id, i]));
export const tokenCatalogueItem = (id) => (typeof id === 'string' ? byId.get(id) ?? null : null);
export const tokenCatalogueForProject = (project) =>
  TOKEN_CATALOGUE.filter((i) => i.project === project || i.shared);
export const purchasableNow = (entry) =>
  entry?.project === PURCHASABLE_NOW_PROJECT && entry.purchasable === true;

const ROLE_RANK = { guest: -1, user: 0, member: 0, player: 0, vip: 1, moderator: 2, admin: 3, developer: 4, owner: 5 };
const isVipRole = (role) =>
  typeof role === 'string' &&
  Object.prototype.hasOwnProperty.call(ROLE_RANK, role.trim().toLowerCase()) &&
  ROLE_RANK[role.trim().toLowerCase()] >= ROLE_RANK.vip;

/**
 * Display/entitlement decision. Fail closed: unknown items own nothing
 * and nothing here ever authorises checkout, redemption or a grant.
 * subject: { ownedIds?, achievementIds?, role?, signedIn?, previewOnly? }
 */
export function catalogueDecision(entryOrId, subject = {}) {
  const entry = typeof entryOrId === 'string' ? tokenCatalogueItem(entryOrId) : entryOrId;
  if (!entry || !byId.has(entry.id)) {
    return { state: 'unavailable', owned: false, canPurchase: false, label: 'Unavailable', message: 'This item is not in the catalogue.' };
  }
  const ownedIds = Array.isArray(subject.ownedIds) ? subject.ownedIds : [];
  const achievementIds = Array.isArray(subject.achievementIds) ? subject.achievementIds : [];
  if (ownedIds.includes(entry.id) || ownedIds.includes(entry.entitlementKey)) {
    return { state: 'owned', owned: true, canPurchase: false, label: 'Owned', message: 'Already in your collection.' };
  }
  if (entry.routes.includes('free')) {
    return { state: 'free', owned: true, canPurchase: false, label: 'Free', message: 'Free for everyone — no tokens needed.' };
  }
  if (entry.routes.includes('achievement') && entry.unlockRef && achievementIds.includes(entry.unlockRef)) {
    return { state: 'owned', owned: true, canPurchase: false, label: 'Unlocked', message: 'Unlocked by achievement.' };
  }
  if (entry.routes.includes('vip') && isVipRole(subject.role) && !entry.routes.includes('paid')) {
    return { state: 'owned', owned: true, canPurchase: false, label: 'VIP included', message: 'Included with VIP membership.' };
  }
  if (subject.previewOnly) {
    return { state: 'preview', owned: false, canPurchase: false, label: 'Preview', message: 'Public preview only — sign in to the project app to see your own collection. Nothing is sold here.' };
  }
  if (entry.routes.includes('vip') && !isVipRole(subject.role) && !entry.routes.includes('paid')) {
    return { state: 'vip-locked', owned: false, canPurchase: false, label: 'VIP only', message: 'Available to VIP members.' };
  }
  if (entry.routes.includes('achievement') && !entry.routes.includes('paid')) {
    return { state: 'achievement-locked', owned: false, canPurchase: false, label: 'Achievement', message: 'Unlock this through play or participation — it cannot be bought.' };
  }
  if (!TOKEN_CHECKOUT_ENABLED || !TOKEN_REDEMPTION_ENABLED) {
    return {
      state: 'checkout-disabled', owned: false, canPurchase: false,
      label: purchasableNow(entry) ? 'Checkout not open yet' : 'Preview — not on sale yet',
      message: purchasableNow(entry)
        ? 'Sanctuary is the first project where token items will be purchasable, but checkout and redemption are still switched off while testing finishes. No tokens have been taken.'
        : 'This project\u2019s own token items are shown as a preview. Only Sanctuary items are purchasable first, and checkout is still switched off. No tokens have been taken.',
    };
  }
  return { state: 'checkout-disabled', owned: false, canPurchase: false, label: 'Unavailable', message: 'Purchasing is not available.' };
}

export const routeLabel = (route) =>
  ({ free: 'Free', achievement: 'Achievement', vip: 'VIP', paid: 'Tokens' })[route] ?? 'Locked';

export function validateTokenCatalogue(items = TOKEN_CATALOGUE) {
  const errors = [];
  const seen = new Set();
  for (const entry of items) {
    if (seen.has(entry.id)) errors.push(`duplicate id ${entry.id}`);
    seen.add(entry.id);
    if (!TOKEN_CATALOGUE_PROJECTS.includes(entry.project)) errors.push(`bad project ${entry.id}`);
    if (!TOKEN_CATALOGUE_KINDS.includes(entry.kind)) errors.push(`non-cosmetic/QoL kind ${entry.id}`);
    if (!entry.routes.length || entry.routes.some((r) => !TOKEN_CATALOGUE_ROUTES.includes(r))) errors.push(`bad routes ${entry.id}`);
    if (entry.routes.includes('paid')) {
      if (!Number.isInteger(entry.priceTokens) || (entry.priceTokens ?? 0) <= 0) errors.push(`paid item needs token price ${entry.id}`);
      if (entry.project === 'guild' && ((entry.priceTokens ?? 0) < 20 || (entry.priceTokens ?? 0) > 50)) errors.push(`guild price outside 20-50 ${entry.id}`);
    } else if (entry.priceTokens !== null && (!Number.isInteger(entry.priceTokens) || entry.priceTokens < 20 || entry.priceTokens > 50)) errors.push(`catalogue price outside 20-50 ${entry.id}`);
    if (entry.routes.includes('achievement') && !entry.unlockRef) errors.push(`achievement item needs unlockRef ${entry.id}`);
    if (entry.shared !== (entry.project === 'shared')) errors.push(`shared flag mismatch ${entry.id}`);
  }
  for (const project of ['guild', 'sanctuary', 'studio', 'central']) {
    if (!items.some((i) => i.project === project)) errors.push(`project ${project} has no own items`);
  }
  if (TOKEN_CHECKOUT_ENABLED || TOKEN_REDEMPTION_ENABLED) errors.push('checkout/redemption must stay flag-off');
  return errors;
}
