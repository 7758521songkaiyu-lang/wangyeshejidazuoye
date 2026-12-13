import { API_BASE } from '../utils/env';

/**
 * uni.request 的统一封装（对应实验十一的请求层）
 * - 统一 baseURL 与超时
 * - 统一解包 { code, message, data }
 * - 业务错误统一 toast，调用方只需处理成功分支
 */
export function request({ url, method = 'GET', data, header = {}, loading = false }) {
  if (loading) uni.showLoading({ title: '加载中', mask: true });

  return new Promise((resolve, reject) => {
    uni.request({
      url: `${API_BASE}/api${url}`,
      method,
      data,
      timeout: 15000,
      header: { 'Content-Type': 'application/json', ...header },
      success(res) {
        const body = res.data || {};

        if (res.statusCode === 429) {
          uni.showToast({ title: '请求过于频繁，请稍后再试', icon: 'none' });
          return reject(new Error('rate limited'));
        }
        if (res.statusCode >= 500) {
          uni.showToast({ title: '服务异常，请稍后再试', icon: 'none' });
          return reject(new Error('server error'));
        }
        if (body.code !== 0) {
          uni.showToast({ title: body.message || '请求失败', icon: 'none' });
          return reject(new Error(body.message || 'business error'));
        }
        resolve(body.data);
      },
      fail(err) {
        uni.showToast({ title: '网络连接失败', icon: 'none' });
        reject(err);
      },
      complete() {
        if (loading) uni.hideLoading();
      },
    });
  });
}

export const get = (url, data, opts = {}) => request({ url, data, ...opts });
export const post = (url, data, opts = {}) => request({ url, method: 'POST', data, ...opts });
