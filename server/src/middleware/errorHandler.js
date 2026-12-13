import { config } from '../config/index.js';
import { HttpError } from '../utils/httpError.js';

/** 404 兜底 */
export function notFoundHandler(req, res, next) {
  next(new HttpError(404, 40400, `接口不存在: ${req.method} ${req.path}`));
}

/**
 * 全局错误处理。
 * 关键点：客户端只拿到 code + 安全文案，
 * 堆栈 / SQL 语句 / 文件路径只写进服务端日志。
 */
export function errorHandler(err, req, res, next) {
  const isTrusted = err instanceof HttpError || err.expose === true;
  const status = isTrusted ? err.status || 400 : 500;
  const code = isTrusted ? err.code || status * 100 : 50000;

  // 服务端日志（含堆栈，仅本地可见）
  if (status >= 500) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}`, err);
  }

  const body = {
    code,
    message: isTrusted ? err.message : '服务器开小差了，请稍后重试',
    data: isTrusted && err.details ? err.details : null,
  };

  // 生产环境绝不外泄堆栈
  if (!config.isProd && !isTrusted) body.debug = err.message;

  res.status(status).json(body);
}

/** 包装 async 控制器，异常自动交给 errorHandler */
export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
