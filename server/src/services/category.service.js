import { db } from '../db/index.js';
import { notFound, conflict } from '../utils/httpError.js';
import { requireString, optionalString, requireInt } from '../utils/validate.js';
import { now } from '../utils/datetime.js';

export async function list({ withCount = false } = {}) {
  if (!withCount) {
    return db().all('SELECT id, name, icon, sort_order FROM categories ORDER BY sort_order ASC, id ASC');
  }
  return db().all(
    `SELECT c.id, c.name, c.icon, c.sort_order,
            COUNT(a.id) AS article_count
       FROM categories c
       LEFT JOIN articles a ON a.category_id = c.id AND a.status = 'published'
      GROUP BY c.id, c.name, c.icon, c.sort_order
      ORDER BY c.sort_order ASC, c.id ASC`
  );
}

export async function create(body) {
  const name = requireString(body.name, '分类名称', { max: 50 });
  const icon = optionalString(body.icon, '图标', { max: 255 });
  const sortOrder = body.sort_order === undefined ? 0 : requireInt(body.sort_order, '排序', { min: 0, max: 9999 });

  const dup = await db().get('SELECT id FROM categories WHERE name = ?', [name]);
  if (dup) throw conflict('分类名称已存在');

  const r = await db().run(
    'INSERT INTO categories (name, icon, sort_order, created_at) VALUES (?,?,?,?)',
    [name, icon, sortOrder, now()]
  );
  return db().get('SELECT id, name, icon, sort_order FROM categories WHERE id = ?', [r.lastId]);
}

export async function update(id, body) {
  const exists = await db().get('SELECT id FROM categories WHERE id = ?', [id]);
  if (!exists) throw notFound('分类不存在');

  const fields = [];
  const params = [];
  if (body.name !== undefined) {
    const name = requireString(body.name, '分类名称', { max: 50 });
    const dup = await db().get('SELECT id FROM categories WHERE name = ? AND id <> ?', [name, id]);
    if (dup) throw conflict('分类名称已存在');
    fields.push('name = ?');
    params.push(name);
  }
  if (body.icon !== undefined) {
    fields.push('icon = ?');
    params.push(optionalString(body.icon, '图标', { max: 255 }));
  }
  if (body.sort_order !== undefined) {
    fields.push('sort_order = ?');
    params.push(requireInt(body.sort_order, '排序', { min: 0, max: 9999 }));
  }
  if (!fields.length) return db().get('SELECT id, name, icon, sort_order FROM categories WHERE id = ?', [id]);

  await db().run(`UPDATE categories SET ${fields.join(', ')} WHERE id = ?`, [...params, id]);
  return db().get('SELECT id, name, icon, sort_order FROM categories WHERE id = ?', [id]);
}

export async function remove(id) {
  const exists = await db().get('SELECT id FROM categories WHERE id = ?', [id]);
  if (!exists) throw notFound('分类不存在');

  const row = await db().get('SELECT COUNT(*) AS n FROM articles WHERE category_id = ?', [id]);
  if (Number(row.n) > 0) throw conflict(`该分类下还有 ${row.n} 篇文章，不能删除`);

  await db().run('DELETE FROM categories WHERE id = ?', [id]);
  return { deleted: 1 };
}
