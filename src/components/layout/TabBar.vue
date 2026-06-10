<template>
  <!-- 底部导航栏 -->
  <van-tabbar
    v-model="active"
    :fixed="true"
    :border="true"
    :safe-area-inset-bottom="true"
    @change="onTabChange"
  >
    <van-tabbar-item name="home" icon="home-o">首页</van-tabbar-item>
    <van-tabbar-item name="calendar" icon="calendar-o">日历</van-tabbar-item>
    <van-tabbar-item name="stats" icon="bar-chart-o">统计</van-tabbar-item>
    <van-tabbar-item name="profile" icon="user-o">我的</van-tabbar-item>
  </van-tabbar>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

/** 当前激活的Tab名称 */
const active = ref('home')

/** Tab名称与路由路径的映射 */
const tabRouteMap: Record<string, string> = {
  home: '/',
  calendar: '/calendar',
  stats: '/stats',
  profile: '/profile',
}

/** 路由路径与Tab名称的映射 */
const routeTabMap: Record<string, string> = {
  '/': 'home',
  '/calendar': 'calendar',
  '/stats': 'stats',
  '/profile': 'profile',
}

// 监听路由变化，同步Tab激活状态
watch(
  () => route.path,
  (path) => {
    if (routeTabMap[path] !== undefined) {
      active.value = routeTabMap[path]
    }
  },
  { immediate: true }
)

/** Tab切换事件处理 */
function onTabChange(name: string | number) {
  const path = tabRouteMap[name as string]
  if (path && route.path !== path) {
    router.push(path)
  }
}
</script>

<style lang="scss" scoped>
:deep(.van-tabbar) {
  background: $color-bg-secondary;
  border-top: 1px solid $color-border;
  height: 50px;
}

:deep(.van-tabbar-item) {
  background: $color-bg-secondary;
}

:deep(.van-tabbar-item--active) {
  color: $color-accent;
}
</style>
