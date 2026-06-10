<template>
  <!-- 顶部日期栏 -->
  <div class="date-bar" @click="openCalendar">
    <div class="date-bar__left">
      <van-icon name="notes-o" size="20" color="#4a7cf7" />
      <span class="date-bar__date">{{ formattedDate }}</span>
    </div>
    <div class="date-bar__right">
      <van-icon name="calendar-o" size="20" color="#86868b" />
    </div>
  </div>

  <!-- 日历弹窗（teleport到body，避免事件冒泡干扰） -->
  <teleport to="body">
    <van-calendar
      v-model:show="showCalendar"
      :min-date="minDate"
      :max-date="maxDate"
      :show-mark="true"
      :poppable="true"
      :round="true"
      position="bottom"
      color="#4a7cf7"
      @confirm="onDateConfirm"
      @closed="onCalendarClosed"
    />
  </teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { formatDateChinese, formatDateISO, parseDate, getToday } from '@/utils/date'

/** 日历弹窗显示状态 */
const showCalendar = ref(false)

/** 当前选中的日期字符串 */
const currentDate = ref(getToday())

/** 格式化的中文日期 */
const formattedDate = computed(() => formatDateChinese(parseDate(currentDate.value)))

/** 日历最小日期（一年前） */
const minDate = new Date(new Date().getFullYear() - 1, 0, 1)
/** 日历最大日期（一年后） */
const maxDate = new Date(new Date().getFullYear() + 1, 11, 31)

/** 定义事件 */
const emit = defineEmits<{
  (e: 'date-change', date: string): void
}>()

/** 打开日历 */
function openCalendar() {
  showCalendar.value = true
}

/** 日历关闭回调 */
function onCalendarClosed() {
  showCalendar.value = false
}

/** 日历确认选择日期 */
function onDateConfirm(date: Date) {
  const dateStr = formatDateISO(date)
  currentDate.value = dateStr
  showCalendar.value = false
  emit('date-change', dateStr)
}
</script>

<style lang="scss" scoped>
.date-bar {
  @include card;
  @include flex-row-center;
  justify-content: space-between;
  cursor: pointer;
  transition: background 0.2s;
  user-select: none;

  &:active {
    background: $color-bg-tertiary;
  }

  &__left {
    @include flex-row-center;
    gap: $spacing-sm;
  }

  &__date {
    font-size: $font-size-lg;
    font-weight: 600;
    color: $color-text-primary;
  }

  &__right {
    @include flex-center;
  }
}
</style>
