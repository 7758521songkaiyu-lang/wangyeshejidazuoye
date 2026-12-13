import { API_BASE } from '../utils/env';

/**
 * uni.request 的统一封装（对应实验十一的请求层）
 * - 统一 baseURL 与超时
 * - 统一解包 { code, message, data }
 * - 业务错误统一 toast，调用方只需处理成功分支
 * - 失败一律 reject，并带上可读的 message，方便页面做错误态
 */
export function request({ url, method = 'GET', data, header = {}, loading = false, silent = false }) {
  if (loading) uni.showLoading({ title: '加载中', mask: true });

  const fullUrl = `${API_BASE}/api${url}`;

  return new Promise((resolve, reject) => {
    uni.request({
      url: fullUrl,
      method,
      data,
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
        // 小程序最常见的一种失败：域名没加白名单 / 没关校验
        const tip = /domain list|not in domain|legal domain/i.test(msg)
          ? '域名未配置：详情→本地设置里勾选「不校验合法域名」'
          : '网络连接失败，请确认后端已启动';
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
