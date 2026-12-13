export function now() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/** 转义 LIKE 通配符，避免用户输入 % / _ 时全表匹配 */
export function escapeLike(str) {
  return String(str).replace(/[\\%_]/g, (m) => `\\${m}`);
}
