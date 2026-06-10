import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

/**
 * 路由配置
 * 四个主Tab页面 + 训练编辑页 + 模板管理页
 */
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { showTabBar: true, tabBarIndex: 0 },
  },
  {
    path: '/calendar',
    name: 'calendar',
    component: () => import('@/views/CalendarView.vue'),
    meta: { showTabBar: true, tabBarIndex: 1 },
  },
  {
    path: '/training/:bodyPart/:date',
    name: 'training',
    component: () => import('@/views/TrainingView.vue'),
    props: true,
    meta: { showTabBar: false },
  },
  {
    path: '/template',
    name: 'template',
    component: () => import('@/views/TemplateView.vue'),
    meta: { showTabBar: false },
  },
  {
    path: '/stats',
    name: 'stats',
    component: () => import('@/views/StatsView.vue'),
    meta: { showTabBar: true, tabBarIndex: 2 },
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: { showTabBar: true, tabBarIndex: 3 },
  },
]

const router = createRouter({
  history: createWebHistory('/GYM-2/'),
  routes,
})

export default router
