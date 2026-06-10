<template>
  <!-- 导入模板弹窗 -->
  <van-popup
    :show="show"
    position="bottom"
    round
    :style="{ maxHeight: '70vh' }"
    @update:show="$emit('update:show', $event)"
  >
    <div class="import-template">
      <div class="import-template__header">
        <span class="import-template__title">导入模板</span>
        <van-icon name="cross" size="20" @click="close" />
      </div>

      <!-- 模板列表为空 -->
      <van-empty
        v-if="filteredTemplates.length === 0"
        description="暂无模板，请先创建模板"
        image="search"
      />

      <!-- 模板列表 -->
      <div v-else class="import-template__list">
        <div
          v-for="tpl in filteredTemplates"
          :key="tpl.id"
          class="import-template__item"
          @click="onImport(tpl)"
        >
          <div class="import-template__item-title">{{ tpl.title }}</div>
          <div class="import-template__item-info">
            {{ tpl.actionList.length }}个动作
          </div>
          <van-icon name="arrow" color="#86868b" />
        </div>
      </div>

      <!-- 跳转到模板管理 -->
      <div class="import-template__footer">
        <van-button plain type="primary" size="small" round block @click="goToTemplate">
          管理模板
        </van-button>
      </div>
    </div>
  </van-popup>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import type { BodyPart, TrainTemplate } from '@/types'
import { useTemplateStore } from '@/stores/template'

const props = defineProps<{
  /** 是否显示弹窗 */
  show: boolean
  /** 当前训练部位 */
  bodyPart: BodyPart
}>()

const emit = defineEmits<{
  (e: 'update:show', val: boolean): void
  (e: 'import', template: TrainTemplate): void
}>()

const router = useRouter()
const templateStore = useTemplateStore()

/** 按当前部位过滤的模板列表 */
const filteredTemplates = computed(() =>
  templateStore.getTemplatesByBodyPart(props.bodyPart)
)

/** 关闭弹窗 */
function close() {
  emit('update:show', false)
}

/** 导入模板 */
function onImport(tpl: TrainTemplate) {
  emit('import', tpl)
  showToast({ message: `已导入「${tpl.title}」`, type: 'success' })
  close()
}

/** 跳转到模板管理页 */
function goToTemplate() {
  close()
  router.push('/template')
}
</script>

<style lang="scss" scoped>
.import-template {
  padding: $spacing-md;
  padding-bottom: calc(#{$spacing-lg} + env(safe-area-inset-bottom, 0px));

  &__header {
    @include flex-row-center;
    justify-content: space-between;
    padding-bottom: $spacing-md;
    border-bottom: 1px solid $color-border;
    margin-bottom: $spacing-md;
  }

  &__title {
    font-size: $font-size-xl;
    font-weight: 600;
    color: $color-text-primary;
  }

  &__list {
    max-height: 50vh;
    overflow-y: auto;
  }

  &__item {
    @include flex-row-center;
    gap: $spacing-md;
    padding: $spacing-md;
    border-radius: $radius-sm;
    cursor: pointer;
    transition: background 0.2s;

    &:active {
      background: $color-bg-tertiary;
    }

    &-title {
      flex: 1;
      font-size: $font-size-base;
      color: $color-text-primary;
      font-weight: 500;
    }

    &-info {
      font-size: $font-size-sm;
      color: $color-text-secondary;
    }
  }

  &__footer {
    margin-top: $spacing-md;
    padding-top: $spacing-md;
    border-top: 1px solid $color-border;
  }
}
</style>
