<template>
  <div v-loading="loading">
    <div class="page-header">
      <div>
        <h2 class="page-title">数据概览</h2>
        <p class="page-desc">内容规模、发布状态与素材合规情况一览</p>
      </div>
      <el-button :icon="Refresh" @click="load">刷新</el-button>
    </div>

    <div class="stat-grid">
      <div v-for="s in statCards" :key="s.label" class="stat-card">
        <div class="stat-label">{{ s.label }}</div>
        <div class="stat-value" :style="{ color: s.color }">{{ s.value }}</div>
        <div class="stat-hint">{{ s.hint }}</div>
      </div>
    </div>

    <div class="two-col">
      <div class="page-card">
        <div class="card-head">
          <h3 class="card-title">分类内容分布</h3>
          <span class="text-muted mono">仅统计已发布</span>
        </div>
        <div class="bars">
          <div v-for="c in stats.byCategory" :key="c.name" class="bar-row">
            <span class="bar-name">{{ c.name }}</span>
            <div class="bar-track">
              <div class="bar-fill" :style="{ width: barWidth(c.value) }" />
            </div>
            <span class="bar-value mono">{{ c.value }}</span>
          </div>
          <p v-if="!stats.byCategory.length" class="text-muted">暂无数据</p>
        </div>
      </div>

      <div class="page-card">
        <div class="card-head">
          <h3 class="card-title">合规检查提示</h3>
          <el-tag size="small" type="success" effect="plain">已接入</el-tag>
        </div>
        <ul class="check-list">
          <li>
            <el-icon class="ok"><CircleCheck /></el-icon>
            <div>
              <p class="check-title">AI 素材标识</p>
              <p class="check-desc">
                当前 {{ stats.aiCount }} 篇文章标注了「含 AI 生成内容」，移动端详情页同步展示标识。
              </p>
            </div>
          </li>
          <li>
            <el-icon class="ok"><CircleCheck /></el-icon>
            <div>
              <p class="check-title">医疗建议免责声明</p>
              <p class="check-desc">每篇科普正文末尾统一附「不能替代医生诊断」提示。</p>
            </div>
          </li>
          <li>
            <el-icon class="ok"><CircleCheck /></el-icon>
            <div>
              <p class="check-title">敏感数据脱敏</p>
              <p class="check-desc">手机号在服务端脱敏后下发，管理端只能看到 138****8000 形式。</p>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <div class="page-card recent">
      <div class="card-head">
        <h3 class="card-title">最近更新</h3>
        <el-button link type="primary" @click="$router.push('/articles')">查看全部</el-button>
      </div>
      <el-table :data="stats.recent" size="small" style="width: 100%">
        <el-table-column prop="title" label="标题" min-width="280" show-overflow-tooltip />
        <el-table-column prop="category_name" label="分类" width="110" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="statusType(row.status)" effect="light">
              {{ statusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="view_count" label="浏览" width="90" align="right" />
        <el-table-column prop="created_at" label="创建时间" width="170" />
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { Refresh, CircleCheck } from '@element-plus/icons-vue';
import { getOverview } from '../api/content';

const loading = ref(false);
const stats = ref({
  articleTotal: 0,
  published: 0,
  draft: 0,
  offline: 0,
  views: 0,
  aiCount: 0,
  categoryTotal: 0,
  byCategory: [],
  recent: [],
});

const statCards = computed(() => [
  { label: '文章总数', value: stats.value.articleTotal, hint: `已发布 ${stats.value.published} · 草稿 ${stats.value.draft}`, color: '#0f766e' },
  { label: '累计浏览', value: stats.value.views, hint: '所有文章浏览量之和', color: '#b45309' },
  { label: '内容分类', value: stats.value.categoryTotal, hint: '分类下仍有文章时不可删除', color: '#1d4ed8' },
  { label: '含 AI 内容', value: stats.value.aiCount, hint: '需在页面展示 AI 生成标识', color: '#7c3aed' },
]);

const maxValue = computed(() => Math.max(1, ...stats.value.byCategory.map((c) => c.value)));
const barWidth = (v) => `${Math.max(4, (v / maxValue.value) * 100)}%`;

const statusText = (s) => ({ draft: '草稿', published: '已发布', offline: '已下线' })[s] || s;
const statusType = (s) => ({ draft: 'info', published: 'success', offline: 'warning' })[s] || 'info';

async function load() {
  loading.value = true;
  try {
    stats.value = await getOverview();
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 16px;
}

.stat-card {
  background: #fff;
  border: 1px solid var(--hk-border);
  border-radius: 10px;
  padding: 18px 20px;
}

.stat-label {
  font-size: 13px;
  color: var(--hk-muted);
}

.stat-value {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.4;
  margin: 4px 0 2px;
  font-variant-numeric: tabular-nums;
}

.stat-hint {
  font-size: 12px;
  color: #98a6b0;
}

.two-col {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 14px;
  margin-bottom: 16px;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  margin: 0;
}

.bars {
  display: grid;
  gap: 14px;
}

.bar-row {
  display: grid;
  grid-template-columns: 72px 1fr 32px;
  align-items: center;
  gap: 10px;
}

.bar-name {
  font-size: 13px;
  color: #45525c;
}

.bar-track {
  height: 8px;
  background: #eef2f3;
  border-radius: 99px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 99px;
  background: linear-gradient(90deg, #2dd4bf, #0f766e);
  transition: width 0.5s ease;
}

.bar-value {
  text-align: right;
  color: #45525c;
}

.check-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 16px;
}

.check-list li {
  display: flex;
  gap: 10px;
}

.ok {
  color: #0f766e;
  margin-top: 2px;
}

.check-title {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 600;
}

.check-desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--hk-muted);
}

.recent :deep(.el-table) {
  font-size: 13px;
}

@media (max-width: 1200px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .two-col {
    grid-template-columns: 1fr;
  }
}
</style>
