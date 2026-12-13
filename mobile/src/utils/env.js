/**
 * 多端环境配置。
 *
 * - H5：走 vite 代理（同源，无跨域），BASE 为空
 * - 小程序 / App：没有代理，必须写完整地址
 *
 * 小程序两个硬限制（踩过的坑，别再改回去）：
 * 1. 基础库已禁止 <image> 加载 http 链接 → 素材随包下发，assetUrl 映射到 /static
 * 2. 接口仍走 http → 必须在开发者工具「详情 → 本地设置」勾选
 *    「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」
 *
 * 后端不在本机（真机调试）时，把 MP_ORIGIN 改成电脑的局域网 IP，
 * 或在控制台执行 uni.setStorageSync('apiOrigin', 'http://192.168.x.x:3000')。
 */
const MP_ORIGIN = 'http://127.0.0.1:3000';

let BASE = '';

// #ifdef H5
BASE = '';
// #endif

// #ifndef H5
BASE = MP_ORIGIN;
// 运行时覆盖：换后端地址不必重新构建
try {
  const saved = uni.getStorageSync('apiOrigin');
  if (saved && /^https?:\/\//.test(saved)) {
    // 本机 / 局域网后端是裸 http，写成 https 会直接 TLS 握手失败
    // （控制台报「TLS 版本错误: HTTPS 证书错误」），这里自动纠正回 http
    const isLocal = /^https:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(
      saved
    );
    BASE = (isLocal ? saved.replace(/^https:/i, 'http:') : saved).replace(/\/+$/, '');
  }
} catch (e) {
  /* 存储不可用时用默认值 */
}
// #endif

export const API_BASE = BASE;

/**
 * 图片 / 音频地址解析。
 * 小程序端把 /uploads/xxx 映射到包内静态资源 /static/uploads/xxx（构建时随包下发），
 * 其余端仍走服务端地址。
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
