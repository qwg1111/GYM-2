<template>
  <!-- 统计页 -->
  <div class="stats-view">
    <NavBar title="训练统计" :show-back="false" />

    <div class="stats-view__content">
      <!-- 月份选择 -->
      <div class="stats-view__month-selector">
        <van-icon name="arrow-left" size="20" color="#4a7cf7" @click="prevMonth" />
        <span class="stats-view__month-text">{{ currentYear }}年{{ currentMonth }}月</span>
        <van-icon name="arrow" size="20" color="#4a7cf7" @click="nextMonth" />
      </div>

      <!-- 本月概览 -->
      <div class="stats-view__card">
        <div class="stats-view__card-title">
          <van-icon name="bar-chart-o" color="#4a7cf7" />
          本月概览
        </div>
        <div class="stats-view__overview">
          <div class="stats-view__stat">
            <div class="stats-view__stat-value">{{ trainingDays }}</div>
            <div class="stats-view__stat-label">训练天数</div>
          </div>
          <div class="stats-view__stat">
            <div class="stats-view__stat-value stats-view__stat-value--success">
              {{ completedDays }}
            </div>
            <div class="stats-view__stat-label">打卡完成</div>
          </div>
          <div class="stats-view__stat">
            <div class="stats-view__stat-value stats-view__stat-value--accent">
              {{ totalActions }}
            </div>
            <div class="stats-view__stat-label">总动作数</div>
          </div>
        </div>
      </div>

      <!-- 部位训练次数 -->
      <div class="stats-view__card">
        <div class="stats-view__card-title">
          <van-icon name="fire-o" color="#ff3b30" />
          部位训练统计
        </div>
        <div class="stats-view__body-parts">
          <div
            v-for="bp in bodyParts"
            :key="bp"
            class="stats-view__bp-item"
          >
            <div class="stats-view__bp-header">
              <span class="stats-view__bp-label">
                <van-icon :name="BODY_PART_CONFIG[bp].icon" :color="BODY_PART_CONFIG[bp].color" />
                {{ BODY_PART_CONFIG[bp].label }}
              </span>
              <span class="stats-view__bp-count">{{ getBodyPartCount(bp) }}次</span>
            </div>
            <div class="stats-view__bp-bar">
              <div
                class="stats-view__bp-bar-fill"
                :style="{
                  width: getBodyPartPercent(bp) + '%',
                  background: BODY_PART_CONFIG[bp].color,
                }"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 最近7天打卡 -->
      <div class="stats-view__card">
        <div class="stats-view__card-title">
          <van-icon name="clock-o" color="#ff9500" />
          最近7天打卡
        </div>
        <div class="stats-view__checkin">
          <div
            v-for="item in last7Days"
            :key="item.date"
            class="stats-view__checkin-item"
          >
            <div
              class="stats-view__checkin-dot"
              :class="{
                'stats-view__checkin-dot--completed': item.status === 'completed',
                'stats-view__checkin-dot--trained': item.status === 'trained',
              }"
            >
              <van-icon
                v-if="item.status === 'completed'"
                name="passed"
                color="#fff"
                size="14"
              />
            </div>
            <div class="stats-view__checkin-date">{{ formatDateLabel(item.date) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { BodyPart } from '@/types'
import { BODY_PARTS, BODY_PART_CONFIG } from '@/types'
import { useTrainingStore } from '@/stores/training'
import { parseDate, formatDateSlash } from '@/utils/date'
import NavBar from '@/components/layout/NavBar.vue'

const trainingStore = useTrainingStore()

/** 当前查看的年月 */
const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth() + 1)

/** 训练部位列表 */
const bodyParts = BODY_PARTS

/** 本月训练天数 */
const trainingDays = computed(() =>
  trainingStore.getTrainingDaysInMonth(currentYear.value, currentMonth.value)
)

/** 本月打卡完成天数 */
const completedDays = computed(() =>
  trainingStore.getCompletedDaysInMonth(currentYear.value, currentMonth.value)
)

/** 本月总动作数 */
const totalActions = computed(() => {
  const records = trainingStore.getRecordsInMonth(currentYear.value, currentMonth.value)
  return records.reduce((sum, r) => {
    return (
      sum +
      BODY_PARTS.reduce((s, bp) => s + r[bp].length, 0)
    )
  }, 0)
})

/** 最近7天打卡状态 */
const last7Days = computed(() => trainingStore.getLast7DaysStatus())

/** 获取指定部位本月训练次数 */
function getBodyPartCount(bp: BodyPart): number {
  return trainingStore.getBodyPartCountInMonth(currentYear.value, currentMonth.value, bp)
}

/** 获取指定部位训练百分比（相对于本月天数） */
function getBodyPartPercent(bp: BodyPart): number {
  const daysInMonth = new Date(currentYear.value, currentMonth.value, 0).getDate()
  const count = getBodyPartCount(bp)
  return Math.min((count / daysInMonth) * 100, 100)
}

/** 上一月 */
function prevMonth() {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
}

/** 下一月 */
function nextMonth() {
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
}

/** 格式化日期标签（月/日） */
function formatDateLabel(dateStr: string): string {
  return formatDateSlash(parseDate(dateStr))
}
</script>

<style lang="scss" scoped>
.stats-view {
  min-height: 100vh;
  min-height: 100dvh;
  background: $color-bg-primary;

  &__content {
    padding: $spacing-md;
    padding-bottom: calc(50px + #{$spacing-lg} + env(safe-area-inset-bottom, 0px));
  }

  // 月份选择器
  &__month-selector {
    @include flex-center;
    gap: $spacing-lg;
    padding: $spacing-md 0;
  }

  &__month-text {
    font-size: $font-size-xl;
    font-weight: 600;
    color: $color-text-primary;
    min-width: 120px;
    text-align: center;
  }

  // 统计卡片
  &__card {
    @include card;
    padding: $spacing-lg;
  }

  &__card-title {
    @include flex-row-center;
    gap: $spacing-sm;
    font-size: $font-size-lg;
    font-weight: 600;
    color: $color-text-primary;
    margin-bottom: $spacing-md;
  }

  // 概览数据
  &__overview {
    display: flex;
    justify-content: space-around;
  }

  &__stat {
    @include flex-center;
    flex-direction: column;
    gap: $spacing-xs;

    &-value {
      font-size: $font-size-xxl;
      font-weight: 700;
      color: $color-text-primary;

      &--success {
        color: $color-success;
      }

      &--accent {
        color: $color-accent;
      }
    }

    &-label {
      font-size: $font-size-sm;
      color: $color-text-secondary;
    }
  }

  // 部位统计
  &__body-parts {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;
  }

  &__bp-item {
    width: 100%;
  }

  &__bp-header {
    @include flex-row-center;
    justify-content: space-between;
    margin-bottom: $spacing-xs;
  }

  &__bp-label {
    @include flex-row-center;
    gap: $spacing-xs;
    font-size: $font-size-base;
    color: $color-text-primary;
  }

  &__bp-count {
    font-size: $font-size-sm;
    color: $color-text-secondary;
    font-weight: 600;
  }

  &__bp-bar {
    height: 8px;
    background: $color-bg-tertiary;
    border-radius: 4px;
    overflow: hidden;
  }

  &__bp-bar-fill {
    height: 100%;
    border-radius: 4px;
    transition: width 0.3s ease;
    min-width: 0;
  }

  // 打卡记录
  &__checkin {
    display: flex;
    justify-content: space-between;
  }

  &__checkin-item {
    @include flex-center;
    flex-direction: column;
    gap: $spacing-xs;
  }

  &__checkin-dot {
    @include flex-center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 2px solid $color-border;
    background: transparent;
    transition: all 0.2s;

    &--completed {
      background: $color-success;
      border-color: $color-success;
    }

    &--trained {
      background: transparent;
      border-color: $color-accent;
    }
  }

  &__checkin-date {
    font-size: $font-size-xs;
    color: $color-text-secondary;
  }
}
</style>
