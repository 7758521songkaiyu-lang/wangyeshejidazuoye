import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { unauthorized, forbidden } from '../utils/httpError.js';

/** 签发 Token：只放必要字段，不放手机号等敏感信息 */
export function signToken(user) {
  return jwt.sign(
    { uid: user.id, username: user.username, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

/** 必须登录 */
export function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return next(unauthorized('缺少访问令牌'));

  try {
    const payload = jwt.verify(token, config.jwt.secret);
    req.user = { id: payload.uid, username: payload.username, role: payload.role };
    next();
  } catch (err) {
    // 不区分「过期」和「伪造」，避免给攻击者探测信息
    next(unauthorized('登录状态已失效，请重新登录'));
  }
}

/** 角色校验：删除数据只允许 super */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden('该操作需要更高权限'));
    next();
  };
}
