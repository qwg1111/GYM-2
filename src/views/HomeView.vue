<template>
  <!-- 首页 -->
  <div class="home-view">
    <!-- 顶部日期栏 -->
    <DateBar @date-change="onDateChange" />

    <!-- 训练模块卡片列表 -->
    <div class="home-view__modules">
      <div class="home-view__section-title">
        {{ isToday ? '今日训练' : '训练记录' }}
      </div>
      <ModuleCard
        v-for="bp in bodyParts"
        :key="bp"
        :body-part="bp"
        :date="currentDate"
      />
    </div>

    <!-- 快捷操作 -->
    <div class="home-view__actions">
      <van-button
        type="primary"
        size="large"
        round
        block
        icon="plus"
        @click="goToCalendar"
      >
        查看训练日历
      </van-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { BODY_PARTS } from '@/types'
import { getToday, formatDateChinese, parseDate } from '@/utils/date'
import DateBar from '@/components/home/DateBar.vue'
import ModuleCard from '@/components/home/ModuleCard.vue'

const router = useRouter()

/** 训练部位列表 */
const bodyParts = BODY_PARTS

/** 当前选中日期 */
const currentDate = ref(getToday())

/** 是否为今天 */
const isToday = computed(() => currentDate.value === getToday())

/** 日期变更回调 */
function onDateChange(date: string) {
  currentDate.value = date
  const label = formatDateChinese(parseDate(date))
  showToast(`已切换到 ${label}`)
}

/** 跳转到日历页 */
function goToCalendar() {
  router.push('/calendar')
}
</script>

<style lang="scss" scoped>
.home-view {
  padding: $spacing-md;
  padding-bottom: calc(50px + #{$spacing-lg} + env(safe-area-inset-bottom, 0px));

  &__modules {
    margin-top: $spacing-sm;
  }

  &__section-title {
    font-size: $font-size-lg;
    font-weight: 600;
    color: $color-text-primary;
    margin-bottom: $spacing-md;
    padding-left: $spacing-xs;
  }

  &__actions {
    margin-top: $spacing-lg;
    padding: 0 $spacing-xs;
  }
}
</style>
