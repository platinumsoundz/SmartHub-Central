import {
  CHANNEL_METADATA, deriveReleaseHistory, summariseReleaseHistory,
} from "./release-history.mjs";
import { isDownloadableDistributionItem } from "./distribution-gate.mjs";
import {
  deriveInstallGuidance, deriveReleaseReadiness,
  sortCatalogueProjects, summariseReleaseReadiness,
} from "./release-readiness.mjs";

(() => {
  const byId = (id) => document.getElementById(id);
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  const state = { config: {}, catalogue: null, projects: [], releaseEntries: [], releaseChannel: "all" };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("open");
        toggle.focus();
      }
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("open");
      }
    });
  }

  const year = byId("year");
  if (year) year.textContent = String(new Date().getFullYear());

  function setStatus(id, message) {
    const target = byId(id);
    if (target) target.textContent = message;
  }

  async function readJson(url) {
    const response = await fetch(url, { cache: "no-store", credentials: "omit" });
    if (!response.ok) throw new Error("Request failed: " + response.status);
    return response.json();
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function safeHttpsUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && Array.isArray(state.config.trustedOrigins) && state.config.trustedOrigins.includes(url.origin) ? url.href : null;
    } catch {
      return null;
    }
  }

  function safeDownloadUrl(value) {
    // Downloads, like project launches, must use an explicitly trusted Vercel origin.
    // GitHub repository and release URLs are never rendered as user-facing links.
    return safeHttpsUrl(value);
  }

  function makeAction(label, href, className, download) {
    if (download) {
      const safeUrl = safeDownloadUrl(href);
      if (!safeUrl) {
        const disabled = element("span", "store-action is-disabled", label + " unavailable");
        disabled.setAttribute("aria-disabled", "true");
        return disabled;
      }
      const link = element("a", className || "store-action", label);
      link.href = safeUrl;
      link.rel = "noopener noreferrer";
      return link;
    }
    const safeUrl = safeHttpsUrl(href);
    if (!safeUrl) {
      const disabled = element("span", "store-action is-disabled", label + " unavailable");
      disabled.setAttribute("aria-disabled", "true");
      return disabled;
    }
    const link = element("a", className || "store-action", label);
    link.href = safeUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const glyph = element("span", "", "↗");
    glyph.setAttribute("aria-hidden", "true");
    link.append(glyph, element("span", "visually-hidden", "(opens in a new tab)"));
    return link;
  }

  function renderProjects() {
    const grid = byId("project-grid");
    const count = byId("project-count");
    const search = (byId("project-search")?.value ?? "").trim().toLowerCase();
    const category = byId("project-category")?.value ?? "all";
    if (!grid) return;

    const sort = byId("project-sort")?.value ?? "name";
    const isDownloadReady = (project) => {
      const android = project.android;
      return (android?.releaseStatus === "available" && !!safeHttpsUrl(android.downloadUrl) &&
        /^[a-f0-9]{64}$/i.test(android.sha256 || "") &&
        /^[a-f0-9]{64}$/i.test(android.signingCertificateSha256 || "")) ||
        (project.desktop?.status === "available" && !!safeHttpsUrl(project.desktop.downloadUrl));
    };
    const filtered = sortCatalogueProjects(state.projects.filter((project) => {
      const matchesSearch = !search || [project.name, project.category, project.description].join(" ").toLowerCase().includes(search);
      const matchesCategory = category === "all" || project.category === category;
      return matchesSearch && matchesCategory;
    }), sort, isDownloadReady);

    grid.replaceChildren();
    if (count) count.textContent = filtered.length + " AVAILABLE";
    const clear = byId("project-clear");
    if (clear) clear.disabled = !search && category === "all" && sort === "name";
    const status = byId("project-results-status");
    if (status) status.textContent = filtered.length === 0
      ? "No public apps match that search."
      : filtered.length + (filtered.length === 1 ? " public app" : " public apps") + " shown.";

    if (filtered.length === 0) {
      grid.append(element("p", "store-empty", "No public apps match that search."));
      return;
    }

    for (const project of filtered) {
      const card = element("article", "store-card");
      const top = element("div", "store-card-top");
      top.append(element("span", "store-category", project.category));
      top.append(element("span", "store-audience", project.web?.preview ? "Public preview" : "Public listing"));
      card.append(top);
      card.append(element("h3", "store-card-title", project.name));
      card.append(element("p", "store-card-description", project.description));

      const status = element("div", "store-status");
      const android = project.android;
      // Public channel only: owner-tester/debug-signed builds (the retired
      // Sanctuary tester APKs) must never render a download on Central,
      // even if catalogue data is flipped back to owner-tester.
      const androidReady = android?.releaseStatus === "available" && android.distributionChannel === "public" && android.debugSigned !== true && safeHttpsUrl(android.downloadUrl) &&
        /^[a-f0-9]{64}$/i.test(android.sha256 || "") && /^[a-f0-9]{64}$/i.test(android.signingCertificateSha256 || "") &&
        Number.isInteger(android.versionCode) && android.versionCode > 0 && typeof android.packageId === "string" && android.packageId.includes(".");
      const pwaReady = project.pwa?.status === "verified" && !!safeHttpsUrl(project.pwa.url);
      const iosReady = project.ios?.status === "available" && !!safeHttpsUrl(project.ios.storeUrl);
      const desktopReady = project.desktop?.status === "available" && !!safeHttpsUrl(project.desktop.downloadUrl) && /^[a-f0-9]{64}$/i.test(project.desktop.sha256 || "");
      const platformStates = [
        ["Web", (project.web?.status === "verified" || project.web?.status === "preview") && !!safeHttpsUrl(project.web.url)],
        ["PWA", pwaReady],
        ["Android", androidReady],
        ["iOS", iosReady],
        ["Desktop", desktopReady],
      ];
      for (const [label, available] of platformStates) {
        status.append(element("span", available ? "platform-available" : "platform-pending", label + (available ? " available" : " pending")));
      }
      card.append(status);

      const actions = element("div", "store-card-actions");
      if ((project.web?.status === "verified" || project.web?.status === "preview") && project.web?.url) {
        actions.append(makeAction(project.web.preview ? (project.web.label || "Open preview") + " (preview)" : (project.web.label || "Open website"), project.web.url, "store-action store-action-primary"));
      } else {
        actions.append(element("span", "store-action is-disabled", "Website pending"));
      }

      if (pwaReady) {
        actions.append(makeAction("Open installable web app", project.pwa.url, "store-action"));
      }
      if (iosReady) {
        actions.append(makeAction("App Store", project.ios.storeUrl, "store-action"));
      }
      if (desktopReady) {
        actions.append(makeAction("Desktop download", project.desktop.downloadUrl, "store-action"));
      }

      if (androidReady) {
        actions.append(makeAction("Download standalone Android APK", android.downloadUrl, "store-action"));
      } else {
        actions.append(element("span", "store-action is-disabled", "Standalone Android APK pending verification"));
      }
      card.append(actions);
      card.append(element("p", "store-card-footnote", "Public listing only. Each project independently operates its own services."));
      grid.append(card);
    }
  }

  // Manifest-driven downloads (assets/release-manifest.json): pending
  // entries render as honest no-download cards; a download action appears
  // only for published entries carrying URL + SHA-256 + signing hash +
  // versionCode on a Central-hosted/allow-listed origin.
  function isPublishedDownload(entry) {
    return entry?.status === "published" && safeDownloadUrl(entry.downloadUrl) &&
      /^[a-f0-9]{64}$/.test(entry.sha256 || "") &&
      /^[a-f0-9]{64}$/.test(entry.signingCertificateSha256 || "") &&
      Number.isInteger(entry.versionCode) && entry.versionCode > 0;
  }

  function renderReleases(entries) {
    const target = byId("release-grid");
    if (!target) return;
    if (Array.isArray(entries)) state.releaseEntries = entries;
    renderReleaseHistory(state.releaseEntries);
    target.replaceChildren();
    const all = state.releaseEntries;
    const visible = all.filter((e) => state.releaseChannel === "all" || e.channel === state.releaseChannel);
    if (all.length === 0) {
      setStatus("release-status", "No approved public releases listed yet.");
      target.append(element("div", "release-empty", "There are no approved public APK releases yet. Debug builds and temporary CI artifacts are not public downloads unless explicitly owner-approved and labelled tester in the distribution list below."));
      return;
    }
    const readiness = summariseReleaseReadiness(visible);
    setStatus("release-readiness-status", readiness.summary);
    const downloads = visible.filter(isPublishedDownload).length;
    setStatus("release-status", visible.length + (visible.length === 1 ? " release" : " releases") +
      " listed, " + downloads + (downloads === 1 ? " download" : " downloads") + " available.");
    if (visible.length === 0) {
      target.append(element("div", "release-empty", "No " + state.releaseChannel + " releases listed yet."));
      return;
    }
    for (const entry of visible) {
      const card = element("article", "release-card");
      const details = element("div", "release-card-details");
      details.append(element("h3", "release-card-title",
        (entry.name || entry.app) + " · v" + entry.versionName + (entry.versionCode ? " (" + entry.versionCode + ")" : "")));
      const published = isPublishedDownload(entry);
      details.append(element("small", "", published
        ? "Published · " + entry.channel + " · " + entry.packageId + " · SHA-256 " + entry.sha256.slice(0, 12) + "…"
        : "Pending · " + entry.channel + " · " + entry.packageId + " · no download yet"));
      if (entry.notes) details.append(element("small", "", entry.notes));
      const entryReadiness = deriveReleaseReadiness(entry);
      details.append(element("small", "release-readiness-line",
        "Release readiness: " + entryReadiness.doneCount + "/" + entryReadiness.totalSteps +
        " steps asserted" + (entryReadiness.nextOwnerStep
          ? " · Next owner step: " + entryReadiness.nextOwnerStep : "")));
      const guidance = deriveInstallGuidance(entry);
      const guidanceList = element("ul", "release-guidance");
      guidanceList.setAttribute("aria-label", guidance.heading);
      for (const step of guidance.steps) guidanceList.append(element("li", "", step));
      details.append(guidanceList);
      card.append(details);
      if (published) {
        card.append(makeAction("Download Android APK", entry.downloadUrl, "store-action store-action-primary", true));
      } else {
        const pending = element("span", "store-action is-disabled", "Download pending verification");
        pending.setAttribute("aria-disabled", "true");
        card.append(pending);
      }
      target.append(card);
    }
  }

  // Release history (assets/release-history.mjs): grouped per app, newest
  // first per channel, pending entries list their blockers and never get a
  // download action here — downloads live only on published release cards.
  function renderReleaseHistory(entries) {
    const legend = byId("channel-legend");
    if (legend) {
      legend.replaceChildren(...Object.values(CHANNEL_METADATA).map((channel) => {
        const item = element("li", "channel-legend-item");
        item.append(element("strong", "", channel.label + " — " + channel.audience));
        item.append(element("span", "", channel.description));
        if (channel.warning) item.append(element("span", "channel-warning", channel.warning));
        return item;
      }));
    }
    const target = byId("release-history-list");
    if (!target) return;
    const visible = (Array.isArray(entries) ? entries : [])
      .filter((e) => state.releaseChannel === "all" || e.channel === state.releaseChannel);
    const summary = summariseReleaseHistory(visible);
    setStatus("release-history-status", summary.summary);
    target.replaceChildren();
    if (visible.length === 0) {
      target.append(element("div", "release-empty",
        "No release history for this channel yet. Pending entries will appear here with their blockers; nothing is downloadable until the owner publishes a signed build."));
      return;
    }
    for (const group of deriveReleaseHistory(visible)) {
      const section = element("section", "release-history-group");
      section.setAttribute("aria-label", group.name + " release history");
      section.append(element("h4", "", group.name + (group.packageId ? " · " + group.packageId : "")));
      const list = element("ol", "release-history-entries");
      for (const entry of group.entries) {
        const item = element("li", "release-history-entry");
        const title = element("strong", "",
          "v" + entry.versionName + (entry.versionCode ? " (" + entry.versionCode + ")" : "") +
          " · " + entry.channelLabel + (entry.isLatest ? " · latest" : ""));
        item.append(title);
        if (entry.releasedAt) {
          const time = element("time", "", entry.releasedAt);
          time.dateTime = entry.releasedAt;
          item.append(time);
        } else {
          item.append(element("span", "", "Release date not asserted"));
        }
        if (entry.supersedes) item.append(element("span", "", "Supersedes v" + entry.supersedes));
        if (entry.channelWarning) item.append(element("span", "channel-warning", entry.channelWarning));
        item.append(element("span", "", entry.downloadable
          ? "Published with verified integrity — see the download card above."
          : "Pending, no download: " + entry.blockers.join("; ") + "."));
        list.append(item);
      }
      section.append(list);
      target.append(section);
    }
  }

  function renderUpdates(updates) {
    const target = byId("updates-list");
    if (!target) return;
    target.replaceChildren();
    if (!Array.isArray(updates) || updates.length === 0) {
      setStatus("updates-status", "Project updates are not connected yet.");
      const empty = element("div", "empty-update");
      const glyph = element("span", "", "✧");
      glyph.setAttribute("aria-hidden", "true");
      empty.append(glyph);
      const copy = element("div");
      copy.append(element("strong", "", "Project updates are not connected yet"));
      copy.append(element("p", "", "Release notes and announcements will appear here when trusted project feeds are available."));
      empty.append(copy);
      target.append(empty);
      return;
    }

    setStatus("updates-status", updates.length + (updates.length === 1 ? " project update" : " project updates") + " listed.");
    for (const update of updates) {
      const item = element("article", "update-card");
      item.append(element("small", "store-category", update.projectName || "Ecosystem update"));
      item.append(element("h3", "", update.title || "Project update"));
      item.append(element("p", "", update.summary || ""));
      if (update.publishedAt) {
        const time = element("time", "update-date", update.publishedAt);
        if (!Number.isNaN(Date.parse(update.publishedAt))) time.dateTime = update.publishedAt;
        item.append(time);
      }
      target.append(item);
    }
  }

  function populateCategoryFilter(projects) {
    const select = byId("project-category");
    if (!select) return;
    const categories = [...new Set(projects.map((project) => project.category).filter(Boolean))].sort();
    select.replaceChildren(new Option("All categories", "all"));
    for (const category of categories) select.add(new Option(category, category));
  }

  async function bootstrap() {
    try {
      state.config = await readJson("assets/runtime-config.json");
      // Central is intentionally anonymous: only same-origin static public
      // catalogue/release data is read, and readJson always omits credentials.
      state.catalogue = await readJson("assets/catalogue.json");
      state.projects = (state.catalogue.projects || []).filter(
        (project) => project.intendedAudience === "public",
      );
      populateCategoryFilter(state.projects);
      renderProjects();
      renderReleases(await readJson("assets/release-manifest.json")
        .then((data) => data.entries || [])
        .catch(() => []));
      renderUpdates(state.catalogue.updates || []);
    } catch (error) {
      const grid = byId("project-grid");
      if (grid) grid.replaceChildren(element("p", "store-empty", "The public catalogue could not be loaded. Please try again later."));
      setStatus("release-status", "Approved release information is temporarily unavailable.");
      setStatus("updates-status", "Project updates are temporarily unavailable.");
      console.error("Central public bootstrap failed:", error);
    }
  }
  bootstrap();
})();

// Public distribution manifest (Central's only download surface).
fetch("assets/distribution-manifest.json",{credentials:"omit"}).then(r=>r.ok?r.json():null).then(m=>{
  const host=document.querySelector("#distribution-list"); if(!host||!m) return;
  for(const item of m.items){const p=document.createElement("p");
    const tester=item.debugSigned===true||item.signing==="debug-signed"||item.channel==="tester";
    const downloadable=isDownloadableDistributionItem(item);
    const kindLabel=item.kind==="apk"?"APK":item.kind==="game-pack"?"Game pack":"Music pack";
    const expired=item.expiresAt&&!(Date.parse(item.expiresAt)>Date.now());
    p.textContent=downloadable?`${kindLabel}: ${item.name} ${item.version}${item.packageId?` (${item.packageId})`:""}${item.label?` — ${item.label}`:""} — ${(item.sizeBytes/1048576).toFixed(1)} MiB — SHA-256 ${item.sha256}${item.expiresAt?` — expires ${item.expiresAt.slice(0,10)}`:""}${item.notes?` — ${item.notes}`:""}`:expired?`${kindLabel}: ${item.name}${item.version?` ${item.version}`:""}${item.packageId?` (${item.packageId})`:""} — tester build expired ${item.expiresAt.slice(0,10)}; download no longer available`:`${kindLabel}: ${item.name}${item.packageId?` (${item.packageId})`:""} — ${item.statusLabel||"download pending"}${item.notes?` — ${item.notes}`:""}`;
    if(downloadable){const a=document.createElement("a");a.href=item.downloadUrl;a.textContent=tester?" Download tester APK (debug-signed)":" Download";a.rel="noopener noreferrer";p.append(a);}
    host.append(p);}
}).catch(()=>{});
