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

/**
 * 图片 / 音频地址解析。
 * 小程序基础库已禁止 <image> 使用 http 链接，因此小程序端把 /uploads/xxx
 * 映射到包内静态资源 /static/uploads/xxx（构建时随包下发），其余端仍走服务端地址。
 */
export function assetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;

  // #ifdef MP
  if (path.indexOf('/uploads/') === 0) {
    return '/static' + path;
  }
  // #endif

  return BASE + path;
}
