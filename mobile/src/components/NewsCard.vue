<template>
  <view class="card" hover-class="card-hover" @tap="goDetail">
    <view class="card-main">
      <view class="title-row">
        <text class="title">{{ item.title }}</text>
      </view>
      <text class="summary" v-if="item.summary">{{ item.summary }}</text>
      <view class="meta">
        <text class="cat" v-if="item.category_name">{{ item.category_name }}</text>
        <text class="dot">·</text>
        <text class="date">{{ shortDate(item.created_at) }}</text>
        <text class="dot">·</text>
        <text class="views">{{ formatViews(item.view_count) }} 阅读</text>
      </view>
    </view>

    <view class="cover-wrap">
      <image class="cover" :src="cover" mode="aspectFill" lazy-load />
      <view v-if="item.ai_generated" class="ai-flag">AI</view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { assetUrl } from '../utils/env';
import { shortDate, formatViews } from '../utils/format';

const props = defineProps({
  item: { type: Object, required: true },
});

const cover = computed(() => assetUrl(props.item.cover_url));

function goDetail() {
  uni.navigateTo({ url: `/pages/detail/detail?id=${props.item.id}` });
}
</script>

<style scoped>
.card {
  display: flex;
  padding: 26rpx 24rpx;
  background: #ffffff;
  border-radius: 18rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(15, 118, 110, 0.05);
}

.card-hover {
  background: #f7fbfa;
}

.card-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-right: 20rpx;
}

.title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1f2933;
  line-height: 1.45;
  /* 最多两行 */
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.summary {
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #7c8b96;
  line-height: 1.55;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.meta {
  margin-top: 16rpx;
  display: flex;
  align-items: center;
  font-size: 22rpx;
  color: #9aa8b2;
}

.cat {
  color: #0f766e;
  background: #eaf5f3;
  border-radius: 6rpx;
  padding: 2rpx 10rpx;
}

.dot {
  margin: 0 8rpx;
}

.cover-wrap {
  position: relative;
  width: 200rpx;
  height: 150rpx;
  flex: 0 0 200rpx;
  border-radius: 12rpx;
  overflow: hidden;
  background: #eef2f3;
}

.cover {
  width: 100%;
  height: 100%;
}

.ai-flag {
  position: absolute;
  right: 8rpx;
  bottom: 8rpx;
  font-size: 18rpx;
  color: #ffffff;
  background: rgba(15, 23, 25, 0.62);
  border-radius: 6rpx;
  padding: 2rpx 8rpx;
  letter-spacing: 1rpx;
}
</style>
