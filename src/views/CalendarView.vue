<template>
  <!-- 日历页 -->
  <div class="calendar-view">
    <NavBar title="训练日历" :show-back="false" />

    <!-- 日历主体 -->
    <div class="calendar-view__body">
      <van-calendar
        :min-date="minDate"
        :max-date="maxDate"
        :show-mark="true"
        :poppable="false"
        :style="{ height: '420px' }"
        color="#4a7cf7"
        @confirm="onDateSelect"
      >
        <template #bottom-info="day">
          <!-- 自定义日期底部标记 -->
          <div v-if="getDateStatus(day.date)" class="calendar-view__marker">
            <div
              class="calendar-view__dot"
              :class="{
                'calendar-view__dot--completed': getDateStatus(day.date) === 'completed',
                'calendar-view__dot--trained': getDateStatus(day.date) === 'trained',
              }"
            />
          </div>
        </template>
      </van-calendar>
    </div>

    <!-- 选中日期的操作面板 -->
    <van-action-sheet
      v-model:show="showActionSheet"
      :title="actionSheetTitle"
      :actions="actionSheetActions"
      cancel-text="取消"
      close-on-click-action
      @select="onActionSelect"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import type { BodyPart } from '@/types'
import { BODY_PARTS, BODY_PART_CONFIG } from '@/types'
import { formatDateISO, formatDateChinese, parseDate } from '@/utils/date'
import { useTrainingStore } from '@/stores/training'
import NavBar from '@/components/layout/NavBar.vue'

const router = useRouter()
const trainingStore = useTrainingStore()

/** 日历最小/最大日期 */
const minDate = new Date(new Date().getFullYear() - 1, 0, 1)
const maxDate = new Date(new Date().getFullYear() + 1, 11, 31)

/** 选中的日期 */
const selectedDate = ref('')

/** 操作面板显示状态 */
const showActionSheet = ref(false)

/** 操作面板标题 */
const actionSheetTitle = computed(() => {
  if (!selectedDate.value) return ''
  return formatDateChinese(parseDate(selectedDate.value))
})

/** 操作面板选项（四个训练部位） */
const actionSheetActions = computed(() => {
  if (!selectedDate.value) return []
  return BODY_PARTS.map((bp) => {
    const config = BODY_PART_CONFIG[bp]
    const actions = trainingStore.getRecordForBodyPart(selectedDate.value, bp)
    const hasActions = actions.length > 0
    return {
      name: config.label,
      subname: hasActions ? `${actions.length}个动作` : '暂无记录',
      color: hasActions ? '#4a7cf7' : '#86868b',
      value: bp,
    }
  })
})

/**
 * 获取日期的训练状态
 * @returns 'completed' | 'trained' | null
 */
function getDateStatus(date: Date): 'completed' | 'trained' | null {
  const dateStr = formatDateISO(date)
  if (trainingStore.isCompleted(dateStr)) return 'completed'
  if (trainingStore.hasRecord(dateStr)) return 'trained'
  return null
}

/** 日期选中回调 */
function onDateSelect(date: Date) {
  selectedDate.value = formatDateISO(date)
  showActionSheet.value = true
}

/** 操作面板选项选中回调 */
function onActionSelect(action: { value: BodyPart }) {
  router.push({
    name: 'training',
    params: { bodyPart: action.value, date: selectedDate.value },
  })
}
</script>

<style lang="scss" scoped>
.calendar-view {
  min-height: 100vh;
  min-height: 100dvh;
  background: $color-bg-primary;

  &__body {
    padding: $spacing-md;
  }

  &__marker {
    @include flex-center;
    height: 8px;
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: $color-accent;

    &--completed {
      background: $color-success;
    }

    &--trained {
      background: $color-accent;
    }
  }
}

:deep(.van-calendar) {
  border-radius: $radius-md;
  overflow: hidden;
}

:deep(.van-calendar__header-title) {
  color: $color-text-primary;
}

:deep(.van-calendar__weekday) {
  color: $color-text-secondary;
}

:deep(.van-calendar__day) {
  color: $color-text-primary;
}

:deep(.van-calendar__selected-day) {
  background: $color-accent !important;
  color: #fff !important;
}

:deep(.van-action-sheet__header) {
  background: $color-bg-secondary;
  color: $color-text-primary;
}
</style>
