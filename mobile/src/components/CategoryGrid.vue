<template>
  <view class="grid">
    <view
      v-for="(c, i) in list"
      :key="c.id"
      class="grid-item"
      hover-class="item-hover"
      @tap="$emit('select', c)"
    >
      <view class="icon-wrap" :style="{ background: gradients[i % gradients.length] }">
        <text class="icon">{{ icons[i % icons.length] }}</text>
      </view>
      <text class="name">{{ c.name }}</text>
      <text class="count">{{ c.article_count || 0 }} 篇</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  list: { type: Array, default: () => [] },
});
defineEmits(['select']);

// 用 emoji 作为分类图标，避免额外图片资源与多端兼容问题
const icons = ['🥗', '🏃', '🧠', '🛡️', '🌙', '🍵'];
const gradients = [
  'linear-gradient(135deg,#e6f6ee,#d3efdf)',
  'linear-gradient(135deg,#e6f1fb,#d6e8fa)',
  'linear-gradient(135deg,#f1ecfb,#e4dcf7)',
  'linear-gradient(135deg,#e6f4f7,#d3eaf0)',
  'linear-gradient(135deg,#eaeefb,#dde4f8)',
  'linear-gradient(135deg,#fbeee2,#f6e2cf)',
];
</script>

<style scoped>
.grid {
  display: flex;
  flex-wrap: wrap;
  background: #ffffff;
  border-radius: 18rpx;
  padding: 10rpx 0 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(15, 118, 110, 0.05);
}

.grid-item {
  width: 33.333%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 22rpx;
}

.item-hover {
  opacity: 0.7;
}

.icon-wrap {
  width: 88rpx;
  height: 88rpx;
  border-radius: 26rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon {
  font-size: 40rpx;
  line-height: 1;
}

.name {
  margin-top: 12rpx;
  font-size: 25rpx;
  color: #1f2933;
  font-weight: 500;
}

.count {
  font-size: 20rpx;
  color: #9aa8b2;
  margin-top: 2rpx;
}
</style>
