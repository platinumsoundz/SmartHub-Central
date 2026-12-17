// SmartHub Central token catalogue — public preview only (Slice B, 2026-12-16).
// Central never sells anything, holds accounts, or duplicates payment or
// entitlement state: this renders catalogue information only, with every
// buy control disabled. Each project has its own distinct items; shared
// entitlements are labelled. Only Sanctuary items are purchasable first,
// and checkout/redemption are flag-off everywhere. No storage, no fetch,
// no credentials. Rendering is textContent/DOM only (XSS-safe).
import { TOKEN_CATALOGUE, catalogueDecision, routeLabel } from './token-catalogue.mjs';

const PROJECT_LABEL = {
  smarthub: 'SmartHub', 'smarthub-central': 'SmartHub Central',
  guild: 'The Guild', sanctuary: 'The Sanctuary',
  'platinum-studio': 'Platinum Studio', shared: 'Shared',
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function renderTokenCatalogue(root, filter = 'smarthub-central') {
  if (!root) return;
  root.replaceChildren();
  const items = TOKEN_CATALOGUE.filter((entry) =>
    filter === 'all' ? true : filter === 'shared' ? entry.shared : entry.project === 'smarthub-central');
  const list = el('ul', 'token-catalogue-grid');
  for (const entry of items) {
    const decision = catalogueDecision(entry, { previewOnly: true });
    const card = el('li', 'token-catalogue-card');
    card.append(el('p', 'token-catalogue-title', entry.name));
    card.append(el('p', 'token-catalogue-meta',
      `${PROJECT_LABEL[entry.project]} · ${entry.kind === 'qol' ? 'Quality of life' : 'Cosmetic'}${entry.shared ? ' · Shared entitlement' : ''}`));
    card.append(el('p', 'token-catalogue-meta', entry.description));
    const badges = el('ul', 'token-catalogue-badges');
    badges.setAttribute('aria-label', 'Ways to get this item');
    for (const route of entry.routes) badges.append(el('li', '', routeLabel(route)));
    if (entry.priceTokens !== null) badges.append(el('li', '', `${entry.priceTokens} tokens`));
    card.append(badges);
    const noteId = `token-catalogue-${entry.id.replaceAll('.', '-')}`;
    const button = el('button', '', decision.label);
    button.type = 'button';
    button.disabled = true;
    button.setAttribute('aria-describedby', noteId);
    card.append(button);
    const note = el('p', 'token-catalogue-meta', decision.message);
    note.id = noteId;
    card.append(note);
    list.append(card);
  }
  root.append(list);
}

const root = document.getElementById('token-catalogue-list');
if (root) {
  renderTokenCatalogue(root, 'smarthub-central');
  for (const button of document.querySelectorAll('[data-token-catalogue-filter]')) {
    button.addEventListener('click', () => {
      for (const other of document.querySelectorAll('[data-token-catalogue-filter]')) {
        other.setAttribute('aria-pressed', String(other === button));
      }
      renderTokenCatalogue(root, button.dataset.tokenCatalogueFilter);
    });
  }
}
