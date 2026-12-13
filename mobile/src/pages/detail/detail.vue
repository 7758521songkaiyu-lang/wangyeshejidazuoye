<template>
  <view class="page">
    <!-- 失败态：给出原因和重试，避免一直停在「加载中」 -->
    <view v-if="error" class="state-page">
      <text class="state-icon">⚠️</text>
      <text class="state-title">内容加载失败</text>
      <text class="state-desc">{{ error }}</text>
      <view class="state-btn" hover-class="btn-hover" @tap="retry">
        <text>重新加载</text>
      </view>
    </view>

    <!-- 加载中 -->
    <view v-else-if="!article" class="state-page">
      <text class="state-title">加载中…</text>
    </view>

    <!-- 正常内容 -->
    <view v-else class="article">
      <!-- 封面 -->
      <view class="cover-wrap">
        <image class="cover" :src="cover" mode="aspectFill" />
        <view class="cover-tags">
          <text v-if="article.category_name" class="tag-cat">{{ article.category_name }}</text>
          <text v-if="article.ai_generated" class="tag-ai">AI 生成</text>
        </view>
      </view>

      <view class="body">
        <text class="title">{{ article.title }}</text>

        <view class="meta">
          <text>{{ article.source || '本站原创' }}</text>
          <text class="dot">·</text>
          <text>{{ dateText }}</text>
          <text class="dot">·</text>
          <text>{{ article.view_count || 0 }} 阅读</text>
        </view>

        <!-- 有配音：可播放 -->
        <view v-if="hasAudio" class="audio-card">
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

        <!-- 无配音：说明清楚，不给出会失败的按钮 -->
        <view v-else class="audio-note">
          <text class="audio-note-text">本文暂未配置 AI 配音，可直接阅读正文</text>
        </view>

        <!-- 正文 -->
        <view class="content">
          <text v-for="(p, i) in paragraphs" :key="i" class="para">{{ p }}</text>
          <text v-if="!paragraphs.length" class="para empty-para">正文内容缺失，请返回列表查看其他文章。</text>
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
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';
import { fetchArticleDetail } from '../../api/article';
import { assetUrl } from '../../utils/env';
import { splitParagraphs } from '../../utils/format';

const article = ref(null);
const paragraphs = ref([]);
const error = ref('');
const playing = ref(false);
let audioCtx = null;
let articleId = 0;

const cover = computed(() => assetUrl(article.value?.cover_url));

const dateText = computed(() => String(article.value?.created_at || '').slice(0, 10) || '—');

// 只有后台真的配了音频才显示播放器；否则给静态说明，避免点了报「没有配置文件」
const hasAudio = computed(() => !!article.value?.audio_url);

async function load(id) {
  if (!id || Number.isNaN(id)) {
    error.value = '缺少文章编号，无法定位内容';
    return;
  }
  articleId = id;
  error.value = '';
  playing.value = false;
  if (audioCtx) {
    audioCtx.stop();
  }

  try {
    const data = await fetchArticleDetail(id);
    if (!data) {
      error.value = '文章不存在或已下线';
      return;
    }
    article.value = data;
    paragraphs.value = splitParagraphs(data.content);
    uni.setNavigationBarTitle({ title: String(data.title || '文章详情').slice(0, 12) });
  } catch (e) {
    article.value = null;
    error.value = e?.message || '请检查网络后重试';
  }
}

function retry() {
  load(articleId || 0);
}

function togglePlay() {
  if (!hasAudio.value) return;

  if (!audioCtx) {
    audioCtx = uni.createInnerAudioContext();
    audioCtx.src = assetUrl(article.value.audio_url);
    audioCtx.onEnded(() => (playing.value = false));
    audioCtx.onError((err) => {
      playing.value = false;
      console.error('[audio error]', audioCtx.src, err);
      uni.showToast({ title: '音频加载失败，请检查网络', icon: 'none' });
    });
  }

  if (playing.value) {
    audioCtx.pause();
    playing.value = false;
  } else {
    audioCtx.play();
    playing.value = true;
  }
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
  load(Number(query?.id));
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
  background: #ffffff;
  min-height: 100vh;
}

.article {
  padding-bottom: 140rpx;
}

/* 状态页（加载中 / 失败） */
.state-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 60rpx;
}

.state-icon {
  font-size: 64rpx;
  margin-bottom: 18rpx;
}

.state-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1f2933;
}

.state-desc {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #8b99a3;
  line-height: 1.7;
  text-align: center;
}

.state-btn {
  margin-top: 34rpx;
  padding: 18rpx 56rpx;
  background: #0f766e;
  border-radius: 40rpx;
}

.state-btn text {
  color: #ffffff;
  font-size: 27rpx;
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

.audio-note {
  margin-top: 28rpx;
  padding: 20rpx 24rpx;
  background: #fafbfb;
  border: 1rpx dashed #e2e9e8;
  border-radius: 14rpx;
}

.audio-note-text {
  font-size: 22rpx;
  color: #9aa8b2;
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

.empty-para {
  color: #9aa8b2;
  font-size: 26rpx;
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
</style>
