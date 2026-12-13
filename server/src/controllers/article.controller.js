import * as articleService from '../services/article.service.js';
import { ok, page } from '../utils/response.js';
import { wrap } from '../middleware/errorHandler.js';

// ---------- 管理端 ----------
export const adminList = wrap(async (req, res) => {
  const data = await articleService.list(req.query);
  page(res, data);
});

export const adminDetail = wrap(async (req, res) => {
  ok(res, await articleService.detail(Number(req.params.id)));
});

export const create = wrap(async (req, res) => {
  const data = await articleService.create(req.body || {}, req.user);
  res.status(201).json({ code: 0, message: '创建成功', data });
});

export const update = wrap(async (req, res) => {
  ok(res, await articleService.update(Number(req.params.id), req.body || {}), '保存成功');
});

export const setStatus = wrap(async (req, res) => {
  ok(res, await articleService.setStatus(Number(req.params.id), req.body?.status), '状态已更新');
});

export const remove = wrap(async (req, res) => {
  ok(res, await articleService.remove(Number(req.params.id)), '已删除');
});

// ---------- 移动端（只读已发布） ----------
export const publicList = wrap(async (req, res) => {
  const data = await articleService.listPublished(req.query);
  page(res, data);
});

export const publicDetail = wrap(async (req, res) => {
  const row = await articleService.detail(Number(req.params.id), { incView: true });
  // 未发布内容对移动端不可见
  if (row.status !== 'published') {
    return res.status(404).json({ code: 40400, message: '文章不存在或已下线', data: null });
  }
  ok(res, row);
});
