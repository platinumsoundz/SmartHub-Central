const REDIRECT_KEYS = new Set(["redirect","next","return","continue","url","target","destination"]);
const hasBadEncoding = (value) => /%(?![0-9a-f]{2})/i.test(value);
const looksLikeRedirect = (value) => {
  const decoded = value.replace(/%2f/ig, "/").replace(/%5c/ig, "\\").toLowerCase();
  return decoded.startsWith("//") || decoded.startsWith("/\\") || /^[a-z][a-z0-9+.-]*:/i.test(decoded)
    || decoded.includes("://") || decoded.includes("\\\\");
};
/** Offline public-link target admission. Does not fetch or follow the URL. */
export function validatePublicLinkTarget(value, allowedOrigins) {
  if (typeof value !== "string" || !value || value.trim() !== value
    || value.includes("\\") || value.startsWith("//") || hasBadEncoding(value)
    || !Array.isArray(allowedOrigins) || allowedOrigins.length === 0) return { ok: false, reason: "invalid-input" };
  let url;
  try { url = new URL(value); } catch { return { ok: false, reason: "invalid-url" }; }
  if (url.protocol !== "https:" || url.username || url.password) return { ok: false, reason: "unsafe-url" };
  let decodedPath;
  try { decodedPath = decodeURIComponent(url.pathname); } catch { return { ok: false, reason: "invalid-path-encoding" }; }
  if (decodedPath.includes("\\") || decodedPath.startsWith("//")) return { ok: false, reason: "unsafe-path" };
  const origins = new Set();
  for (const origin of allowedOrigins) {
    if (typeof origin !== "string") return { ok: false, reason: "invalid-allowlist" };
    try {
      const parsed = new URL(origin);
      if (parsed.protocol !== "https:" || parsed.origin !== origin || parsed.pathname !== "/" || parsed.search || parsed.hash || parsed.username || parsed.password) return { ok: false, reason: "invalid-allowlist" };
      origins.add(parsed.origin);
    } catch { return { ok: false, reason: "invalid-allowlist" }; }
  }
  if (!origins.has(url.origin)) return { ok: false, reason: "origin-not-allowed" };
  for (const [key, entry] of url.searchParams) if (REDIRECT_KEYS.has(key.toLowerCase()) || looksLikeRedirect(entry)) return { ok: false, reason: "redirect-parameter" };
  return { ok: true, origin: url.origin, pathname: url.pathname };
}
