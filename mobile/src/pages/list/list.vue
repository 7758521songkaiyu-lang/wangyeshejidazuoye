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
          :focus="searchFocus"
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

    <view v-if="error" class="error-box">
      <text class="error-text">{{ error }}</text>
      <text class="error-btn" @tap="reload">重试</text>
    </view>

    <view class="list">
      <NewsCard v-for="item in list" :key="item.id" :item="item" />
    </view>

    <view class="status-bar">
      <text v-if="loading">加载中…</text>
      <text v-else-if="error">加载失败，请点击上方「重试」</text>
      <text v-else-if="finished && list.length">— 已经到底了 —</text>
      <!-- 只有确认请求成功过才敢说「没有文章」，否则会把网络问题误报成空列表 -->
      <text v-else-if="loaded && !list.length">没有找到相关文章</text>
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
const loaded = ref(false);
const error = ref('');
const searchFocus = ref(false);

async function load({ append = false } = {}) {
  if (loading.value) return;
  loading.value = true;
  if (!append) error.value = '';
  try {
    // 只传有值的参数：小程序端 undefined 会被拼成字符串 "undefined"，
    // 后端会当成真的搜索词，结果必然是 0 条（Bug 10）
    const params = { page: pageNo.value, pageSize };
    if (keyword.value) params.keyword = keyword.value;
    if (categoryId.value) params.categoryId = categoryId.value;

    const data = await fetchArticles(params);

    const rows = data?.list || [];
    total.value = data?.total || 0;
    list.value = append ? [...list.value, ...rows] : rows;
    loaded.value = true;
    // 已经取满总数就标记结束，避免无意义请求
    finished.value = list.value.length >= total.value;

    uni.setNavigationBarTitle({ title: keyword.value ? `搜索：${keyword.value}` : '全部文章' });
  } catch (e) {
    error.value = e?.message || '加载失败，请重试';
    // 上拉加载失败要把页码退回去，否则会跳过一页数据
    if (append && pageNo.value > 1) pageNo.value -= 1;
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
  // 支持从首页分类宫格带参数进入（H5 直接打开带参链接的场景）
  if (query?.categoryId) categoryId.value = Number(query.categoryId);
  // 分类筛选条是次要内容，拉不到也不能挡住文章列表
  try {
    const data = await get('/categories', { withCount: 1 }, { silent: true });
    categories.value = Array.isArray(data) ? data : [];
  } catch (e) {
    console.error('[categories fail]', e?.message);
    categories.value = [];
  }
});

// tabBar 页面无法通过 url 带参，首页点分类 / 搜索时把标记存进本地存储，这里取一次并清掉。
// 列表的首次加载统一放在 onShow，避免 onLoad 与 onShow 同时发请求时筛选条件被覆盖。
onShow(() => {
  if (uni.getStorageSync('focusSearch')) {
    uni.removeStorageSync('focusSearch');
    searchFocus.value = true;
  }

  const pending = uni.getStorageSync('listCategoryId');
  // 首次进入 getStorageSync 返回空字符串；有值（含 0）说明是从首页带筛选意图进来的
  if (pending !== '' && pending !== null && pending !== undefined) {
    uni.removeStorageSync('listCategoryId');
    const id = Number(pending);
    categoryId.value = id > 0 ? id : null;
    keyword.value = '';
    reload();
    return;
  }

  if (!list.value.length && !loading.value && !error.value) {
    load();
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

.error-box {
  margin: 20rpx 24rpx 0;
  padding: 18rpx 24rpx;
  background: #fff8f0;
  border: 1rpx solid #f2d6b3;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.error-text {
  flex: 1;
  font-size: 23rpx;
  color: #b45309;
  padding-right: 16rpx;
}

.error-btn {
  font-size: 23rpx;
  color: #0f766e;
  font-weight: 600;
}

.status-bar {
  text-align: center;
  padding: 26rpx 0 40rpx;
  font-size: 23rpx;
  color: #9aa8b2;
}
</style>
