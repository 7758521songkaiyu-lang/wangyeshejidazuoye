/**
 * 业务异常：只携带可对外暴露的信息，绝不携带 SQL、堆栈、文件路径
 */
export class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.expose = true; // 标记为可信异常，可回传 message
  }
}

export const badRequest = (msg = '请求参数有误', details) =>
  new HttpError(400, 40000, msg, details);
export const unauthorized = (msg = '未登录或登录已过期') =>
  new HttpError(401, 40100, msg);
export const forbidden = (msg = '没有操作权限') => new HttpError(403, 40300, msg);
export const notFound = (msg = '资源不存在') => new HttpError(404, 40400, msg);
export const conflict = (msg = '资源冲突') => new HttpError(409, 40900, msg);
export const tooMany = (msg = '请求过于频繁，请稍后再试') =>
  new HttpError(429, 42900, msg);
