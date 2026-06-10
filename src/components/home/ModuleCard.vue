<template>
  <!-- 训练模块卡片 -->
  <div class="module-card" :style="{ borderLeftColor: config.color }" @click="onClick">
    <div class="module-card__icon">
      <van-icon :name="config.icon" size="28" :color="config.color" />
    </div>
    <div class="module-card__content">
      <div class="module-card__title">{{ config.label }}</div>
      <div class="module-card__status">
        <template v-if="isCompleted">
          <van-tag type="success" size="medium" round>
            <van-icon name="passed" /> 已打卡
          </van-tag>
        </template>
        <template v-else-if="hasActions">
          <van-tag type="primary" size="medium" round>
            <van-icon name="edit" /> 已记录
          </van-tag>
        </template>
        <template v-else>
          <span class="module-card__empty">未训练</span>
        </template>
      </div>
    </div>
    <div class="module-card__arrow">
      <van-icon name="arrow" color="#86868b" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { BodyPart } from '@/types'
import { BODY_PART_CONFIG } from '@/types'
import { useTrainingStore } from '@/stores/training'

const props = defineProps<{
  /** 训练部位 */
  bodyPart: BodyPart
  /** 日期 */
  date: string
}>()

const router = useRouter()
const trainingStore = useTrainingStore()

/** 部位配置信息 */
const config = computed(() => BODY_PART_CONFIG[props.bodyPart])

/** 是否有训练动作 */
const hasActions = computed(() => {
  const actions = trainingStore.getRecordForBodyPart(props.date, props.bodyPart)
  return actions.length > 0
})

/** 是否已完成打卡 */
const isCompleted = computed(() => trainingStore.isCompleted(props.date))

/** 点击卡片跳转到训练编辑页 */
function onClick() {
  router.push({
    name: 'training',
    params: { bodyPart: props.bodyPart, date: props.date },
  })
}
</script>

<style lang="scss" scoped>
.module-card {
  @include card;
  @include flex-row-center;
  gap: $spacing-md;
  border-left: 4px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
  padding: $spacing-md $spacing-lg;

  &:active {
    background: $color-bg-tertiary;
    transform: scale(0.98);
  }

  &__icon {
    @include flex-center;
    width: 48px;
    height: 48px;
    background: rgba($color-accent, 0.1);
    border-radius: $radius-sm;
    flex-shrink: 0;
  }

  &__content {
    flex: 1;
    min-width: 0;
  }

  &__title {
    font-size: $font-size-lg;
    font-weight: 600;
    color: $color-text-primary;
    margin-bottom: $spacing-xs;
  }

  &__status {
    display: flex;
    align-items: center;
  }

  &__empty {
    font-size: $font-size-sm;
    color: $color-text-secondary;
  }

  &__arrow {
    flex-shrink: 0;
  }
}
</style>
