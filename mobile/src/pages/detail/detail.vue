<template>
  <view class="page" v-if="article">
    <!-- 封面 -->
    <view class="cover-wrap">
      <image class="cover" :src="assetUrl(article.cover_url)" mode="aspectFill" />
      <view class="cover-tags">
        <text class="tag-cat">{{ article.category_name }}</text>
        <text v-if="article.ai_generated" class="tag-ai">AI 生成</text>
      </view>
    </view>

    <view class="body">
      <text class="title">{{ article.title }}</text>

      <view class="meta">
        <text>{{ article.source || '本站原创' }}</text>
        <text class="dot">·</text>
        <text>{{ article.created_at.slice(0, 10) }}</text>
        <text class="dot">·</text>
        <text>{{ article.view_count }} 阅读</text>
      </view>

      <!-- AI 语音播报：优先播放上传的配音文件，未配置时 H5 端用浏览器语音合成 -->
      <view class="audio-card">
        <view class="audio-left">
          <view class="play-btn" hover-class="play-hover" @tap="togglePlay">
            <text class="play-icon">{{ playing ? '❚❚' : '▶' }}</text>
          </view>
          <view class="audio-info">
            <text class="audio-title">AI 语音播报</text>
            <text class="audio-sub">{{ playing ? '正在播放…' : '点击收听本文内容' }}</text>
          </view>
        </view>
        <text class="audio-badge">AI 合成</text>
      </view>

      <!-- 正文 -->
      <view class="content">
        <text v-for="(p, i) in paragraphs" :key="i" class="para">{{ p }}</text>
      </view>

      <!-- 来源与合规 -->
      <view class="compliance">
        <text class="comp-title">内容来源与合规说明</text>
        <text class="comp-line">来源：{{ article.source || '本站原创' }}</text>
        <text class="comp-line">
          本篇{{ article.ai_generated ? '含 AI 辅助生成内容，' : '' }}已经人工复核；封面插画为 AIGC 生成并保留「AI生成」标识。
        </text>
        <text class="comp-line warn">本文为健康科普内容，不能替代医生的诊断与治疗建议。</text>
      </view>

      <view class="bottom-space" />
    </view>

    <!-- 底部操作条 -->
    <view class="bottom-bar">
      <view class="bar-btn ghost" hover-class="btn-hover" @tap="copyLink">
        <text>复制链接</text>
      </view>
      <view class="bar-btn primary" hover-class="btn-hover" @tap="goHome">
        <text>回到首页</text>
      </view>
    </view>
  </view>

  <view v-else class="loading-page">
    <text class="loading-text">加载中…</text>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';
import { fetchArticleDetail } from '../../api/article';
import { assetUrl } from '../../utils/env';
import { splitParagraphs } from '../../utils/format';

const article = ref(null);
const paragraphs = ref([]);
const playing = ref(false);
let audioCtx = null;

async function load(id) {
  const data = await fetchArticleDetail(id);
  article.value = data;
  paragraphs.value = splitParagraphs(data.content);
  uni.setNavigationBarTitle({ title: data.title.slice(0, 12) });
}

function togglePlay() {
  // 通道一：后台配置了配音文件，直接播放
  if (article.value.audio_url) {
    if (!audioCtx) {
      audioCtx = uni.createInnerAudioContext();
      audioCtx.src = assetUrl(article.value.audio_url);
      audioCtx.onEnded(() => (playing.value = false));
      audioCtx.onError(() => {
        playing.value = false;
        uni.showToast({ title: '音频加载失败', icon: 'none' });
      });
    }
    if (playing.value) {
      audioCtx.pause();
      playing.value = false;
    } else {
      audioCtx.play();
      playing.value = true;
    }
    return;
  }

  // 通道二：H5 端用浏览器语音合成实时播报（无需音频文件）
  // #ifdef H5
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    if (playing.value) {
      window.speechSynthesis.cancel();
      playing.value = false;
      return;
    }
    const utter = new window.SpeechSynthesisUtterance(
      `${article.value.title}。${(article.value.summary || '')}`
    );
    utter.lang = 'zh-CN';
    utter.rate = 0.95;
    utter.onend = () => (playing.value = false);
    utter.onerror = () => (playing.value = false);
    window.speechSynthesis.speak(utter);
    playing.value = true;
    return;
  }
  // #endif

  uni.showToast({ title: '暂未配置配音文件', icon: 'none' });
}

function copyLink() {
  uni.setClipboardData({
    data: `健康科普：${article.value.title}（文章 ID ${article.value.id}）`,
    success: () => uni.showToast({ title: '已复制', icon: 'none' }),
  });
}

function goHome() {
  uni.switchTab({ url: '/pages/index/index' });
}

onLoad((query) => {
  if (query?.id) load(Number(query.id));
});

onUnload(() => {
  if (audioCtx) {
    audioCtx.destroy();
    audioCtx = null;
  }
});
</script>

<style scoped>
.page {
  padding-bottom: 140rpx;
  background: #ffffff;
  min-height: 100vh;
}

.cover-wrap {
  position: relative;
  width: 100%;
  height: 420rpx;
  background: #eef2f3;
}

.cover {
  width: 100%;
  height: 100%;
}

.cover-tags {
  position: absolute;
  left: 24rpx;
  top: 24rpx;
  display: flex;
}

.tag-cat {
  font-size: 22rpx;
  color: #0f766e;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 8rpx;
  padding: 4rpx 14rpx;
  margin-right: 10rpx;
}

.tag-ai {
  font-size: 22rpx;
  color: #ffffff;
  background: rgba(15, 23, 25, 0.55);
  border-radius: 8rpx;
  padding: 4rpx 14rpx;
}

.body {
  padding: 30rpx 30rpx 0;
  margin-top: -28rpx;
  background: #ffffff;
  border-radius: 28rpx 28rpx 0 0;
  position: relative;
}

.title {
  font-size: 40rpx;
  font-weight: 700;
  line-height: 1.45;
  color: #16211c;
}

.meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 16rpx;
  font-size: 22rpx;
  color: #9aa8b2;
}

.dot {
  margin: 0 10rpx;
}

.audio-card {
  margin-top: 28rpx;
  padding: 22rpx 24rpx;
  background: linear-gradient(135deg, #eef8f6, #e3f2ef);
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.audio-left {
  display: flex;
  align-items: center;
}

.play-btn {
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  background: #0f766e;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 18rpx;
}

.play-hover {
  background: #0b5f59;
}

.play-icon {
  color: #ffffff;
  font-size: 24rpx;
}

.audio-info {
  display: flex;
  flex-direction: column;
}

.audio-title {
  font-size: 26rpx;
  color: #0f766e;
  font-weight: 600;
}

.audio-sub {
  font-size: 21rpx;
  color: #7fa9a4;
  margin-top: 2rpx;
}

.audio-badge {
  font-size: 20rpx;
  color: #0f766e;
  border: 1rpx solid #b9dcd6;
  border-radius: 6rpx;
  padding: 2rpx 10rpx;
}

.content {
  margin-top: 30rpx;
}

.para {
  display: block;
  font-size: 30rpx;
  line-height: 2;
  color: #2b3a42;
  margin-bottom: 22rpx;
  text-align: justify;
}

.compliance {
  margin-top: 20rpx;
  padding: 24rpx;
  background: #fafbfb;
  border: 1rpx solid #eef2f3;
  border-radius: 14rpx;
  display: flex;
  flex-direction: column;
}

.comp-title {
  font-size: 24rpx;
  font-weight: 600;
  color: #45525c;
  margin-bottom: 10rpx;
}

.comp-line {
  font-size: 22rpx;
  color: #8b99a3;
  line-height: 1.8;
}

.warn {
  color: #b45309;
  margin-top: 6rpx;
}

.bottom-space {
  height: 40rpx;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  padding: 18rpx 24rpx calc(18rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  border-top: 1rpx solid #eef2f3;
}

.bar-btn {
  flex: 1;
  height: 82rpx;
  border-radius: 41rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
}

.ghost {
  border: 1rpx solid #d6e2df;
  color: #0f766e;
  margin-right: 18rpx;
}

.primary {
  background: #0f766e;
  color: #ffffff;
}

.btn-hover {
  opacity: 0.85;
}

.loading-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-text {
  font-size: 26rpx;
  color: #9aa8b2;
}
</style>
