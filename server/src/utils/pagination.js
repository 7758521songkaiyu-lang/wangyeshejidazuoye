import { config } from '../config/index.js';

/**
 * 分页参数收敛：
 * - 非法/负数/小数一律回落到默认值
 * - pageSize 强制不超过上限（默认 50），防止一次拉全表
 */
export function normalizePaging(query) {
  const { defaultSize, maxSize } = config.page;

  let pageNo = Number.parseInt(query.pageNo ?? query.page ?? 1, 10);
  let pageSize = Number.parseInt(query.pageSize ?? query.size ?? defaultSize, 10);

  if (!Number.isFinite(pageNo) || pageNo < 1) pageNo = 1;
  if (!Number.isFinite(pageSize) || pageSize < 1) pageSize = defaultSize;
  if (pageSize > maxSize) pageSize = maxSize;
  if (pageNo > 100000) pageNo = 100000;

  return { pageNo, pageSize, offset: (pageNo - 1) * pageSize };
}

/** 排序字段白名单：只允许映射表内的列，杜绝 order by 注入 */
export function pickOrderBy(input, whitelist, fallback) {
  if (!input) return fallback;
  const key = String(input).trim();
  const [field, dirRaw] = key.split(/\s+/);
  const column = whitelist[field];
  if (!column) return fallback;
  const dir = String(dirRaw || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  return `${column} ${dir}`;
}
