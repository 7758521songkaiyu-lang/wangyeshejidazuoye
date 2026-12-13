import { db } from '../db/index.js';

/** 管理端首页概览 */
export async function overview() {
  const a = await db().get(`
    SELECT COUNT(*) AS total,
           SUM(CASE WHEN status='published' THEN 1 ELSE 0 END) AS published,
           SUM(CASE WHEN status='draft'     THEN 1 ELSE 0 END) AS draft,
           SUM(CASE WHEN status='offline'   THEN 1 ELSE 0 END) AS offline,
           SUM(view_count) AS views,
           SUM(CASE WHEN ai_generated=1 THEN 1 ELSE 0 END) AS ai_count
      FROM articles`);

  const c = await db().get('SELECT COUNT(*) AS total FROM categories');

  const byCategory = await db().all(`
    SELECT c.name, COUNT(a.id) AS value
      FROM categories c
      LEFT JOIN articles a ON a.category_id = c.id AND a.status='published'
     GROUP BY c.id, c.name
     ORDER BY value DESC`);

  const recent = await db().all(`
    SELECT a.id, a.title, a.status, a.view_count, a.created_at, c.name AS category_name
      FROM articles a LEFT JOIN categories c ON c.id = a.category_id
     ORDER BY a.created_at DESC LIMIT 5`);

  return {
    articleTotal: Number(a.total || 0),
    published: Number(a.published || 0),
    draft: Number(a.draft || 0),
    offline: Number(a.offline || 0),
    views: Number(a.views || 0),
    aiCount: Number(a.ai_count || 0),
    categoryTotal: Number(c.total || 0),
    byCategory: byCategory.map((r) => ({ name: r.name, value: Number(r.value) })),
    recent,
  };
}
