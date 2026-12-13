/**
 * 六项安全自测脚本
 * 用法：node scripts/smoke.js   （需服务已启动）
 * 输出可直接截图作为《安全审查报告》的证据。
 */
const BASE = process.env.BASE || 'http://localhost:3000/api';

let pass = 0;
let fail = 0;
const rows = [];

function check(name, okFlag, detail) {
  okFlag ? pass++ : fail++;
  rows.push({ name, ok: okFlag, detail });
  console.log(`${okFlag ? '✅ PASS' : '❌ FAIL'}  ${name}\n        ${detail}\n`);
}

const api = async (path, opts = {}) => {
  const res = await fetch(BASE + path, opts);
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = { raw: await res.text() };
  }
  return { status: res.status, body, headers: res.headers };
};

const json = (obj, token) => ({
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: JSON.stringify(obj),
});

console.log('\n=============== 医药健康科普平台 · 安全自测 ===============\n');

// ---------- 1. 参数化查询 / SQL 注入 ----------
{
  const inj = await api(`/articles?keyword=${encodeURIComponent("' OR '1'='1")}`);
  const totalAfterInj = inj.body?.data?.total ?? -1;

  const loginInj = await api('/auth/login', json({ username: "' OR 1=1 --", password: 'x' }));

  const okFlag = totalAfterInj === 0 && loginInj.status === 401;
  check(
    '1. SQL 注入防护（参数化查询）',
    okFlag,
    `关键词传 "' OR '1'='1" 返回 ${totalAfterInj} 条（期望 0 条）；用户名传 "' OR 1=1 --" 登录返回 HTTP ${loginInj.status}（期望 401）`
  );
}

// ---------- 2. 登录 + 手机号脱敏 ----------
let token = '';
let editorToken = '';
{
  const login = await api('/auth/login', json({ username: 'admin', password: '123456' }));
  token = login.body?.data?.token || '';
  const phone = login.body?.data?.user?.phone || '';
  const hasHash = JSON.stringify(login.body).includes('password_hash');

  const ed = await api('/auth/login', json({ username: 'editor', password: '123456' }));
  editorToken = ed.body?.data?.token || '';

  check(
    '2. 敏感字段脱敏',
    phone === '138****8000' && !hasHash && !!token,
    `登录响应中手机号为 "${phone}"（期望 138****8000）；响应体${hasHash ? '包含' : '不含'} password_hash 字段`
  );
}

// ---------- 3. 错误信息不外泄 ----------
{
  const r1 = await api('/articles/999999');
  const text1 = JSON.stringify(r1.body);
  const r2 = await api('/not-exist-path');
  const text2 = JSON.stringify(r2.body);
  const leaks = /SQLITE|sqlite_|SELECT |at .*\.js:|node_modules|C:\\\\Users/i.test(text1 + text2);

  check(
    '3. 错误信息不外泄',
    r1.status === 404 && !leaks,
    `不存在文章返回 HTTP 404，文案 "${r1.body?.message}"；未知路由返回 "${r2.body?.message}"；响应中${leaks ? '发现' : '未发现'}堆栈 / SQL / 文件路径`
  );
}

// ---------- 4. 分页上限 ----------
{
  const r = await api('/articles?pageSize=99999&pageNo=-5');
  const d = r.body?.data || {};
  check(
    '4. 分页参数收敛',
    d.pageSize === 50 && d.pageNo === 1 && d.list?.length <= 50,
    `传入 pageSize=99999&pageNo=-5，服务端收敛为 pageSize=${d.pageSize}、pageNo=${d.pageNo}（上限 50）`
  );
}

// ---------- 5. 鉴权与越权 ----------
{
  const noToken = await api('/admin/articles');
  const editorDel = await api('/admin/articles/1', { method: 'DELETE', headers: { Authorization: `Bearer ${editorToken}` } });
  const okFlag = noToken.status === 401 && editorDel.status === 403;
  check(
    '5. 接口鉴权与越权拦截',
    okFlag,
    `无 Token 访问管理接口 → HTTP ${noToken.status}（期望 401）；editor 角色删除文章 → HTTP ${editorDel.status}（期望 403，仅 super 可删）`
  );
}

// ---------- 6. 登录限流 ----------
{
  let got429 = false;
  let last = 0;
  for (let i = 0; i < 14; i++) {
    const r = await api('/auth/login', json({ username: 'admin', password: 'wrong-password' }));
    last = r.status;
    if (r.status === 429) {
      got429 = true;
      break;
    }
  }
  check('6. 登录接口限流', got429, `连续错误登录触发限流，最后一次返回 HTTP ${last}（期望 429）`);
}

// ---------- 附加：完整 CRUD 链路 ----------
{
  const created = await api('/admin/articles', json({
    title: '自测临时文章',
    summary: '由 smoke.js 创建',
    content: '这是一段用于自测的正文内容。',
    category_id: 1,
    status: 'draft',
    ai_generated: 0,
  }, token));

  const id = created.body?.data?.id;
  const updated = await api(`/admin/articles/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title: '自测临时文章（已修改）' }),
  });
  const published = await api(`/admin/articles/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status: 'published' }),
  });
  const delPublished = await api(`/admin/articles/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  await api(`/admin/articles/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status: 'draft' }),
  });
  const delOk = await api(`/admin/articles/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });

  const okFlag =
    created.status === 201 && updated.body?.data?.title === '自测临时文章（已修改）' &&
    published.body?.data?.status === 'published' && delPublished.status === 409 && delOk.body?.code === 0;

  check(
    '7. CRUD 全链路',
    okFlag,
    `新增 201 → 修改生效 → 发布成功 → 删除已发布文章被拒 HTTP ${delPublished.status}（期望 409）→ 下线后删除成功`
  );
}

console.log('===========================================================');
console.log(`  通过 ${pass} 项 / 失败 ${fail} 项`);
console.log('===========================================================\n');

process.exit(fail === 0 ? 0 : 1);
