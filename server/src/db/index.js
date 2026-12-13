import fs from 'node:fs';
import path from 'node:path';
import { config, ROOT } from '../config/index.js';

/**
 * 数据访问层。对外只暴露 4 个方法：
 *   all(sql, params)  -> 多行
 *   get(sql, params)  -> 单行
 *   run(sql, params)  -> { changes, lastId }
 *   exec(sql)         -> 执行脚本（仅建表用）
 *
 * 说明：sql 一律由业务层写死，外部输入只能通过 params 传入，
 * 由驱动做参数绑定（sqlite / mysql 都用 ? 占位符），
 * 因此不存在把用户输入拼进 SQL 的可能。
 */
let impl = null;

function toPlain(row) {
  return row ? { ...row } : row;
}

async function createSqlite() {
  const { DatabaseSync } = await import('node:sqlite');
  fs.mkdirSync(path.dirname(config.db.sqliteFile), { recursive: true });
  const db = new DatabaseSync(config.db.sqliteFile);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  return {
    driver: 'sqlite',
    async all(sql, params = []) {
      return db.prepare(sql).all(...params).map(toPlain);
    },
    async get(sql, params = []) {
      return toPlain(db.prepare(sql).get(...params));
    },
    async run(sql, params = []) {
      const r = db.prepare(sql).run(...params);
      return { changes: Number(r.changes), lastId: Number(r.lastInsertRowid) };
    },
    async exec(sql) {
      db.exec(sql);
    },
    async close() {
      db.close();
    },
  };
}

async function createMysql() {
  const mysql = await import('mysql2/promise');
  const pool = mysql.createPool({
    ...config.db.mysql,
    waitForConnections: true,
    connectionLimit: 10,
    charset: 'utf8mb4',
    // 关键：不使用多语句，避免堆叠注入
    multipleStatements: false,
  });

  return {
    driver: 'mysql',
    async all(sql, params = []) {
      const [rows] = await pool.execute(sql, params);
      return rows.map(toPlain);
    },
    async get(sql, params = []) {
      const [rows] = await pool.execute(sql, params);
      return toPlain(rows[0]);
    },
    async run(sql, params = []) {
      const [r] = await pool.execute(sql, params);
      return { changes: r.affectedRows, lastId: r.insertId };
    },
    async exec(sql) {
      const conn = await pool.getConnection();
      try {
        await conn.query(sql);
      } finally {
        conn.release();
      }
    },
    async close() {
      await pool.end();
    },
  };
}

export async function initDb() {
  impl = config.db.driver === 'mysql' ? await createMysql() : await createSqlite();

  if (impl.driver === 'sqlite') {
    const schema = fs.readFileSync(path.resolve(ROOT, 'src/db/schema.sqlite.sql'), 'utf8');
    await impl.exec(schema);
  }
  return impl;
}

export function db() {
  if (!impl) throw new Error('数据库尚未初始化，请先调用 initDb()');
  return impl;
}
