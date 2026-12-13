<template>
  <div class="login-page">
    <div class="brand-side">
      <div class="brand-inner">
        <div class="logo-row">
          <div class="logo-mark">康</div>
          <span class="logo-text">健康科普平台</span>
        </div>
        <h1 class="slogan">让可靠的健康知识<br />被正确地读到</h1>
        <p class="sub">
          医药健康科普平台内容管理后台。所有 AIGC 生成的图片、配音与视频均经人工复核并加注标识后发布。
        </p>
        <ul class="feature-list">
          <li><span class="dot" />分层架构 · 参数化查询 · 接口限流</li>
          <li><span class="dot" />PC 管理端与移动端共用一套接口</li>
          <li><span class="dot" />内容合规审查与 AI 素材标识留痕</li>
        </ul>
      </div>
      <p class="copyright">课程综合大作业 · 教学演示用途</p>
    </div>

    <div class="form-side">
      <div class="form-box">
        <h2 class="form-title">登录后台</h2>
        <p class="form-desc">请使用管理员账号登录</p>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          @submit.prevent="onSubmit"
        >
          <el-form-item label="用户名" prop="username">
            <el-input v-model="form.username" placeholder="请输入用户名" :prefix-icon="User" clearable />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              show-password
              @keyup.enter="onSubmit"
            />
          </el-form-item>
          <el-button type="primary" class="submit" :loading="loading" @click="onSubmit">
            登 录
          </el-button>
        </el-form>

        <div class="demo-tip">
          <p class="tip-title">演示账号</p>
          <p class="tip-line">
            <code>admin / 123456</code> <span>超级管理员，可删除</span>
          </p>
          <p class="tip-line">
            <code>editor / 123456</code> <span>普通管理员，无删除权限</span>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { User, Lock } from '@element-plus/icons-vue';
import { useUserStore } from '../stores/user';

const router = useRouter();
const route = useRoute();
const user = useUserStore();

const formRef = ref(null);
const loading = ref(false);
const form = reactive({ username: 'admin', password: '123456' });

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码不少于 6 位', trigger: 'blur' },
  ],
};

async function onSubmit() {
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  loading.value = true;
  try {
    await user.login({ username: form.username, password: form.password });
    ElMessage.success(`欢迎回来，${user.displayName}`);
    // 登录后回到被拦截的页面，没有则进首页
    const redirect = route.query.redirect;
    router.replace(typeof redirect === 'string' ? redirect : '/dashboard');
  } catch {
    // 错误提示已在响应拦截器统一处理
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-page {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  height: 100%;
  background: #fff;
}

.brand-side {
  position: relative;
  background: radial-gradient(120% 120% at 10% 0%, #103f3c 0%, #0b2624 55%, #071a19 100%);
  color: #e9f4f2;
  padding: 56px 60px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.brand-side::after {
  content: '';
  position: absolute;
  right: -120px;
  bottom: -140px;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, rgba(20, 184, 166, 0.35), transparent 65%);
}

.logo-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-mark {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: linear-gradient(135deg, #2dd4bf, #0f766e);
  display: grid;
  place-items: center;
  font-weight: 700;
  color: #04211f;
}

.logo-text {
  font-size: 15px;
  letter-spacing: 1px;
}

.slogan {
  font-size: 36px;
  line-height: 1.38;
  font-weight: 600;
  margin: 0 0 20px;
  letter-spacing: 1px;
}

.sub {
  color: #9dbebb;
  font-size: 14px;
  line-height: 1.9;
  max-width: 420px;
  margin: 0 0 32px;
}

.feature-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 12px;
}

.feature-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: #c3d9d6;
}

.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #2dd4bf;
  box-shadow: 0 0 0 4px rgba(45, 212, 191, 0.14);
}

.copyright {
  position: relative;
  z-index: 1;
  font-size: 12px;
  color: #5c8683;
  margin: 0;
}

.form-side {
  display: grid;
  place-items: center;
  padding: 40px;
}

.form-box {
  width: 100%;
  max-width: 360px;
}

.form-title {
  font-size: 24px;
  margin: 0 0 8px;
  font-weight: 600;
}

.form-desc {
  color: var(--hk-muted);
  font-size: 13px;
  margin: 0 0 28px;
}

.submit {
  width: 100%;
  margin-top: 6px;
  letter-spacing: 4px;
}

.demo-tip {
  margin-top: 28px;
  padding: 14px 16px;
  border-radius: 10px;
  background: #f4f8f8;
  border: 1px dashed #cfe0de;
}

.tip-title {
  margin: 0 0 8px;
  font-size: 12px;
  color: #0f766e;
  font-weight: 600;
}

.tip-line {
  margin: 4px 0;
  font-size: 12px;
  color: #5b6a76;
  display: flex;
  gap: 8px;
  align-items: center;
}

.tip-line code {
  background: #fff;
  border: 1px solid #e0e8e7;
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 12px;
  color: #0f766e;
}

@media (max-width: 900px) {
  .login-page {
    grid-template-columns: 1fr;
  }
  .brand-side {
    display: none;
  }
}
</style>
