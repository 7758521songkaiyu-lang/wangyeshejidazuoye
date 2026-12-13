import { badRequest } from '../utils/httpError.js';

/**
 * 轻量校验工具：不引第三方库，规则集中在服务层调用处，
 * 校验失败抛 400，且 details 只回显字段名与原因。
 */
export function requireString(value, field, { min = 1, max = 255 } = {}) {
  if (typeof value !== 'string') throw badRequest(`${field} 必须是字符串`, { field });
  const v = value.trim();
  if (v.length < min) throw badRequest(`${field} 不能为空`, { field });
  if (v.length > max) throw badRequest(`${field} 长度不能超过 ${max} 个字符`, { field });
  return v;
}

export function optionalString(value, field, { max = 255 } = {}) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') throw badRequest(`${field} 必须是字符串`, { field });
  const v = value.trim();
  if (v.length > max) throw badRequest(`${field} 长度不能超过 ${max} 个字符`, { field });
  return v || null;
}

export function requireEnum(value, field, allowed) {
  if (!allowed.includes(value)) {
    throw badRequest(`${field} 只能是 ${allowed.join(' / ')}`, { field, allowed });
  }
  return value;
}

export function requireInt(value, field, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw badRequest(`${field} 必须是 ${min}-${max} 之间的整数`, { field });
  }
  return n;
}

export function requireBool01(value, field) {
  if (value === true || value === 1 || value === '1') return 1;
  if (value === false || value === 0 || value === '0') return 0;
  throw badRequest(`${field} 只能是 0 或 1`, { field });
}

/** 手机号：只做格式校验，落库前不做任何拼接 */
export function optionalPhone(value, field = 'phone') {
  if (!value) return null;
  const v = String(value).trim();
  if (!/^1[3-9]\d{9}$/.test(v)) throw badRequest('手机号格式不正确', { field });
  return v;
}
