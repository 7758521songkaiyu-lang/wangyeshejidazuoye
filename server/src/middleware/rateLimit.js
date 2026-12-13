import rateLimit from 'express-rate-limit';

const handler = (req, res) =>
  res.status(429).json({
    code: 42900,
    message: '请求过于频繁，请稍后再试',
    data: { retryAfter: res.getHeader('Retry-After') },
  });

/** 全站限流：15 分钟 600 次 / IP */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler,
});

/** 登录限流：15 分钟 10 次 / IP，抗撞库 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler,
});

/** 写操作限流：1 分钟 60 次 */
export const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler,
});
