/**
 * 多端环境配置。
 * H5 走 vite 代理（同源，无跨域）；小程序 / App 没有代理，必须写完整域名。
 */
let BASE = '';

// #ifdef H5
BASE = '';
// #endif

// #ifndef H5
BASE = 'http://localhost:3000';
// #endif

export const API_BASE = BASE;

/** 把后端返回的 /uploads/xxx 拼成当前端可访问的完整地址 */
export function assetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  return BASE + path;
}
