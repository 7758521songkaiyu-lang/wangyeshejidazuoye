import bcrypt from 'bcryptjs';
import { db } from '../db/index.js';
import { signToken } from '../middleware/auth.js';
import { unauthorized, notFound, badRequest } from '../utils/httpError.js';
import { maskUser } from '../utils/response.js';
import { requireString } from '../utils/validate.js';
import { now } from '../utils/datetime.js';

export async function login({ username, password }, ctx = {}) {
  const uname = requireString(username, '用户名', { max: 50 });
  const pwd = requireString(password, '密码', { max: 128 });

  // 参数化查询：即使 username 传 ' or 1=1 -- 也只会被当成普通字符串
  const user = await db().get(
    'SELECT id, username, password_hash, role, phone, nickname FROM users WHERE username = ?',
    [uname]
  );

  // 用户不存在与密码错误返回同一句提示，避免账号枚举
  if (!user) throw unauthorized('用户名或密码错误');
  const matched = await bcrypt.compare(pwd, user.password_hash);
  if (!matched) throw unauthorized('用户名或密码错误');

  await db().run('INSERT INTO audit_logs (user_id, action, target, ip, created_at) VALUES (?,?,?,?,?)', [
    user.id,
    'login',
    user.username,
    ctx.ip || null,
    now(),
  ]);

  return {
    token: signToken(user),
    user: maskUser(user),
  };
}

export async function profile(uid) {
  const user = await db().get(
    'SELECT id, username, role, phone, nickname, created_at FROM users WHERE id = ?',
    [uid]
  );
  if (!user) throw notFound('用户不存在');
  return maskUser(user);
}

export async function changePassword(uid, { oldPassword, newPassword }) {
  const oldPwd = requireString(oldPassword, '原密码', { max: 128 });
  const newPwd = requireString(newPassword, '新密码', { min: 6, max: 128 });

  const user = await db().get('SELECT id, password_hash FROM users WHERE id = ?', [uid]);
  if (!user) throw notFound('用户不存在');

  const okPwd = await bcrypt.compare(oldPwd, user.password_hash);
  if (!okPwd) throw badRequest('原密码不正确');

  const hash = await bcrypt.hash(newPwd, 10);
  await db().run('UPDATE users SET password_hash = ? WHERE id = ?', [hash, uid]);
  return { changed: true };
}
