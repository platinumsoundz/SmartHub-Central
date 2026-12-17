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
export const TOKEN_CATALOGUE_PROJECTS = ['smarthub', 'smarthub-central', 'guild', 'sanctuary', 'platinum-studio', 'shared'];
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
  unlockRef: extra.unlockRef ?? null, aliases: Object.freeze([...(extra.aliases ?? [])]), access: extra.access ?? (routes.includes('vip') ? 'vip' : routes.length === 1 && routes[0] === 'paid' ? 'supporter' : 'standard'),
});

export const TOKEN_CATALOGUE = Object.freeze([
  // GENERATED from SmartHub canonical registry (docs/token-catalogue-registry.json); do not hand-edit ids/prices/routes.
  item("shared.theme-nebula", "shared", "Nebula Theme", "Nebula Theme \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:shared.theme-nebula", "aliases": ["theme:nebula", "theme_nebula"]}),
  item("shared.theme-aurora", "shared", "Aurora Theme", "Aurora Theme \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:shared.theme-aurora", "aliases": ["theme:aurora", "theme_aurora"]}),
  item("shared.theme-celestial", "shared", "Celestial Theme", "Celestial Theme \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:shared.theme-celestial", "aliases": ["theme:celestial", "theme_celestial"]}),
  item("shared.theme-eclipse", "shared", "Eclipse Theme", "Eclipse Theme \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "vip", "achievement"], {"unlockRef": "catalogue-achievement:shared.theme-eclipse", "aliases": ["theme:eclipse", "theme_eclipse"]}),
  item("shared.frame-starlight-ring", "shared", "Starlight Ring Frame", "Starlight Ring Frame \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:shared.frame-starlight-ring"}),
  item("shared.effect-constellation", "shared", "Constellation Profile Effect", "Constellation Profile Effect \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 40, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:shared.effect-constellation"}),
  item("shared.badge-starborn", "shared", "Starborn Badge", "Starborn Badge \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "free"], {}),
  item("shared.sticker-sleeves-cast", "shared", "Sleeves Cast Sticker Pack", "Sleeves Cast Sticker Pack \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:shared.sticker-sleeves-cast"}),
  item("shared.music-sakura-haze", "shared", "Sakura Haze Menu Track Unlock", "Sakura Haze Menu Track Unlock \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:shared.music-sakura-haze"}),
  item("shared.music-darkness-awaits", "shared", "Darkness Awaits Track Unlock", "Darkness Awaits Track Unlock \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "vip", "achievement"], {"unlockRef": "catalogue-achievement:shared.music-darkness-awaits"}),
  item("shared.picture-book-one-covers", "shared", "Book One Cover Picture Pack", "Book One Cover Picture Pack \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 40, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:shared.picture-book-one-covers"}),
  item("shared.title-supporter", "shared", "Ecosystem Supporter Title", "Ecosystem Supporter Title \u2014 cosmetic catalogue item shared across projects. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid"], {}),
  item("smarthub.theme-command-deck", "smarthub", "Command Deck Hub Theme", "Command Deck Hub Theme \u2014 cosmetic catalogue item for smarthub. Preview only while checkout and redemption are switched off.", "cosmetic", 40, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:smarthub.theme-command-deck"}),
  item("smarthub.frame-hub-keeper", "smarthub", "Hub Keeper Frame", "Hub Keeper Frame \u2014 cosmetic catalogue item for smarthub. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:smarthub.frame-hub-keeper"}),
  item("smarthub.effect-signal-pulse", "smarthub", "Signal Pulse Profile Effect", "Signal Pulse Profile Effect \u2014 cosmetic catalogue item for smarthub. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:smarthub.effect-signal-pulse"}),
  item("smarthub.qol-extra-profile-presets", "smarthub", "Extra Profile Preset Slots", "Extra Profile Preset Slots \u2014 qol catalogue item for smarthub. Preview only while checkout and redemption are switched off.", "qol", 40, ["paid", "vip", "achievement"], {"unlockRef": "catalogue-achievement:smarthub.qol-extra-profile-presets"}),
  item("smarthub.badge-ecosystem-explorer", "smarthub", "Ecosystem Explorer Badge", "Ecosystem Explorer Badge \u2014 cosmetic catalogue item for smarthub. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "free"], {}),
  item("smarthub-central.theme-showcase-noir", "smarthub-central", "Showcase Noir Central Theme", "Showcase Noir Central Theme \u2014 cosmetic catalogue item for smarthub-central. Preview only while checkout and redemption are switched off.", "cosmetic", 40, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:smarthub-central.theme-showcase-noir"}),
  item("smarthub-central.banner-launch-wall", "smarthub-central", "Launch Wall Banner", "Launch Wall Banner \u2014 cosmetic catalogue item for smarthub-central. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:smarthub-central.banner-launch-wall"}),
  item("smarthub-central.picture-release-posters", "smarthub-central", "Release Poster Picture Pack", "Release Poster Picture Pack \u2014 cosmetic catalogue item for smarthub-central. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:smarthub-central.picture-release-posters"}),
  item("smarthub-central.badge-first-download", "smarthub-central", "First Download Badge", "First Download Badge \u2014 cosmetic catalogue item for smarthub-central. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "free"], {}),
  item("guild.frame-sanctuary-supporter", "guild", "Sanctuary Supporter Frame", "Sanctuary Supporter Frame \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.frame-sanctuary-supporter"}),
  item("guild.frame-aurora", "guild", "Aurora Frame", "Aurora Frame \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.frame-aurora"}),
  item("guild.frame-ember", "guild", "Ember Frame", "Ember Frame \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.frame-ember"}),
  item("guild.frame-crystal-halo", "guild", "Crystal Halo Frame", "Crystal Halo Frame \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.frame-crystal-halo"}),
  item("guild.frame-solar-crown", "guild", "Solar Crown Frame", "Solar Crown Frame \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "vip", "achievement"], {"unlockRef": "catalogue-achievement:guild.frame-solar-crown"}),
  item("guild.frame-void-prism", "guild", "Void Prism Frame", "Void Prism Frame \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid"], {}),
  item("guild.effect-sparkle", "guild", "Sparkle Effect", "Sparkle Effect \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "free"], {}),
  item("guild.effect-soft-glow", "guild", "Soft Glow Effect", "Soft Glow Effect \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.effect-soft-glow"}),
  item("guild.effect-comet-trail", "guild", "Comet Trail Effect", "Comet Trail Effect \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.effect-comet-trail"}),
  item("guild.effect-moonlight-aura", "guild", "Moonlight Aura Effect", "Moonlight Aura Effect \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.effect-moonlight-aura"}),
  item("guild.badge-sparkle", "guild", "Sparkle Badge", "Sparkle Badge \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "free"], {}),
  item("guild.badge-moon", "guild", "Moon Badge", "Moon Badge \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.badge-moon"}),
  item("guild.badge-flame", "guild", "Flame Badge", "Flame Badge \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.badge-flame"}),
  item("guild.badge-leaf", "guild", "Leaf Badge", "Leaf Badge \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.badge-leaf"}),
  item("guild.badge-cosmic", "guild", "Cosmic Badge", "Cosmic Badge \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.badge-cosmic"}),
  item("guild.badge-comet", "guild", "Comet Badge", "Comet Badge \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.badge-comet"}),
  item("guild.badge-crystal", "guild", "Crystal Badge", "Crystal Badge \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 25, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.badge-crystal"}),
  item("guild.badge-sunrise", "guild", "Sunrise Badge", "Sunrise Badge \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 25, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.badge-sunrise"}),
  item("guild.banner-aurora", "guild", "Aurora Banner", "Aurora Banner \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.banner-aurora"}),
  item("guild.banner-ember", "guild", "Ember Banner", "Ember Banner \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.banner-ember"}),
  item("guild.banner-tide", "guild", "Tide Banner", "Tide Banner \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.banner-tide"}),
  item("guild.banner-starry-sky", "guild", "Starry Sky Banner", "Starry Sky Banner \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 40, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.banner-starry-sky"}),
  item("guild.banner-moonlit-horizon", "guild", "Moonlit Horizon Banner", "Moonlit Horizon Banner \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 40, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.banner-moonlit-horizon"}),
  item("guild.banner-solar-flare", "guild", "Solar Flare Banner", "Solar Flare Banner \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "vip", "achievement"], {"unlockRef": "catalogue-achievement:guild.banner-solar-flare"}),
  item("guild.banner-crystal-garden", "guild", "Crystal Garden Banner", "Crystal Garden Banner \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid"], {}),
  item("guild.music-guild-lounge-pack", "guild", "Guild Lounge Music Pack", "Guild Lounge Music Pack \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.music-guild-lounge-pack"}),
  item("guild.qol-extra-playlist-slots", "guild", "Extra Guild Playlist Slots", "Extra Guild Playlist Slots \u2014 qol catalogue item for guild. Preview only while checkout and redemption are switched off.", "qol", 30, ["paid", "vip", "achievement"], {"unlockRef": "catalogue-achievement:guild.qol-extra-playlist-slots"}),
  item("guild.theme-loot-gold", "guild", "Loot Gold Theme", "Loot Gold Theme \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.theme-loot-gold", "aliases": ["theme_loot-gold"]}),
  item("guild.theme-dragon-scale", "guild", "Dragon Scale Theme", "Dragon Scale Theme \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "vip", "achievement"], {"unlockRef": "catalogue-achievement:guild.theme-dragon-scale", "aliases": ["theme_dragon-scale"]}),
  item("guild.theme-obsidian-rank", "guild", "Obsidian Rank Theme", "Obsidian Rank Theme \u2014 cosmetic catalogue item for guild. Preview only while checkout and redemption are switched off.", "cosmetic", 40, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:guild.theme-obsidian-rank", "aliases": ["theme_obsidian-rank"]}),
  item("sanctuary.theme-sanctuary-dawn", "sanctuary", "Sanctuary Dawn Theme", "Sanctuary Dawn Theme \u2014 cosmetic catalogue item for sanctuary. Preview only while checkout and redemption are switched off.", "cosmetic", 40, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:sanctuary.theme-sanctuary-dawn"}),
  item("sanctuary.frame-garden-arch", "sanctuary", "Garden Arch Frame", "Garden Arch Frame \u2014 cosmetic catalogue item for sanctuary. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:sanctuary.frame-garden-arch"}),
  item("sanctuary.effect-petal-drift", "sanctuary", "Petal Drift Profile Effect", "Petal Drift Profile Effect \u2014 cosmetic catalogue item for sanctuary. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:sanctuary.effect-petal-drift"}),
  item("sanctuary.sticker-sanctuary-garden", "sanctuary", "Sanctuary Garden Sticker Pack", "Sanctuary Garden Sticker Pack \u2014 cosmetic catalogue item for sanctuary. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "free"], {}),
  item("sanctuary.music-sanctuary-ambience", "sanctuary", "Sanctuary Ambience Track Unlock", "Sanctuary Ambience Track Unlock \u2014 cosmetic catalogue item for sanctuary. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:sanctuary.music-sanctuary-ambience"}),
  item("sanctuary.title-garden-keeper", "sanctuary", "Garden Keeper Title", "Garden Keeper Title \u2014 cosmetic catalogue item for sanctuary. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid"], {}),
  item("platinum-studio.template-anime-scene-pack", "platinum-studio", "Anime Scene Template Pack", "Anime Scene Template Pack \u2014 cosmetic catalogue item for platinum-studio. Preview only while checkout and redemption are switched off.", "cosmetic", 50, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:platinum-studio.template-anime-scene-pack"}),
  item("platinum-studio.template-comic-panel-pack", "platinum-studio", "Comic Panel Template Pack", "Comic Panel Template Pack \u2014 cosmetic catalogue item for platinum-studio. Preview only while checkout and redemption are switched off.", "cosmetic", 40, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:platinum-studio.template-comic-panel-pack"}),
  item("platinum-studio.export-preset-vertical-short", "platinum-studio", "Vertical Short Export Preset", "Vertical Short Export Preset \u2014 qol catalogue item for platinum-studio. Preview only while checkout and redemption are switched off.", "qol", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:platinum-studio.export-preset-vertical-short"}),
  item("platinum-studio.export-preset-cinema-grade", "platinum-studio", "Cinema Grade Export Preset", "Cinema Grade Export Preset \u2014 qol catalogue item for platinum-studio. Preview only while checkout and redemption are switched off.", "qol", 50, ["paid", "vip", "achievement"], {"unlockRef": "catalogue-achievement:platinum-studio.export-preset-cinema-grade"}),
  item("platinum-studio.qol-extra-project-slots", "platinum-studio", "Extra Studio Project Slots", "Extra Studio Project Slots \u2014 qol catalogue item for platinum-studio. Preview only while checkout and redemption are switched off.", "qol", 40, ["paid", "vip", "achievement"], {"unlockRef": "catalogue-achievement:platinum-studio.qol-extra-project-slots"}),
  item("platinum-studio.theme-studio-midnight", "platinum-studio", "Studio Midnight Theme", "Studio Midnight Theme \u2014 cosmetic catalogue item for platinum-studio. Preview only while checkout and redemption are switched off.", "cosmetic", 30, ["paid", "achievement"], {"unlockRef": "catalogue-achievement:platinum-studio.theme-studio-midnight"}),
  item("platinum-studio.sound-pack-ui-clicks", "platinum-studio", "Studio UI Sound Pack", "Studio UI Sound Pack \u2014 cosmetic catalogue item for platinum-studio. Preview only while checkout and redemption are switched off.", "cosmetic", 20, ["paid", "free"], {}),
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
  if (ownedIds.includes(entry.id) || ownedIds.includes(entry.entitlementKey) || (entry.aliases ?? []).some((a) => ownedIds.includes(a))) {
    return { state: 'owned', owned: true, canPurchase: false, label: 'Owned', message: 'Already in your collection.' };
  }
  if (entry.routes.includes('free')) {
    return { state: 'free-claim', owned: false, canPurchase: false, label: 'Free claim', message: 'Free to claim when claiming opens — no tokens needed, nothing granted yet.' };
  }
  if (entry.routes.includes('achievement') && entry.unlockRef && achievementIds.includes(entry.unlockRef)) {
    return { state: 'owned', owned: true, canPurchase: false, label: 'Unlocked', message: 'Unlocked by achievement.' };
  }
  if (entry.routes.includes('vip') && isVipRole(subject.role)) {
    return { state: 'owned', owned: true, canPurchase: false, label: 'VIP included', message: 'Included with VIP membership.' };
  }
  if (subject.previewOnly) {
    return { state: 'preview', owned: false, canPurchase: false, label: 'Preview', message: 'Public preview only — sign in to the project app to see your own collection. Nothing is sold here.' };
  }
  if (entry.routes.includes('vip') && !isVipRole(subject.role) && entry.access === 'vip') {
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
  for (const project of ['smarthub', 'smarthub-central', 'guild', 'sanctuary', 'platinum-studio']) {
    if (!items.some((i) => i.project === project)) errors.push(`project ${project} has no own items`);
  }
  if (TOKEN_CHECKOUT_ENABLED || TOKEN_REDEMPTION_ENABLED) errors.push('checkout/redemption must stay flag-off');
  return errors;
}
