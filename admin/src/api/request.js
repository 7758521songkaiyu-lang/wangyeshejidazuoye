import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '../router';
import { useUserStore } from '../stores/user';

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// 请求拦截：统一带上 Bearer Token
request.interceptors.request.use(
  (config) => {
    const user = useUserStore();
    if (user.token) config.headers.Authorization = `Bearer ${user.token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

// 响应拦截：拆掉 { code, message, data } 外壳，业务失败统一提示
request.interceptors.response.use(
  (res) => {
    const body = res.data;
    if (body && typeof body.code !== 'undefined' && body.code !== 0) {
      ElMessage.error(body.message || '请求失败');
      return Promise.reject(new Error(body.message || '请求失败'));
    }
    return body?.data;
  },
  (error) => {
    const status = error.response?.status;
    const msg = error.response?.data?.message;

    if (status === 401) {
      const user = useUserStore();
      user.logout();
      ElMessage.warning(msg || '登录已过期，请重新登录');
      const current = router.currentRoute.value;
      if (current.name !== 'login') {
        router.replace({ name: 'login', query: { redirect: current.fullPath } });
      }
    } else if (status === 403) {
      ElMessage.error(msg || '没有操作权限');
    } else if (status === 429) {
      ElMessage.error(msg || '请求过于频繁，请稍后再试');
    } else {
      ElMessage.error(msg || '网络异常，请稍后重试');
    }
    return Promise.reject(error);
  }
);

export default request;
