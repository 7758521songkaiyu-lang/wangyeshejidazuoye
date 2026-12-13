import { Router } from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import { loginLimiter, writeLimiter } from '../middleware/rateLimit.js';
import * as auth from '../controllers/auth.controller.js';
import * as article from '../controllers/article.controller.js';
import * as content from '../controllers/content.controller.js';
import { upload, uploader } from '../controllers/upload.controller.js';

const r = Router();

// ---------------- 认证 ----------------
r.post('/auth/login', loginLimiter, auth.login);
r.get('/auth/profile', authRequired, auth.profile);
r.put('/auth/password', authRequired, auth.changePassword);

// ---------------- 移动端 / 公开只读 ----------------
r.get('/home', content.home);
r.get('/articles', article.publicList);
r.get('/articles/:id', article.publicDetail);
r.get('/categories', content.categoryList);
r.get('/banners', content.bannerList);

// ---------------- 管理端：文章 ----------------
r.get('/admin/articles', authRequired, article.adminList);
r.get('/admin/articles/:id', authRequired, article.adminDetail);
r.post('/admin/articles', authRequired, writeLimiter, article.create);
r.put('/admin/articles/:id', authRequired, writeLimiter, article.update);
r.patch('/admin/articles/:id/status', authRequired, writeLimiter, article.setStatus);
// 删除是高危操作，仅 super 可执行
r.delete('/admin/articles/:id', authRequired, requireRole('super'), article.remove);

// ---------------- 管理端：分类 / 轮播 ----------------
r.get('/admin/categories', authRequired, content.categoryList);
r.post('/admin/categories', authRequired, writeLimiter, content.categoryCreate);
r.put('/admin/categories/:id', authRequired, writeLimiter, content.categoryUpdate);
r.delete('/admin/categories/:id', authRequired, requireRole('super'), content.categoryRemove);

r.get('/admin/banners', authRequired, content.bannerList);
r.post('/admin/banners', authRequired, writeLimiter, content.bannerCreate);
r.put('/admin/banners/:id', authRequired, writeLimiter, content.bannerUpdate);
r.delete('/admin/banners/:id', authRequired, requireRole('super'), content.bannerRemove);

// ---------------- 管理端：概览 / 上传 ----------------
r.get('/admin/stats/overview', authRequired, content.overview);
r.post('/admin/upload', authRequired, uploader.single('file'), upload);

export default r;
