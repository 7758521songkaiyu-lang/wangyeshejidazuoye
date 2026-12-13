import CryptoJS from 'crypto-js';

/**
 * 本地存储加密（对应实验六的 AES 持久化）
 * 目的：避免把 token / 用户信息以明文形式留在 localStorage 里，
 * 被同域脚本或开发者工具直接读走。
 */
const SECRET = 'health-kb-admin::v1';

export const encrypt = (data) => CryptoJS.AES.encrypt(JSON.stringify(data), SECRET).toString();

export function decrypt(cipher) {
  try {
    const text = CryptoJS.AES.decrypt(cipher, SECRET).toString(CryptoJS.enc.Utf8);
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

/**
 * Pinia 持久化插件。
 * 用法：defineStore('user', { persist: true, state: ... })
 * 只在声明了 persist 的 store 上生效，其余 store 不落盘。
 */
export function encryptStoragePlugin({ store, options }) {
  const persistOpt = options.persist;
  if (!persistOpt) return;

  const storageKey = `hk:${store.$id}`;

  // 1. 恢复
  const raw = localStorage.getItem(storageKey);
  if (raw) {
    const saved = decrypt(raw);
    if (saved && typeof saved === 'object') store.$patch(saved);
  }

  // 2. 订阅写入
  store.$subscribe(
    (_mutation, state) => {
      const payload =
        persistOpt === true
          ? state
          : Object.fromEntries(
              Object.keys(persistOpt).map((k) => [k, state[k]])
            );
      localStorage.setItem(storageKey, encrypt(payload));
    },
    { detached: true }
  );
}

export function clearPersisted(storeId) {
  localStorage.removeItem(`hk:${storeId}`);
}
