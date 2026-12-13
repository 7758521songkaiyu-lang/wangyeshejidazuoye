import { createRouter, createWebHashHistory } from 'vue-router';
import { useUserStore } from '../stores/user';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { title: '登录', public: true },
  },
  {
    path: '/',
    component: () => import('../layout/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('../views/DashboardView.vue'),
        meta: { title: '数据概览', icon: 'DataLine', auth: true },
      },
      {
        path: 'articles',
        name: 'articles',
        component: () => import('../views/ArticleListView.vue'),
        meta: { title: '文章管理', icon: 'Document', auth: true },
      },
      {
        path: 'articles/create',
        name: 'article-create',
        component: () => import('../views/ArticleEditView.vue'),
        meta: { title: '新增文章', hidden: true, auth: true },
      },
      {
        path: 'articles/:id/edit',
        name: 'article-edit',
        component: () => import('../views/ArticleEditView.vue'),
        meta: { title: '编辑文章', hidden: true, auth: true },
      },
      {
        path: 'categories',
        name: 'categories',
        component: () => import('../views/CategoryView.vue'),
        meta: { title: '分类管理', icon: 'Menu', auth: true },
      },
      {
        path: 'banners',
        name: 'banners',
        component: () => import('../views/BannerView.vue'),
        meta: { title: '轮播管理', icon: 'Picture', auth: true },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
    meta: { title: '页面不存在', public: true },
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

/**
 * 全局前置守卫（对应实验三/六的路由鉴权）
 * 未登录访问受保护页面 -> 跳登录，并把原地址带在 query.redirect 上
 */
router.beforeEach((to) => {
  const user = useUserStore();
  document.title = to.meta.title ? `${to.meta.title} · 健康科普后台` : '健康科普后台';

  if (to.meta.auth && !user.isLogin) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  // 已登录再访问登录页，直接回首页
  if (to.name === 'login' && user.isLogin) {
    return { path: '/dashboard' };
  }
  return true;
});

export default router;
