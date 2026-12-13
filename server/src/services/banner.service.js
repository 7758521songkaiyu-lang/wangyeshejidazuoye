import { db } from '../db/index.js';
import { notFound } from '../utils/httpError.js';
import { requireString, optionalString, requireInt, requireBool01 } from '../utils/validate.js';

export function list({ onlyEnabled = false } = {}) {
  const where = onlyEnabled ? 'WHERE enabled = 1' : '';
  return db().all(
    `SELECT id, title, image_url, link_url, sort_order, enabled
       FROM banners ${where} ORDER BY sort_order ASC, id ASC`
  );
}

export async function create(body) {
  const title = requireString(body.title, '标题', { max: 100 });
  const imageUrl = requireString(body.image_url, '图片地址', { max: 255 });
  const linkUrl = optionalString(body.link_url, '跳转链接', { max: 255 });
  const sortOrder = body.sort_order === undefined ? 0 : requireInt(body.sort_order, '排序', { min: 0, max: 9999 });
  const enabled = requireBool01(body.enabled ?? 1, '是否启用');

  const r = await db().run(
    'INSERT INTO banners (title, image_url, link_url, sort_order, enabled) VALUES (?,?,?,?,?)',
    [title, imageUrl, linkUrl, sortOrder, enabled]
  );
  return db().get('SELECT * FROM banners WHERE id = ?', [r.lastId]);
}

export async function update(id, body) {
  const exists = await db().get('SELECT id FROM banners WHERE id = ?', [id]);
  if (!exists) throw notFound('轮播图不存在');

  const fields = [];
  const params = [];
  if (body.title !== undefined) {
    fields.push('title = ?');
    params.push(requireString(body.title, '标题', { max: 100 }));
  }
  if (body.image_url !== undefined) {
    fields.push('image_url = ?');
    params.push(requireString(body.image_url, '图片地址', { max: 255 }));
  }
  if (body.link_url !== undefined) {
    fields.push('link_url = ?');
    params.push(optionalString(body.link_url, '跳转链接', { max: 255 }));
  }
  if (body.sort_order !== undefined) {
    fields.push('sort_order = ?');
    params.push(requireInt(body.sort_order, '排序', { min: 0, max: 9999 }));
  }
  if (body.enabled !== undefined) {
    fields.push('enabled = ?');
    params.push(requireBool01(body.enabled, '是否启用'));
  }
  if (!fields.length) return db().get('SELECT * FROM banners WHERE id = ?', [id]);

  await db().run(`UPDATE banners SET ${fields.join(', ')} WHERE id = ?`, [...params, id]);
  return db().get('SELECT * FROM banners WHERE id = ?', [id]);
}

export async function remove(id) {
  const exists = await db().get('SELECT id FROM banners WHERE id = ?', [id]);
  if (!exists) throw notFound('轮播图不存在');
  await db().run('DELETE FROM banners WHERE id = ?', [id]);
  return { deleted: 1 };
}
