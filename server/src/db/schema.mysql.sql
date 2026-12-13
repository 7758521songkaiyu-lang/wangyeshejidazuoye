-- ============================================================
-- 医药健康科普平台 · MySQL 8 建表脚本（生产环境）
-- 执行：mysql -u root -p < schema.mysql.sql
-- ============================================================
CREATE DATABASE IF NOT EXISTS health_kb
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE health_kb;

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('admin','super') NOT NULL DEFAULT 'admin',
  phone         VARCHAR(20)  NULL,
  nickname      VARCHAR(50)  NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS categories (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(50) NOT NULL UNIQUE,
  icon       VARCHAR(255) NULL,
  sort_order INT         NOT NULL DEFAULT 0,
  created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS articles (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(100) NOT NULL,
  summary      VARCHAR(300) NULL,
  content      MEDIUMTEXT   NOT NULL,
  cover_url    VARCHAR(255) NULL,
  audio_url    VARCHAR(255) NULL,
  video_url    VARCHAR(255) NULL,
  category_id  INT          NOT NULL,
  source       VARCHAR(100) NULL,
  author_id    INT          NOT NULL,
  ai_generated TINYINT(1)   NOT NULL DEFAULT 0,
  status       ENUM('draft','published','offline') NOT NULL DEFAULT 'draft',
  view_count   INT          NOT NULL DEFAULT 0,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_articles_category FOREIGN KEY (category_id)
    REFERENCES categories(id) ON DELETE RESTRICT,
  CONSTRAINT fk_articles_author FOREIGN KEY (author_id)
    REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_articles_status_category (status, category_id),
  INDEX idx_articles_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS banners (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  title      VARCHAR(100) NOT NULL,
  image_url  VARCHAR(255) NOT NULL,
  link_url   VARCHAR(255) NULL,
  sort_order INT          NOT NULL DEFAULT 0,
  enabled    TINYINT(1)   NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS audit_logs (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT          NULL,
  action     VARCHAR(50)  NOT NULL,
  target     VARCHAR(100) NULL,
  ip         VARCHAR(45)  NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
