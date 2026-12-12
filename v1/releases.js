(async () => {
  const list = document.getElementById('verified-release-list');
  const checked = document.getElementById('verified-release-checked');
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  try {
    const response = await fetch('./releases.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Release index unavailable');
    const index = await response.json();
    const releases = Array.isArray(index.releases) ? index.releases.filter((release) => {
      let url;
      try { url = new URL(release.downloadUrl); } catch { return false; }
      return release.status === 'approved' &&
        release.audience === 'public' &&
        release.platform === 'android' &&
        url.origin === 'https://github.com' &&
        url.pathname.startsWith('/platinumsoundz/SmartHub-Central/releases/download/') &&
        /^[a-f0-9]{64}$/i.test(release.sha256 || '') &&
        /^[a-f0-9]{64}$/i.test(release.signingCertificateSha256 || '') &&
        Number.isInteger(release.versionCode) &&
        typeof release.packageId === 'string' &&
        release.packageId.includes('.');
    }) : [];
    list.replaceChildren();
    if (releases.length === 0) {
      list.append(make('p', 'release-empty', 'No approved public APK releases are available yet. Temporary debug archives below may require private repository access and expire; they are not permanent public releases.'));
    } else {
      for (const release of releases) {
        const card = make('article', 'verified-release-card');
        const copy = make('div', 'verified-release-copy');
        copy.append(make('h4', 'verified-release-title', release.projectName + ' · v' + release.version));
        copy.append(make('small', '', 'Verified public APK · ' + release.packageId + ' · version code ' + release.versionCode));
        if (release.releaseNotes) copy.append(make('p', '', release.releaseNotes));
        const link = make('a', 'button primary', 'Download verified APK ');
        const glyph = make('span', '', '↓');
        glyph.setAttribute('aria-hidden', 'true');
        link.append(glyph, make('span', 'visually-hidden', '(opens in a new tab)'));
        link.href = release.downloadUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        card.append(copy, link);
        list.append(card);
      }
    }
    checked.textContent = index.checkedAt ? 'Index checked ' + new Date(index.checkedAt).toLocaleString() : 'Release index checked';
  } catch {
    list.replaceChildren(make('p', 'release-empty', 'The verified release index could not be loaded. Existing temporary build links remain separate below.'));
    checked.textContent = 'Release index unavailable';
  }
})();
