<template>
  <el-container class="layout">
    <el-aside :width="collapsed ? '64px' : '220px'" class="aside">
      <div class="brand">
        <div class="brand-mark">康</div>
        <div v-show="!collapsed" class="brand-text">
          <span class="brand-title">健康科普平台</span>
          <span class="brand-sub">内容管理后台</span>
        </div>
      </div>

      <el-menu
        :default-active="route.path"
        :collapse="collapsed"
        :collapse-transition="false"
        router
        class="menu"
      >
        <el-menu-item
          v-for="item in menuItems"
          :key="item.path"
          :index="item.path"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <template #title>{{ item.title }}</template>
        </el-menu-item>
      </el-menu>

      <div v-show="!collapsed" class="aside-foot">
        <p class="foot-line">数据仅用于教学演示</p>
        <p class="foot-line">内容需人工复核后发布</p>
      </div>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="collapsed = !collapsed">
            <component :is="collapsed ? 'Expand' : 'Fold'" />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item>后台</el-breadcrumb-item>
            <el-breadcrumb-item>{{ route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-tag size="small" :type="user.isSuper ? 'danger' : 'info'" effect="plain">
            {{ user.isSuper ? '超级管理员' : '普通管理员' }}
          </el-tag>
          <el-dropdown @command="onCommand">
            <span class="user-chip">
              <el-avatar :size="26" class="avatar">{{ user.displayName.slice(0, 1) }}</el-avatar>
              <span>{{ user.displayName }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">账号信息</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useUserStore } from '../stores/user';

const route = useRoute();
const router = useRouter();
const user = useUserStore();
const collapsed = ref(false);

// 菜单直接从路由表推导，新增页面不用改两处
const menuItems = computed(() => {
  const parent = router.options.routes.find((r) => r.path === '/');
  return (parent?.children || [])
    .filter((r) => !r.meta?.hidden)
    .map((r) => ({ path: `/${r.path}`, title: r.meta.title, icon: r.meta.icon }));
});

async function onCommand(cmd) {
  if (cmd === 'logout') {
    await ElMessageBox.confirm('确定退出登录吗？', '提示', {
      confirmButtonText: '退出',
      cancelButtonText: '取消',
      type: 'warning',
    });
    user.logout();
    ElMessage.success('已退出登录');
    router.replace({ name: 'login' });
    return;
  }
  ElMessageBox.alert(
    `账号：${user.profile?.username}\n角色：${user.isSuper ? '超级管理员' : '普通管理员'}\n手机号：${user.profile?.phone || '未绑定'}\n\n（手机号由服务端脱敏后下发，前端拿不到完整号码）`,
    '账号信息',
    { confirmButtonText: '知道了' }
  );
}
</script>

<style scoped>
.layout {
  height: 100%;
}

.aside {
  background: #0e2b2a;
  display: flex;
  flex-direction: column;
  transition: width 0.2s ease;
  overflow: hidden;
}

.brand {
  height: 60px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-mark {
  width: 30px;
  height: 30px;
  flex: 0 0 30px;
  border-radius: 8px;
  background: linear-gradient(135deg, #14b8a6, #0f766e);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  display: grid;
  place-items: center;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
  white-space: nowrap;
}

.brand-title {
  color: #eaf5f3;
  font-size: 14px;
  font-weight: 600;
}

.brand-sub {
  color: #6f9c98;
  font-size: 11px;
}

.menu {
  border-right: none;
  background: transparent;
  padding: 10px 8px;
  flex: 1;
}

.menu :deep(.el-menu-item) {
  color: #a8c4c1;
  border-radius: 8px;
  margin-bottom: 4px;
  height: 44px;
}

.menu :deep(.el-menu-item:hover) {
  background: rgba(20, 184, 166, 0.12);
  color: #d9f2ee;
}

.menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, rgba(20, 184, 166, 0.28), rgba(20, 184, 166, 0.08));
  color: #fff;
  font-weight: 600;
}

.aside-foot {
  padding: 14px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.foot-line {
  margin: 0 0 4px;
  font-size: 11px;
  color: #5c8683;
  white-space: nowrap;
}

.header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid var(--hk-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.collapse-btn {
  font-size: 18px;
  cursor: pointer;
  color: #5b6a76;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 13px;
  color: #37474f;
  outline: none;
}

.avatar {
  background: #0f766e;
  font-size: 12px;
}

.main {
  padding: 20px;
  background: var(--hk-bg);
  overflow-y: auto;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
