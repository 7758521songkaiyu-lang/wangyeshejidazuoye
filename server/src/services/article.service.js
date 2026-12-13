import { db } from '../db/index.js';
import { notFound, conflict } from '../utils/httpError.js';
import { normalizePaging, pickOrderBy } from '../utils/pagination.js';
import {
  requireString,
  optionalString,
  requireEnum,
  requireInt,
  requireBool01,
} from '../utils/validate.js';
import { now, escapeLike } from '../utils/datetime.js';

// 允许排序的字段 -> 真实列名。不在表里的字段一律回落到默认排序
const ORDER_WHITELIST = {
  created_at: 'a.created_at',
  updated_at: 'a.updated_at',
  view_count: 'a.view_count',
  title: 'a.title',
  id: 'a.id',
};
const DEFAULT_ORDER = 'a.created_at DESC';

// 列表不查正文（MEDIUMTEXT），避免一次拉 50 篇全文拖慢响应
const BASE_SELECT = `
  SELECT a.id, a.title, a.summary, a.cover_url, a.audio_url, a.video_url,
         a.category_id, c.name AS category_name, a.source, a.author_id,
         u.nickname AS author_name, a.ai_generated, a.status, a.view_count,
         a.created_at, a.updated_at
    FROM articles a
    LEFT JOIN categories c ON c.id = a.category_id
    LEFT JOIN users u ON u.id = a.author_id`;

// 详情才带上正文
const DETAIL_SELECT = `
  SELECT a.id, a.title, a.summary, a.content, a.cover_url, a.audio_url, a.video_url,
         a.category_id, c.name AS category_name, a.source, a.author_id,
         u.nickname AS author_name, a.ai_generated, a.status, a.view_count,
         a.created_at, a.updated_at
    FROM articles a
    LEFT JOIN categories c ON c.id = a.category_id
    LEFT JOIN users u ON u.id = a.author_id`;

/** 组装 WHERE：所有值都进 params 数组，SQL 片段本身不含用户输入 */
function buildWhere({ keyword, categoryId, status, aiGenerated }) {
  const conds = [];
  const params = [];

  if (keyword) {
    const like = `%${escapeLike(keyword)}%`;
    conds.push("(a.title LIKE ? ESCAPE '\\' OR a.summary LIKE ? ESCAPE '\\')");
    params.push(like, like);
  }
  if (categoryId) {
    conds.push('a.category_id = ?');
    params.push(categoryId);
  }
  if (status) {
    conds.push('a.status = ?');
    params.push(status);
  }
  if (aiGenerated === 0 || aiGenerated === 1) {
    conds.push('a.ai_generated = ?');
    params.push(aiGenerated);
  }

  return { sql: conds.length ? `WHERE ${conds.join(' AND ')}` : '', params };
}

/** PC 端列表：可查全部状态 */
export async function list(query) {
  const { pageNo, pageSize, offset } = normalizePaging(query);
  const where = buildWhere({
    keyword: query.keyword ? String(query.keyword).slice(0, 50) : '',
    categoryId: query.categoryId ? Number(query.categoryId) : null,
    status: ['draft', 'published', 'offline'].includes(query.status) ? query.status : null,
    aiGenerated: query.aiGenerated === undefined ? undefined : Number(query.aiGenerated),
  });
  const orderBy = pickOrderBy(query.orderBy, ORDER_WHITELIST, DEFAULT_ORDER);

  const totalRow = await db().get(`SELECT COUNT(*) AS total FROM articles a ${where.sql}`, where.params);
  const rows = await db().all(
    `${BASE_SELECT} ${where.sql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [...where.params, pageSize, offset]
  );

  return { list: rows, total: Number(totalRow.total), pageNo, pageSize };
}

/** 移动端列表：只返回已发布，不暴露草稿 */
export async function listPublished(query) {
  const { pageNo, pageSize, offset } = normalizePaging(query);
  const where = buildWhere({
    keyword: query.keyword ? String(query.keyword).slice(0, 50) : '',
    categoryId: query.categoryId ? Number(query.categoryId) : null,
    status: 'published',
  });

  const totalRow = await db().get(`SELECT COUNT(*) AS total FROM articles a ${where.sql}`, where.params);
  const rows = await db().all(
    `${BASE_SELECT} ${where.sql} ORDER BY a.created_at DESC LIMIT ? OFFSET ?`,
    [...where.params, pageSize, offset]
  );

  // 列表页不需要正文，减少传输体积
  return {
    list: rows.map(({ ...r }) => r),
    total: Number(totalRow.total),
    pageNo,
    pageSize,
  };
}

export async function detail(id, { incView = false } = {}) {
  const row = await db().get(`${DETAIL_SELECT} WHERE a.id = ?`, [id]);
  if (!row) throw notFound('文章不存在或已下线');
  if (incView) {
    await db().run('UPDATE articles SET view_count = view_count + 1 WHERE id = ?', [id]);
    row.view_count += 1;
  }
  return row;
}

async function assertCategory(categoryId) {
  const c = await db().get('SELECT id FROM categories WHERE id = ?', [categoryId]);
  if (!c) throw notFound('所选分类不存在');
}

function normalizePayload(body, { partial = false } = {}) {
  const out = {};

  if (!partial || body.title !== undefined) {
    out.title = requireString(body.title, '标题', { min: 2, max: 100 });
  }
  if (!partial || body.content !== undefined) {
    out.content = requireString(body.content, '正文', { min: 1, max: 100000 });
  }
  if (!partial || body.summary !== undefined) {
    out.summary = optionalString(body.summary, '摘要', { max: 300 });
  }
  if (!partial || body.cover_url !== undefined) {
    out.cover_url = optionalString(body.cover_url, '封面图', { max: 255 });
  }
  if (!partial || body.audio_url !== undefined) {
    out.audio_url = optionalString(body.audio_url, '配音地址', { max: 255 });
  }
  if (!partial || body.video_url !== undefined) {
    out.video_url = optionalString(body.video_url, '视频地址', { max: 255 });
  }
  if (!partial || body.source !== undefined) {
    out.source = optionalString(body.source, '来源', { max: 100 });
  }
  if (!partial || body.category_id !== undefined) {
    out.category_id = requireInt(body.category_id, '分类', { min: 1 });
  }
  if (!partial || body.ai_generated !== undefined) {
    out.ai_generated = requireBool01(body.ai_generated ?? 0, 'AI 标识');
  }
  if (!partial || body.status !== undefined) {
    out.status = requireEnum(body.status ?? 'draft', '状态', ['draft', 'published', 'offline']);
  }
  return out;
}

export async function create(body, user) {
  const data = normalizePayload(body);
  await assertCategory(data.category_id);

  const ts = now();
  const r = await db().run(
    `INSERT INTO articles
      (title, summary, content, cover_url, audio_url, video_url,
       category_id, source, author_id, ai_generated, status, view_count, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,0,?,?)`,
    [
      data.title,
      data.summary,
      data.content,
      data.cover_url,
      data.audio_url,
      data.video_url,
      data.category_id,
      data.source,
      user.id,
      data.ai_generated,
      data.status,
      ts,
      ts,
    ]
  );
  return detail(r.lastId);
}

export async function update(id, body) {
  const exists = await db().get('SELECT id FROM articles WHERE id = ?', [id]);
  if (!exists) throw notFound('文章不存在');

  const data = normalizePayload(body, { partial: true });
  const fields = Object.keys(data);
  if (!fields.length) return detail(id);

  if (data.category_id !== undefined) await assertCategory(data.category_id);

  const sets = fields.map((k) => `${k} = ?`).join(', ');
  await db().run(`UPDATE articles SET ${sets}, updated_at = ? WHERE id = ?`, [
    ...fields.map((k) => data[k]),
    now(),
    id,
  ]);
  return detail(id);
}

export async function setStatus(id, status) {
  const s = requireEnum(status, '状态', ['draft', 'published', 'offline']);
  const exists = await db().get('SELECT id FROM articles WHERE id = ?', [id]);
  if (!exists) throw notFound('文章不存在');
  await db().run('UPDATE articles SET status = ?, updated_at = ? WHERE id = ?', [s, now(), id]);
  return detail(id);
}

export async function remove(id) {
  const exists = await db().get('SELECT id, status FROM articles WHERE id = ?', [id]);
  if (!exists) throw notFound('文章不存在');
  // 已发布文章要求先下线，避免移动端出现 404
  if (exists.status === 'published') {
    throw conflict('已发布的文章请先下线再删除');
  }
  await db().run('DELETE FROM articles WHERE id = ?', [id]);
  return { deleted: 1 };
}
