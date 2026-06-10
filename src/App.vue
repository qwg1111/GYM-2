<template>
  <!-- 页面容器 -->
  <div class="app-container">
    <!-- 路由视图 -->
    <router-view />

    <!-- 底部导航栏（仅主Tab页面显示） -->
    <TabBar v-if="showTabBar" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TabBar from '@/components/layout/TabBar.vue'

const route = useRoute()

/** 是否显示底部TabBar */
const showTabBar = computed(() => route.meta.showTabBar === true)
</script>

<style lang="scss" scoped>
.app-container {
  min-height: 100vh;
  min-height: 100dvh;
  background: $color-bg-primary;
}
</style>
