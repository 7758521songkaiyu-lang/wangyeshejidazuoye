/**
 * 统一响应结构：{ code, message, data }
 * code=0 表示成功，非 0 为业务错误码
 */
export function ok(res, data = null, message = 'ok') {
  return res.json({ code: 0, message, data });
}

export function page(res, { list, total, pageNo, pageSize }, message = 'ok') {
  return res.json({
    code: 0,
    message,
    data: { list, total, pageNo, pageSize, totalPages: Math.ceil(total / pageSize) || 0 },
  });
}

/**
 * 手机号脱敏：138****8000
 * 在服务端完成，不把完整手机号下发给任何客户端
 */
export function maskPhone(phone) {
  if (!phone) return null;
  const s = String(phone);
  if (s.length < 7) return '***';
  return `${s.slice(0, 3)}****${s.slice(-4)}`;
}

export function maskUser(user) {
  if (!user) return null;
  const { password_hash, password, ...rest } = user;
  return { ...rest, phone: maskPhone(rest.phone) };
}
