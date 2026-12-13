import { defineStore } from 'pinia';
import request from '../api/request';

export const useUserStore = defineStore('user', {
  // 开启持久化：状态变化后自动 AES 加密写入 localStorage
  persist: true,

  state: () => ({
    token: '',
    profile: null,
  }),

  getters: {
    isLogin: (s) => !!s.token,
    role: (s) => s.profile?.role || 'guest',
    isSuper: (s) => s.profile?.role === 'super',
    displayName: (s) => s.profile?.nickname || s.profile?.username || '未登录',
  },

  actions: {
    async login(payload) {
      const data = await request.post('/auth/login', payload);
      this.token = data.token;
      this.profile = data.user;
      return data;
    },

    async fetchProfile() {
      this.profile = await request.get('/auth/profile');
      return this.profile;
    },

    logout() {
      this.token = '';
      this.profile = null;
    },
  },
});
