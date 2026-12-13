<template>
  <view class="page">
    <!-- 顶部搜索 -->
    <view class="topbar">
      <view class="search" hover-class="search-hover" @tap="goSearch">
        <text class="search-icon">🔍</text>
        <text class="search-ph">搜索：膳食 / 睡眠 / 运动</text>
      </view>
    </view>

    <!-- 请求失败：给出原因和重试入口 -->
    <view v-if="error" class="error-box">
      <text class="error-text">{{ error }}</text>
      <view class="error-btn" hover-class="more-hover" @tap="load">
        <text>重新加载</text>
      </view>
    </view>

    <!-- 轮播 -->
    <swiper
      v-if="banners.length"
      class="banner"
      circular
      autoplay
      :interval="4000"
      :duration="400"
      indicator-dots
      indicator-color="rgba(255,255,255,.45)"
      indicator-active-color="#ffffff"
    >
      <swiper-item v-for="b in banners" :key="b.id">
        <view class="banner-item" hover-class="banner-hover" @tap="goList()">
          <image class="banner-img" :src="assetUrl(b.image_url)" mode="aspectFill" />
          <view class="banner-shade" />
          <view class="banner-text">
            <text class="banner-title">{{ b.title }}</text>
            <text class="banner-sub">科普内容仅供参考，不替代医生诊断</text>
          </view>
        </view>
      </swiper-item>
    </swiper>

    <!-- 分类宫格 -->
    <view class="block">
      <CategoryGrid :list="categories" @select="onCategory" />
    </view>

    <!-- 最新发布 -->
    <view class="section-head">
      <view class="section-left">
        <text class="section-title">最新发布</text>
        <text class="section-sub">共 {{ articles.length }} 篇</text>
      </view>
      <view class="more" hover-class="more-hover" @tap="goList()">
        <text>查看全部</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <view class="list">
      <NewsCard v-for="item in articles" :key="item.id" :item="item" />
      <view v-if="!loading && !articles.length" class="empty">
        <text class="empty-icon">📭</text>
        <text class="empty-text">暂无内容</text>
      </view>
    </view>

    <!-- AIGC 合规声明 -->
    <view class="notice">
      <text class="notice-title">AIGC 素材说明</text>
      <text class="notice-text">
        本页封面插画、轮播图为人工智能生成内容，已在图片右下角保留「AI生成」标识；科普正文经人工复核后发布。
      </text>
      <text class="notice-text">
        所有内容仅用于健康知识普及，不能替代医生的诊断与治疗建议。
      </text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onPullDownRefresh, onShow } from '@dcloudio/uni-app';
import { fetchHome } from '../../api/article';
import { assetUrl } from '../../utils/env';
import NewsCard from '../../components/NewsCard.vue';
import CategoryGrid from '../../components/CategoryGrid.vue';

const banners = ref([]);
const categories = ref([]);
const articles = ref([]);
const loading = ref(false);
const error = ref('');

async function load() {
  if (loading.value) return;
  loading.value = true;
  error.value = '';
  try {
    const data = await fetchHome();
    banners.value = data?.banners || [];
    categories.value = data?.categories || [];
    articles.value = data?.articles || [];
  } catch (e) {
    error.value = e?.message || '首页数据加载失败，请检查网络';
  } finally {
    loading.value = false;
    uni.stopPullDownRefresh();
  }
}

function goList(categoryId) {
  // 列表页是 tabBar 页面，只能用 switchTab；switchTab 不支持 query，参数走本地存储。
  // 传 0 表示「全部」，用于重置列表页已有的筛选条件。
  uni.setStorageSync('listCategoryId', categoryId ? categoryId : 0);
  uni.switchTab({ url: '/pages/list/list' });
}

// 点搜索框：进列表页、重置筛选并自动聚焦输入框
function goSearch() {
  uni.setStorageSync('listCategoryId', 0);
  uni.setStorageSync('focusSearch', 1);
  uni.switchTab({ url: '/pages/list/list' });
}

function onCategory(c) {
  goList(c.id);
}

onShow(load);
onPullDownRefresh(load);
</script>

<style scoped>
.error-box {
  margin: 16rpx 24rpx 0;
  padding: 20rpx 24rpx;
  background: #fff8f0;
  border: 1rpx solid #f2d6b3;
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.error-text {
  flex: 1;
  font-size: 23rpx;
  color: #b45309;
  line-height: 1.6;
  padding-right: 16rpx;
}

.error-btn {
  flex: 0 0 auto;
  padding: 10rpx 26rpx;
  background: #0f766e;
  border-radius: 30rpx;
}

.error-btn text {
  color: #ffffff;
  font-size: 23rpx;
}

.banner-hover {
  opacity: 0.92;
}

.topbar {
  padding: 20rpx 24rpx 8rpx;
  background: linear-gradient(180deg, #0f766e 0%, #12807a 60%, rgba(18, 128, 122, 0) 100%);
}

.search {
  height: 72rpx;
  border-radius: 36rpx;
  background: rgba(255, 255, 255, 0.92);
  display: flex;
  align-items: center;
  padding: 0 24rpx;
}

.search-hover {
  background: #ffffff;
}

.search-icon {
  font-size: 26rpx;
  margin-right: 12rpx;
}

.search-ph {
  font-size: 26rpx;
  color: #9aa8b2;
}

.banner {
  height: 300rpx;
  margin: -8rpx 24rpx 0;
  border-radius: 20rpx;
  overflow: hidden;
}

.banner-item {
  position: relative;
  width: 100%;
  height: 100%;
}

.banner-img {
  width: 100%;
  height: 100%;
}

.banner-shade {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  /* 素材是浅色调插画，左侧文字需要压暗才读得清 */
  background: linear-gradient(
    100deg,
    rgba(6, 32, 30, 0.82) 0%,
    rgba(6, 32, 30, 0.55) 38%,
    rgba(6, 32, 30, 0.12) 68%,
    rgba(6, 32, 30, 0) 100%
  );
}

.banner-text {
  position: absolute;
  left: 26rpx;
  bottom: 26rpx;
  right: 26rpx;
  display: flex;
  flex-direction: column;
}

.banner-title {
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1.4;
}

.banner-sub {
  color: rgba(255, 255, 255, 0.78);
  font-size: 21rpx;
  margin-top: 6rpx;
}

.block {
  margin: 24rpx 24rpx 0;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 34rpx 24rpx 18rpx;
}

.section-left {
  display: flex;
  align-items: baseline;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2933;
  margin-right: 12rpx;
}

.section-sub {
  font-size: 22rpx;
  color: #9aa8b2;
}

.more {
  display: flex;
  align-items: center;
  font-size: 24rpx;
  color: #0f766e;
}

.more-hover {
  opacity: 0.6;
}

.arrow {
  margin-left: 4rpx;
  font-size: 26rpx;
}

.list {
  padding: 0 24rpx;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 0;
}

.empty-icon {
  font-size: 60rpx;
}

.empty-text {
  font-size: 26rpx;
  color: #9aa8b2;
  margin-top: 12rpx;
}

.notice {
  margin: 30rpx 24rpx 0;
  padding: 24rpx;
  background: #ffffff;
  border-radius: 16rpx;
  border: 1rpx dashed #cfe0de;
  display: flex;
  flex-direction: column;
}

.notice-title {
  font-size: 24rpx;
  font-weight: 600;
  color: #0f766e;
  margin-bottom: 8rpx;
}

.notice-text {
  font-size: 22rpx;
  color: #8b99a3;
  line-height: 1.75;
}
</style>
