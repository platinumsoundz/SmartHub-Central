export function validatePublicProjectLinks(projects, trustedOrigins) {
  if (!Array.isArray(projects)) throw new Error("public projects must be an array");
  if (!Array.isArray(trustedOrigins)) throw new Error("trusted origins must be an explicit allow-list");
  const failures = [];
  for (const project of projects) {
    const web = project.web;
    if (!web || web.url === null) continue;
    const label = project.id + " public web destination";
    let url;
    try { url = new URL(web.url); } catch { failures.push(label + " must be a valid URL"); continue; }
    if (url.protocol !== "https:") failures.push(label + " must use HTTPS");
    if (url.username || url.password) failures.push(label + " must not contain URL credentials");
    if (url.origin !== web.urlOrigin && !trustedOrigins.includes(url.origin)) {
      failures.push(label + " origin must exactly match the trusted-origin allow-list");
    }
    if (web.launchMode !== "external") failures.push(label + " must launch externally");
    if (web.embedAllowed !== false) failures.push(label + " must not be embeddable");
    if (web.status === "preview") {
      if (web.preview !== true) failures.push(label + " preview must be explicitly labelled");
      if (!/preview|test|beta/i.test(web.label ?? "")) failures.push(label + " preview link label must say preview, test or beta");
    } else if (web.status === "verified") {
      if (web.preview !== false) failures.push(label + " verified destination must not be marked preview");
    } else {
      failures.push(label + " must be verified or explicitly labelled preview");
    }
  }
  if (failures.length) throw new Error(failures.join("; "));
  return true;
}
