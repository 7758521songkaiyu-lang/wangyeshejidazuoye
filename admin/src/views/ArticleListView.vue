<template>
  <div>
    <div class="page-header">
      <div>
        <h2 class="page-title">文章管理</h2>
        <p class="page-desc">支持关键词检索、分类与状态筛选；分页参数由服务端收敛上限</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="$router.push('/articles/create')">
        新增文章
      </el-button>
    </div>

    <div class="page-card">
      <div class="toolbar">
        <el-input
          v-model="query.keyword"
          placeholder="搜索标题或摘要"
          clearable
          style="width: 240px"
          :prefix-icon="Search"
          @keyup.enter="reload"
          @clear="reload"
        />
        <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width: 150px" @change="reload">
          <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 140px" @change="reload">
          <el-option label="草稿" value="draft" />
          <el-option label="已发布" value="published" />
          <el-option label="已下线" value="offline" />
        </el-select>
        <el-select v-model="query.orderBy" style="width: 160px" @change="reload">
          <el-option label="最新创建" value="created_at desc" />
          <el-option label="最早创建" value="created_at asc" />
          <el-option label="浏览最多" value="view_count desc" />
        </el-select>
        <el-button :icon="Search" @click="reload">查询</el-button>
        <el-button text @click="onReset">重置</el-button>
      </div>

      <el-table v-loading="loading" :data="list" row-key="id" style="width: 100%">
        <el-table-column label="封面" width="88">
          <template #default="{ row }">
            <el-image
              v-if="row.cover_url"
              :src="row.cover_url"
              fit="cover"
              class="thumb"
              :preview-src-list="[row.cover_url]"
              preview-teleported
            />
            <div v-else class="thumb thumb-empty">无图</div>
          </template>
        </el-table-column>

        <el-table-column label="标题" min-width="300">
          <template #default="{ row }">
            <div class="title-cell">
              <span class="title-text">{{ row.title }}</span>
              <el-tag v-if="row.ai_generated" size="small" type="warning" effect="plain" class="ai-tag">
                AI 辅助
              </el-tag>
            </div>
            <p class="summary">{{ row.summary }}</p>
          </template>
        </el-table-column>

        <el-table-column prop="category_name" label="分类" width="106" />
        <el-table-column label="状态" width="96">
          <template #default="{ row }">
            <el-tag size="small" :type="statusType(row.status)" effect="light">
              {{ statusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="view_count" label="浏览" width="80" align="right" />
        <el-table-column prop="created_at" label="创建时间" width="160" />

        <el-table-column label="操作" width="196" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="$router.push(`/articles/${row.id}/edit`)">
              编辑
            </el-button>
            <el-button
              v-if="row.status !== 'published'"
              link
              type="success"
              size="small"
              @click="onStatus(row, 'published')"
            >
              发布
            </el-button>
            <el-button
              v-else
              link
              type="warning"
              size="small"
              @click="onStatus(row, 'offline')"
            >
              下线
            </el-button>
            <el-button
              link
              type="danger"
              size="small"
              :disabled="!user.isSuper"
              :title="user.isSuper ? '' : '仅超级管理员可删除'"
              @click="onDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="query.pageNo"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @current-change="load"
          @size-change="reload"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, Search } from '@element-plus/icons-vue';
import { deleteArticle, getArticleList, updateArticleStatus } from '../api/article';
import { getCategories } from '../api/content';
import { useUserStore } from '../stores/user';

const user = useUserStore();
const loading = ref(false);
const list = ref([]);
const total = ref(0);
const categories = ref([]);

const query = reactive({
  keyword: '',
  categoryId: null,
  status: null,
  orderBy: 'created_at desc',
  pageNo: 1,
  pageSize: 10,
});

const statusText = (s) => ({ draft: '草稿', published: '已发布', offline: '已下线' })[s] || s;
const statusType = (s) => ({ draft: 'info', published: 'success', offline: 'warning' })[s] || 'info';

async function load() {
  loading.value = true;
  try {
    const data = await getArticleList({
      keyword: query.keyword || undefined,
      categoryId: query.categoryId || undefined,
      status: query.status || undefined,
      orderBy: query.orderBy,
      pageNo: query.pageNo,
      pageSize: query.pageSize,
    });
    list.value = data.list;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
}

function reload() {
  query.pageNo = 1;
  load();
}

function onReset() {
  query.keyword = '';
  query.categoryId = null;
  query.status = null;
  query.orderBy = 'created_at desc';
  reload();
}

async function onStatus(row, status) {
  const action = status === 'published' ? '发布' : '下线';
  try {
    await ElMessageBox.confirm(`确定${action}《${row.title}》吗？`, `${action}确认`, {
      type: 'warning',
      confirmButtonText: action,
      cancelButtonText: '取消',
    });
  } catch {
    return;
  }
  await updateArticleStatus(row.id, status);
  ElMessage.success(`${action}成功`);
  load();
}

async function onDelete(row) {
  try {
    await ElMessageBox.confirm(
      `删除后不可恢复，确定删除《${row.title}》吗？`,
      '删除确认',
      { type: 'error', confirmButtonText: '删除', cancelButtonText: '取消' }
    );
  } catch {
    return;
  }
  try {
    await deleteArticle(row.id);
    ElMessage.success('已删除');
    if (list.value.length === 1 && query.pageNo > 1) query.pageNo -= 1;
    load();
  } catch {
    // 已发布文章会被后端拦截并提示，这里不重复弹窗
  }
}

onMounted(async () => {
  categories.value = await getCategories();
  load();
});
</script>

<style scoped>
.thumb {
  width: 64px;
  height: 44px;
  border-radius: 6px;
  display: block;
  overflow: hidden;
}

.thumb-empty {
  display: grid;
  place-items: center;
  font-size: 11px;
  color: #a7b3bc;
  background: #f3f6f7;
  border: 1px dashed #dbe3e7;
}

.title-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-text {
  font-weight: 500;
  color: #1f2933;
}

.ai-tag {
  flex: 0 0 auto;
  transform: scale(0.9);
}

.summary {
  margin: 4px 0 0;
  font-size: 12px;
  color: #8b99a3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 520px;
}
</style>
