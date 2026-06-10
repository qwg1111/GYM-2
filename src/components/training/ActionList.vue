<template>
  <!-- 训练动作列表 -->
  <div class="action-list">
    <!-- 空状态 -->
    <van-empty
      v-if="actions.length === 0"
      description="暂无训练动作"
      image="search"
      class="action-list__empty"
    />

    <!-- 动作列表 -->
    <ActionItem
      v-for="item in actions"
      :key="item.id"
      :item="item"
      @edit="$emit('edit', $event)"
      @delete="$emit('delete', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import type { TrainingItem } from '@/types'
import ActionItem from './ActionItem.vue'

defineProps<{
  /** 训练动作列表 */
  actions: TrainingItem[]
}>()

defineEmits<{
  (e: 'edit', item: TrainingItem): void
  (e: 'delete', id: string): void
}>()
</script>

<style lang="scss" scoped>
.action-list {
  &__empty {
    padding: $spacing-xl 0;
  }
}
</style>
