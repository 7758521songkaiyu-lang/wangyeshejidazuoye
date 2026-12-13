import { createApp } from './app.js';
import { initDb, db } from './db/index.js';
import { config } from './config/index.js';

const app = createApp();

await initDb();

// 首次启动若库是空的，自动灌入演示数据，保证 `npm start` 就能看到成品
const row = await db().get('SELECT COUNT(*) AS n FROM users');
if (Number(row.n) === 0) {
  const { seed } = await import('./db/seed.js');
  await seed();
}

app.listen(config.port, () => {
  console.log(`\n  医药健康科普平台 · API 服务已启动`);
  console.log(`  地址:   http://localhost:${config.port}/api`);
  console.log(`  健康检查: http://localhost:${config.port}/api/health`);
  console.log(`  数据库: ${config.db.driver}`);
  console.log(`  环境:   ${config.env}\n`);
});
