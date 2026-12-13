import { API_BASE } from '../utils/env';

/**
 * 剔除 undefined / null / 空串参数。
 *
 * 踩过的坑（Bug 10）：列表页写过 `keyword: keyword.value || undefined`，
 * 小程序端 uni.request 会把 undefined 原样拼进 query，变成字面量字符串
 * `keyword=undefined`，后端就真的去 LIKE '%undefined%'，返回 0 条 ——
 * 请求成功、没有报错，页面只剩「没有找到相关文章」，极难排查。
 * H5 端会丢弃该键，所以同样的代码在浏览器里是正常的，更容易误判。
 */
function cleanParams(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return data;
  const out = {};
  Object.keys(data).forEach((k) => {
    const v = data[k];
    if (v === undefined || v === null || v === '') return;
    out[k] = v;
  });
  return out;
}

/**
 * uni.request 的统一封装（对应实验十一的请求层）
 * - 统一 baseURL 与超时
 * - 统一剔除空参数（见 cleanParams）
 * - 统一解包 { code, message, data }
 * - 业务错误统一 toast，调用方只需处理成功分支
 * - 失败一律 reject，并带上可读的 message，方便页面做错误态
 */
export function request({ url, method = 'GET', data, header = {}, loading = false, silent = false }) {
  if (loading) uni.showLoading({ title: '加载中', mask: true });

  const fullUrl = `${API_BASE}/api${url}`;
  const payload = cleanParams(data);

  return new Promise((resolve, reject) => {
    uni.request({
      url: fullUrl,
      method,
      data: payload,
      timeout: 15000,
      header: { 'Content-Type': 'application/json', ...header },
      success(res) {
        const body = res.data || {};

        if (res.statusCode === 429) {
          if (!silent) uni.showToast({ title: '请求过于频繁，请稍后再试', icon: 'none' });
          return reject(new Error('rate limited'));
        }
        if (res.statusCode === 404) {
          return reject(new Error('内容不存在或已下线'));
        }
        if (res.statusCode >= 500) {
          if (!silent) uni.showToast({ title: '服务异常，请稍后再试', icon: 'none' });
          return reject(new Error('服务异常，请稍后再试'));
        }
        if (body.code !== 0) {
          if (!silent) uni.showToast({ title: body.message || '请求失败', icon: 'none' });
          return reject(new Error(body.message || 'business error'));
        }
        resolve(body.data);
      },
      fail(err) {
        const msg = (err && err.errMsg) || '';
        // 小程序最常见的两类失败：域名没加白名单；地址协议写成了 https（后端是 http）
        let tip = '网络连接失败，请确认后端已启动';
        if (/domain list|not in domain|legal domain/i.test(msg)) {
          tip = '域名未配置：详情→本地设置里勾选「不校验合法域名」';
        } else if (/tls|ssl|certificate|证书/i.test(msg)) {
          tip = '接口地址协议不对：后端是 http，请在调试器执行 uni.removeStorageSync("apiOrigin") 后重新编译';
        }
        // 开发期把真实地址和错误打到控制台，方便定位
        console.error('[request fail]', fullUrl, msg);
        if (!silent) uni.showToast({ title: tip, icon: 'none', duration: 2500 });
        reject(new Error(tip));
      },
      complete() {
        if (loading) uni.hideLoading();
      },
    });
  });
}

export const get = (url, data, opts = {}) => request({ url, data, ...opts });
export const post = (url, data, opts = {}) => request({ url, method: 'POST', data, ...opts });
