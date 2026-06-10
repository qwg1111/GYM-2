<template>
  <!-- 单条训练动作卡片 -->
  <van-swipe-cell>
    <div class="action-item" @click="$emit('edit', item)">
      <div class="action-item__header">
        <span class="action-item__name">{{ item.name || '未命名动作' }}</span>
        <van-icon name="edit" size="16" color="#86868b" />
      </div>
      <div class="action-item__detail">
        <span class="action-item__sets">{{ item.sets }}组 × {{ item.reps }}次</span>
        <span class="action-item__weight">{{ displayWeight }}</span>
      </div>
      <div v-if="item.notes" class="action-item__notes">{{ item.notes }}</div>
    </div>

    <!-- 右滑删除 -->
    <template #right>
      <van-button
        square
        type="danger"
        text="删除"
        class="action-item__delete-btn"
        @click="$emit('delete', item.id)"
      />
    </template>
  </van-swipe-cell>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TrainingItem } from '@/types'
import { useSettingsStore } from '@/stores/settings'

const props = defineProps<{
  /** 训练动作数据 */
  item: TrainingItem
}>()

defineEmits<{
  (e: 'edit', item: TrainingItem): void
  (e: 'delete', id: string): void
}>()

const settingsStore = useSettingsStore()

/** 格式化显示重量 */
const displayWeight = computed(() => {
  if (props.item.weight <= 0) return '自重'
  return settingsStore.displayWeight(props.item.weight)
})
</script>

<style lang="scss" scoped>
.action-item {
  @include card;
  cursor: pointer;
  transition: background 0.2s;

  &:active {
    background: $color-bg-tertiary;
  }

  &__header {
    @include flex-row-center;
    justify-content: space-between;
    margin-bottom: $spacing-xs;
  }

  &__name {
    font-size: $font-size-lg;
    font-weight: 600;
    color: $color-text-primary;
  }

  &__detail {
    @include flex-row-center;
    gap: $spacing-md;
    font-size: $font-size-base;
    color: $color-text-secondary;
  }

  &__sets {
    color: $color-accent-light;
    font-weight: 500;
  }

  &__weight {
    color: $color-success;
    font-weight: 500;
  }

  &__notes {
    margin-top: $spacing-xs;
    font-size: $font-size-sm;
    color: $color-text-secondary;
    @include text-ellipsis-lines(2);
  }

  &__delete-btn {
    height: 100%;
  }
}
</style>
