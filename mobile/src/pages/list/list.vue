<template>
  <view class="page">
    <!-- 搜索 -->
    <view class="search-row">
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input
          v-model="keyword"
          class="search-input"
          type="text"
          confirm-type="search"
          placeholder="搜索标题或摘要"
          placeholder-class="ph"
          @confirm="reload"
        />
        <text v-if="keyword" class="clear" @tap="onClear">✕</text>
      </view>
      <text class="search-btn" @tap="reload">搜索</text>
    </view>

    <!-- 分类筛选 -->
    <scroll-view class="chips" scroll-x :show-scrollbar="false">
      <view
        class="chip"
        :class="{ active: !categoryId }"
        @tap="pickCategory(null)"
      >
        全部
      </view>
      <view
        v-for="c in categories"
        :key="c.id"
        class="chip"
        :class="{ active: categoryId === c.id }"
        @tap="pickCategory(c.id)"
      >
        {{ c.name }}
      </view>
    </scroll-view>

    <view class="list">
      <NewsCard v-for="item in list" :key="item.id" :item="item" />
    </view>

    <view class="status-bar">
      <text v-if="loading">加载中…</text>
      <text v-else-if="finished && list.length">— 已经到底了 —</text>
      <text v-else-if="!list.length">没有找到相关文章</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad, onShow, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app';
import { fetchArticles } from '../../api/article';
import { get } from '../../api/request';
import NewsCard from '../../components/NewsCard.vue';

const list = ref([]);
const categories = ref([]);
const keyword = ref('');
const categoryId = ref(null);
const pageNo = ref(1);
const pageSize = 10;
const total = ref(0);
const loading = ref(false);
const finished = ref(false);

async function load({ append = false } = {}) {
  if (loading.value) return;
  loading.value = true;
  try {
    const data = await fetchArticles({
      keyword: keyword.value || undefined,
      categoryId: categoryId.value || undefined,
      pageNo: pageNo.value,
      pageSize,
    });

    total.value = data.total;
    list.value = append ? [...list.value, ...data.list] : data.list;
    // 已经取满总数就标记结束，避免无意义请求
    finished.value = list.value.length >= data.total;

    uni.setNavigationBarTitle({ title: keyword.value ? `搜索：${keyword.value}` : '全部文章' });
  } finally {
    loading.value = false;
    uni.stopPullDownRefresh();
  }
}

function reload() {
  pageNo.value = 1;
  finished.value = false;
  load();
}

function pickCategory(id) {
  categoryId.value = id;
  reload();
}

function onClear() {
  keyword.value = '';
  reload();
}

onLoad(async (query) => {
  // 支持从首页分类宫格带参数进入
  if (query?.categoryId) categoryId.value = Number(query.categoryId);
  const data = await get('/categories', { withCount: 1 });
  categories.value = data;
  load();
});

// tabBar 页面无法通过 url 带参，首页点分类时把 id 存进本地存储，这里取一次并清掉
onShow(() => {
  const pending = uni.getStorageSync('listCategoryId');
  if (pending && Number(pending) !== categoryId.value) {
    uni.removeStorageSync('listCategoryId');
    categoryId.value = Number(pending);
    keyword.value = '';
    reload();
  }
});

onReachBottom(() => {
  if (finished.value || loading.value) return;
  pageNo.value += 1;
  load({ append: true });
});

onPullDownRefresh(reload);
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #f4f7f6;
}

.search-row {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx 12rpx;
  background: #0f766e;
}

.search-box {
  flex: 1;
  height: 68rpx;
  background: #ffffff;
  border-radius: 34rpx;
  display: flex;
  align-items: center;
  padding: 0 22rpx;
}

.search-icon {
  font-size: 24rpx;
  margin-right: 10rpx;
}

.search-input {
  flex: 1;
  font-size: 26rpx;
  color: #1f2933;
}

.ph {
  color: #9aa8b2;
}

.clear {
  font-size: 24rpx;
  color: #9aa8b2;
  padding: 0 6rpx;
}

.search-btn {
  color: #ffffff;
  font-size: 26rpx;
  margin-left: 18rpx;
}

.chips {
  white-space: nowrap;
  padding: 18rpx 24rpx 6rpx;
  background: #0f766e;
}

.chip {
  display: inline-block;
  padding: 8rpx 26rpx;
  margin-right: 14rpx;
  border-radius: 26rpx;
  font-size: 24rpx;
  color: #a9cdc9;
  background: rgba(255, 255, 255, 0.12);
}

.chip.active {
  background: #ffffff;
  color: #0f766e;
  font-weight: 600;
}

.list {
  padding: 22rpx 24rpx 0;
}

.status-bar {
  text-align: center;
  padding: 26rpx 0 40rpx;
  font-size: 23rpx;
  color: #9aa8b2;
}
</style>
