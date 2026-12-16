// Runtime gate for the public distribution manifest. The build-time
// validator (scripts/check-distribution.mjs) checks the committed file,
// but the browser must not trust a stale/tampered manifest at render time:
// an expired, unlabelled or integrity-free item renders as pending with
// no download link. Central stays anonymous/public-downloads only.
export function isDownloadableDistributionItem(item, now = Date.now()) {
  if (!item || item.status !== "published") return false;
  let url;
  try { url = new URL(item.downloadUrl); } catch { return false; }
  if (url.protocol !== "https:" || url.username || url.password) return false;
  if (!/^[a-f0-9]{64}$/.test(item.sha256 ?? "")) return false;
  if (!item.version || !(item.sizeBytes > 0)) return false;
  if (!(Date.parse(item.expiresAt ?? "") > now)) return false;
  if (item.kind === "apk" && !["debug-signed", "release-signed"].includes(item.signing)) return false;
  const tester = item.debugSigned === true || item.signing === "debug-signed" || item.channel === "tester";
  if (tester) {
    // Narrow owner-approved exception: all markers must agree, the label
    // must say tester + debug-signed, and approval must be recorded.
    if (item.channel !== "tester" || item.signing !== "debug-signed" || item.debugSigned !== true) return false;
    if (!/tester/i.test(item.label ?? "") || !/debug-signed/i.test(item.label ?? "")) return false;
    const a = item.ownerApproval;
    if (!a?.approvedBy?.trim() || Number.isNaN(Date.parse(a.approvedAt ?? "")) || !a.scope?.trim()) return false;
  }
  return true;
}
