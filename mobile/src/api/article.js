import { get } from './request';

/** 首页聚合数据：轮播 + 分类 + 首屏文章，一次请求拿齐 */
export const fetchHome = () => get('/home');

/** 文章分页列表（仅已发布） */
export const fetchArticles = (params) => get('/articles', params);

/** 文章详情 */
export const fetchArticleDetail = (id) => get(`/articles/${id}`);
