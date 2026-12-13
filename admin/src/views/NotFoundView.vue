<template>
  <div class="not-found">
    <p class="code">404</p>
    <p class="desc">页面不存在，可能是链接已失效</p>
    <el-button type="primary" @click="$router.replace('/dashboard')">返回首页</el-button>
  </div>
</template>

<style scoped>
.not-found {
  height: 100%;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 12px;
  background: #fff;
}

.code {
  font-size: 64px;
  font-weight: 700;
  color: #0f766e;
  margin: 0;
  letter-spacing: 2px;
}

.desc {
  color: #6b7a86;
  margin: 0 0 8px;
  font-size: 14px;
}
</style>
