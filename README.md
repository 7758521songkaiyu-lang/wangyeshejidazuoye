# 医药健康科普平台

> 网页前端技术综合大作业 · 全栈实现
> 一个后端同时支撑 **PC 内容管理后台** 与 **uni-app 跨平台移动端**，素材由 AIGC 生成并按法规加注标识。

![技术栈](https://img.shields.io/badge/Vue-3.5-42b883) ![Element Plus](https://img.shields.io/badge/Element--Plus-2.8-409eff) ![Express](https://img.shields.io/badge/Express-4.x-000000) ![uni-app](https://img.shields.io/badge/uni--app-vue3-2b9939)

---

## 一、五分钟跑起来

### 1. 启动后端（必须先起）

```bash
cd server
cp .env.example .env      # Windows: copy .env.example .env
npm install
npm start
```

看到以下输出即成功，首次启动会**自动建表并灌入演示数据**：

```
医药健康科普平台 · API 服务已启动
地址:   http://localhost:3000/api
数据库: sqlite
```

> 默认使用 `node:sqlite`（Node 22 内置），无需安装任何数据库，开箱即跑。
> 若要用 MySQL：执行 `server/src/db/schema.mysql.sql`，再把 `.env` 里 `DB_DRIVER=mysql` 并填好连接信息。

### 2. 启动 PC 管理端

```bash
cd admin
npm install
npm run dev
```

打开 http://localhost:5173 ，用下面任一账号登录：

| 账号 | 密码 | 角色 | 权限差异 |
|---|---|---|---|
| `admin` | `123456` | super | 可删除文章 / 分类 / 轮播 |
| `editor` | `123456` | admin | 删除按钮置灰，接口返回 403 |

### 3. 启动移动端

```bash
cd mobile
npm install
npm run dev:h5        # H5 预览，http://localhost:8080
npm run build:mp-weixin   # 生成小程序代码到 dist/build/mp-weixin，用微信开发者工具导入
```

**移动端建议用浏览器移动模拟器（390×844）查看**，H5 端已做 rpx 等比适配。

### 4. 小程序端必做的两件事

1. 微信开发者工具「导入项目」→ 目录选 `mobile/dist/build/mp-weixin`（**不是** `dist/dev`），AppID 选「测试号」
2. 「详情 → 本地设置」勾选 **「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」**

第 2 步不做，所有接口请求会失败，页面显示「网络连接失败」。换后端地址不必重新构建，在控制台执行
`uni.setStorageSync('apiOrigin', 'http://192.168.x.x:3000')` 即可。

---

## 二、目录结构

```
final/
├── server/                      Express 后端（分层）
│   ├── src/
│   │   ├── routes/index.js      路由表：只做路径映射与中间件挂载
│   │   ├── controllers/         控制器：解析请求、调用服务、组织响应
│   │   ├── services/            服务层：业务规则 + 参数化 SQL
│   │   ├── middleware/          鉴权、限流、统一错误处理
│   │   ├── db/                  双驱动数据访问 + 建表脚本 + 种子数据
│   │   └── utils/               响应封装、分页收敛、校验、脱敏
│   ├── scripts/smoke.js         六项安全自测（可直接截图当证据）
│   └── uploads/images/          AIGC 生成的封面与轮播图
│
├── admin/                       PC 管理端（Vue3 + Element Plus + Pinia）
│   └── src/
│       ├── layout/              侧边栏 + 顶栏 + 内容区
│       ├── views/               登录 / 概览 / 文章列表 / 文章编辑 / 分类 / 轮播
│       ├── api/                 axios 实例 + 各资源接口
│       ├── stores/              Pinia + AES 加密持久化插件
│       └── router/              路由表 + 全局前置守卫
│
├── mobile/                      uni-app 移动端（一套代码多端）
│   └── src/
│       ├── pages/index|list|detail
│       ├── components/          NewsCard / CategoryGrid
│       └── api/                 uni.request 封装
│
└── docs/                        交付文档 + 验收截图
```

---

## 三、功能清单

### PC 管理端

- 登录：JWT 鉴权、路由守卫、登录后跳回被拦截页面
- 数据概览：文章总数 / 累计浏览 / 分类数 / AI 内容数、分类分布、最近更新
- 文章管理：关键词 + 分类 + 状态 + 排序筛选、分页、封面上传、发布/下线、删除（仅 super）
- 文章编辑：标题 / 摘要 / 正文 / 分类 / 来源 / 封面 / 配音 / 视频 / AI 标识 / 状态
- 分类管理：增删改查，分类下有文章时禁止删除（前后端双重校验）
- 轮播管理：卡片式列表、图片上传、启用开关、排序

### 移动端

- 首页：搜索入口、轮播、分类宫格、最新发布、AIGC 素材声明
- 文章列表：关键词搜索、分类筛选、下拉刷新、触底加载更多、到底提示
- 文章详情：封面、正文分段、AI 语音播报、来源与合规说明、复制链接

---

## 四、六项安全自测（考核硬指标）

服务启动后执行：

```bash
cd server
npm run smoke
```

当前实测结果（7/7 通过）：

| # | 检查项 | 结果 |
|---|---|---|
| 1 | SQL 注入防护（参数化查询） | ✅ `' OR '1'='1` 返回 0 条；`' OR 1=1 --` 登录被拒 401 |
| 2 | 敏感字段脱敏 | ✅ 手机号下发为 `138****8000`，响应不含 `password_hash` |
| 3 | 错误信息不外泄 | ✅ 404/500 只返回安全文案，无堆栈、SQL、文件路径 |
| 4 | 分页参数收敛 | ✅ `pageSize=99999` 被收敛到上限 50，`pageNo=-5` 归为 1 |
| 5 | 接口鉴权与越权拦截 | ✅ 无 Token → 401；editor 删文章 → 403 |
| 6 | 登录接口限流 | ✅ 连续错误登录触发 429 |
| 7 | CRUD 全链路 | ✅ 新增→修改→发布→删除已发布被拒 409→下线后删除成功 |

> 注意：第 6 项会消耗登录限流额度（15 分钟 10 次）。**重复跑自测前先重启后端**，否则第 2 项登录会拿到 429。

---

## 五、关键实现说明（答辩会被问）

| 问题 | 答案要点 |
|---|---|
| 为什么用参数化查询就能防注入 | SQL 文本与数据分两次发送，驱动先编译语句再把参数当**值**绑定，引号不参与语法解析 |
| 手机号为什么在服务端脱敏 | 前端脱敏等于没脱敏，完整号码已经进了浏览器内存与网络响应；必须在下发前处理 |
| 排序为什么不会被注入 | `orderBy` 走白名单映射到真实列名，未命中就回落到默认排序，用户输入不进 SQL |
| 分页为什么要限制上限 | 防止 `pageSize=999999` 一次拉全表，造成内存与带宽打满，属于典型的资源耗尽攻击面 |
| Pinia 持久化为什么要加密 | localStorage 明文可被同域脚本或调试工具直接读走；用 AES 加密后仍是「防君子」级别，但能挡住随手窃取 |
| rpx 与 px 的区别 | rpx 以 750 为基准随屏幕宽度等比缩放，px 是物理逻辑像素固定不变 |
| 移动端为什么用条件编译 | H5 走代理同源，小程序没有代理必须写完整域名，用 `#ifdef H5` 分环境配置 |

---

## 六、AIGC 使用说明

本项目的**代码、文案、图片**均有人工与 AI 协同，具体分工、提示词原文与人工修改记录见：

- `docs/prompts.md` — 提示词工程记录（图片 9 条 + 代码生成 6 组）
- `docs/素材清单.md` — 素材清单与合规标识
- `docs/AI使用声明.md` — 学术诚信声明

**所有 AIGC 图片均在右下角保留「AI生成」标识，未做裁剪抹除。**

---

## 七、已知限制

1. 后端默认 SQLite，生产演示时切 MySQL 只需改一个环境变量；两套 DDL 已同步维护。
2. 「AI 语音播报」12 篇文章全部配有真实合成音频：服务端 `uploads/audio/audio-XX.mp3` 是完整正文版（H5 播放，约 55–75 秒），小程序包内是「标题 + 摘要」轻量版（约 25 秒，24 kbps，共 530 KB），受主包 2 MB 限制。
3. 未接入真实短信 / 第三方登录，账号为演示账号。
4. 图片已做尺寸压缩与 PNG 调色板量化（10.0 MB → 1.9 MB，-81%）并接入 `v-lazy` 懒加载；尚未转 webp、未上 CDN，正式上线应补。
5. 小程序端素材**随包下发**（`mobile/src/static/uploads/`，1.3 MB），因为新版基础库禁止 `<image>` 加载 http 资源；H5 端仍从 `server/uploads/` 读取。生产环境应改为 HTTPS CDN + 服务器域名白名单。
5. 小程序端素材**随包下发**（`mobile/src/static/uploads/`，1.3 MB），因为新版基础库禁止 `<image>` 加载 http 资源；H5 端仍从 `server/uploads/` 读取。生产环境应改为 HTTPS CDN + 服务器域名白名单。
