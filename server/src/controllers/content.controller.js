import * as categoryService from '../services/category.service.js';
import * as bannerService from '../services/banner.service.js';
import * as statService from '../services/stat.service.js';
import * as articleService from '../services/article.service.js';
import { ok } from '../utils/response.js';
import { wrap } from '../middleware/errorHandler.js';

export const categoryList = wrap(async (req, res) => {
  const withCount = req.query.withCount === '1' || req.query.withCount === 'true';
  ok(res, await categoryService.list({ withCount }));
});

export const categoryCreate = wrap(async (req, res) => {
  res.status(201).json({ code: 0, message: '创建成功', data: await categoryService.create(req.body || {}) });
});

export const categoryUpdate = wrap(async (req, res) => {
  ok(res, await categoryService.update(Number(req.params.id), req.body || {}), '保存成功');
});

export const categoryRemove = wrap(async (req, res) => {
  ok(res, await categoryService.remove(Number(req.params.id)), '已删除');
});

export const bannerList = wrap(async (req, res) => {
  const onlyEnabled = req.query.enabled === '1';
  ok(res, await bannerService.list({ onlyEnabled }));
});

export const bannerCreate = wrap(async (req, res) => {
  res.status(201).json({ code: 0, message: '创建成功', data: await bannerService.create(req.body || {}) });
});

export const bannerUpdate = wrap(async (req, res) => {
  ok(res, await bannerService.update(Number(req.params.id), req.body || {}), '保存成功');
});

export const bannerRemove = wrap(async (req, res) => {
  ok(res, await bannerService.remove(Number(req.params.id)), '已删除');
});

export const overview = wrap(async (req, res) => {
  ok(res, await statService.overview());
});

/** 移动端首页聚合接口：一次请求拿齐轮播 + 分类 + 首屏文章 */
export const home = wrap(async (req, res) => {
  const [banners, categories, latest] = await Promise.all([
    bannerService.list({ onlyEnabled: true }),
    categoryService.list({ withCount: true }),
    articleService.listPublished({ pageNo: 1, pageSize: 6 }),
  ]);
  ok(res, { banners, categories, articles: latest.list });
});
