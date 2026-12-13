<script>
export default {
  onLaunch() {
    console.log('健康科普 App Launch');
  },
  onShow() {},
  onHide() {},
};
</script>

<style>
/* 全局基础样式：rpx 会按 750 设计稿等比换算 */
page {
  background-color: #f4f7f6;
  color: #1f2933;
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 28rpx;
  line-height: 1.7;
}

view,
text,
image {
  box-sizing: border-box;
}

.page {
  padding-bottom: 40rpx;
}
</style>
