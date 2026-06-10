<template>
  <!-- 训练动作表单（底部弹出） -->
  <van-popup
    :show="show"
    position="bottom"
    round
    :style="{ maxHeight: '85vh' }"
    @update:show="$emit('update:show', $event)"
  >
    <div class="action-form">
      <div class="action-form__header">
        <span class="action-form__title">{{ isEdit ? '编辑动作' : '添加动作' }}</span>
        <van-icon name="cross" size="20" @click="close" />
      </div>

      <van-form @submit="onSubmit" class="action-form__body">
        <!-- 动作名称 -->
        <van-field
          v-model="formData.name"
          label="动作名称"
          placeholder="例如：卧推、深蹲"
          :rules="[{ required: true, message: '请输入动作名称' }]"
          clearable
        />

        <!-- 组数 -->
        <van-field label="组数" is-link>
          <template #input>
            <van-stepper v-model="formData.sets" :min="1" :max="20" theme="round" />
          </template>
        </van-field>

        <!-- 次数 -->
        <van-field label="次数" is-link>
          <template #input>
            <van-stepper v-model="formData.reps" :min="1" :max="100" theme="round" />
          </template>
        </van-field>

        <!-- 重量 -->
        <van-field
          v-model="formData.weight"
          :label="`重量(${settingsStore.weightUnit})`"
          type="number"
          placeholder="0表示自重"
          clearable
        >
          <template #button>
            <span style="color: #86868b">{{ settingsStore.weightUnit }}</span>
          </template>
        </van-field>

        <!-- 备注 -->
        <van-field
          v-model="formData.notes"
          label="备注"
          type="textarea"
          placeholder="可选备注信息"
          rows="2"
          autosize
          maxlength="200"
          show-word-limit
        />

        <!-- 提交按钮 -->
        <div class="action-form__submit">
          <van-button type="primary" block round native-type="submit">
            {{ isEdit ? '保存修改' : '添加动作' }}
          </van-button>
        </div>
      </van-form>
    </div>
  </van-popup>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { showToast } from 'vant'
import type { TrainingItem } from '@/types'
import { createEmptyTrainingItem } from '@/types'
import { generateId } from '@/utils/id'
import { useSettingsStore } from '@/stores/settings'

const props = defineProps<{
  /** 是否显示弹窗 */
  show: boolean
  /** 编辑模式下的动作数据 */
  editItem?: TrainingItem | null
}>()

const emit = defineEmits<{
  (e: 'update:show', val: boolean): void
  (e: 'submit', item: TrainingItem): void
}>()

const settingsStore = useSettingsStore()

/** 是否为编辑模式 */
const isEdit = computed(() => !!props.editItem)

/** 表单数据 */
const formData = ref({
  name: '',
  sets: 3,
  reps: 10,
  weight: '',
  notes: '',
})

// 监听编辑数据变化，填充表单
watch(
  () => props.editItem,
  (item) => {
    if (item) {
      formData.value = {
        name: item.name,
        sets: item.sets,
        reps: item.reps,
        weight: item.weight > 0 ? String(settingsStore.fromKg(item.weight)) : '',
        notes: item.notes,
      }
    } else {
      resetForm()
    }
  },
  { immediate: true }
)

/** 重置表单 */
function resetForm() {
  formData.value = {
    name: '',
    sets: 3,
    reps: 10,
    weight: '',
    notes: '',
  }
}

/** 关闭弹窗 */
function close() {
  emit('update:show', false)
}

/** 表单提交 */
function onSubmit() {
  if (!formData.value.name.trim()) {
    showToast('请输入动作名称')
    return
  }

  const weightNum = formData.value.weight ? Number(formData.value.weight) : 0
  const weightInKg = settingsStore.toKg(weightNum)

  const item: TrainingItem = {
    id: isEdit.value && props.editItem ? props.editItem.id : generateId(),
    name: formData.value.name.trim(),
    sets: formData.value.sets,
    reps: formData.value.reps,
    weight: weightInKg,
    notes: formData.value.notes.trim(),
  }

  emit('submit', item)
  close()
  resetForm()
}
</script>

<style lang="scss" scoped>
.action-form {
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

  &__body {
    :deep(.van-field__label) {
      color: $color-text-primary;
      width: 80px;
    }
  }

  &__submit {
    margin-top: $spacing-lg;
    padding: 0 $spacing-xs;
  }
}
</style>
