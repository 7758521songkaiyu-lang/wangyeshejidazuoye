-- ============================================================
-- 医药健康科普平台 · SQLite 建表脚本（本地开发用，随服务启动自动执行）
-- 与 schema.mysql.sql 保持同构，仅类型写法不同
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'admin' CHECK (role IN ('admin','super')),
  phone         TEXT,
  nickname      TEXT,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS categories (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL UNIQUE,
  icon       TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS articles (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  title        TEXT    NOT NULL,
  summary      TEXT,
  content      TEXT    NOT NULL,
  cover_url    TEXT,
  audio_url    TEXT,
  video_url    TEXT,
  category_id  INTEGER NOT NULL,
  source       TEXT,
  author_id    INTEGER NOT NULL,
  ai_generated INTEGER NOT NULL DEFAULT 0 CHECK (ai_generated IN (0,1)),
  status       TEXT    NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','offline')),
  view_count   INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  FOREIGN KEY (author_id)   REFERENCES users(id)      ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_articles_status_category ON articles(status, category_id);
CREATE INDEX IF NOT EXISTS idx_articles_created ON articles(created_at);

CREATE TABLE IF NOT EXISTS banners (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT    NOT NULL,
  image_url  TEXT    NOT NULL,
  link_url   TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  enabled    INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0,1))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER,
  action     TEXT    NOT NULL,
  target     TEXT,
  ip         TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);
