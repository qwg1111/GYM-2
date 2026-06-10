<template>
  <!-- 顶部导航栏 -->
  <van-nav-bar
    :title="title"
    :left-arrow="showBack"
    :left-text="showBack ? '返回' : ''"
    :fixed="true"
    :placeholder="true"
    :z-index="100"
    @click-left="onClickLeft"
  >
    <template v-if="$slots.right" #right>
      <slot name="right" />
    </template>
  </van-nav-bar>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

/** Props定义 */
const props = withDefaults(
  defineProps<{
    /** 标题文本 */
    title: string
    /** 是否显示返回按钮 */
    showBack?: boolean
  }>(),
  {
    showBack: true,
  }
)

const router = useRouter()

/** 点击返回按钮 */
function onClickLeft() {
  router.back()
}
</script>

<style lang="scss" scoped>
:deep(.van-nav-bar) {
  background: $color-bg-secondary;
  border-bottom: 1px solid $color-border;
}

:deep(.van-nav-bar__title) {
  color: $color-text-primary;
  font-size: $font-size-lg;
  font-weight: 600;
}

:deep(.van-nav-bar__text) {
  color: $color-accent;
}

:deep(.van-nav-bar__arrow) {
  color: $color-accent;
}
</style>
