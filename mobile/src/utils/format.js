/** 2026-11-21 09:21:00 -> 11-21 */
export function shortDate(str) {
  if (!str) return '';
  const s = String(str);
  return s.slice(5, 10);
}

/** 浏览数：1200 -> 1.2k */
export function formatViews(n) {
  const v = Number(n) || 0;
  return v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v);
}

/** 正文按空行拆段，供详情页逐段渲染 */
export function splitParagraphs(content) {
  if (!content) return [];
  return String(content)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}
