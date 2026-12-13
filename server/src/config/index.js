import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '../..');

const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);

export const config = {
  port: num(process.env.PORT, 3000),
  env: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  db: {
    driver: (process.env.DB_DRIVER || 'sqlite').toLowerCase(),
    sqliteFile: path.resolve(ROOT, process.env.SQLITE_FILE || 'data/health_kb.db'),
    mysql: {
      host: process.env.MYSQL_HOST || '127.0.0.1',
      port: num(process.env.MYSQL_PORT, 3306),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'health_kb',
    },
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_only_secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
  },
  corsOrigins: (process.env.CORS_ORIGINS ||
    'http://localhost:5173,http://localhost:4173,http://localhost:8080')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  uploadDir: path.resolve(ROOT, 'uploads'),
  // 分页上限：防止 pageSize=999999 拖垮数据库
  page: { defaultSize: 10, maxSize: 50 },
};
