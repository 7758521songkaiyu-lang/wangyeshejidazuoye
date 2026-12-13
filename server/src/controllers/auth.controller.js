import * as authService from '../services/auth.service.js';
import { ok } from '../utils/response.js';
import { wrap } from '../middleware/errorHandler.js';

export const login = wrap(async (req, res) => {
  const data = await authService.login(req.body || {}, { ip: req.ip });
  ok(res, data, '登录成功');
});

export const profile = wrap(async (req, res) => {
  ok(res, await authService.profile(req.user.id));
});

export const changePassword = wrap(async (req, res) => {
  ok(res, await authService.changePassword(req.user.id, req.body || {}), '密码已修改');
});
