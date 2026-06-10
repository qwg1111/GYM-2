<template>
  <!-- 训练编辑页 -->
  <div class="training-view">
    <!-- 顶部导航栏 -->
    <NavBar :title="pageTitle" :show-back="true">
      <template #right>
        <van-icon name="notes-o" size="22" color="#4a7cf7" @click="showSaveTemplate = true" />
      </template>
    </NavBar>

    <!-- 训练动作列表 -->
    <div class="training-view__content">
      <ActionList
        :actions="currentActions"
        @edit="onEditAction"
        @delete="onDeleteAction"
      />
    </div>

    <!-- 底部操作按钮区 -->
    <div class="training-view__bottom">
      <div class="training-view__btn-row">
        <van-button
          type="primary"
          icon="plus"
          round
          class="training-view__btn"
          @click="onAddAction"
        >
          添加动作
        </van-button>
        <van-button
          plain
          type="primary"
          icon="down"
          round
          class="training-view__btn"
          @click="showImport = true"
        >
          导入模板
        </van-button>
      </div>
      <div class="training-view__btn-row">
        <van-button
          plain
          type="primary"
          icon="clock-o"
          round
          class="training-view__btn"
          @click="showCopyHistory = true"
        >
          复制历史
        </van-button>
        <van-button
          :type="isCompleted ? 'default' : 'success'"
          :icon="isCompleted ? 'passed' : 'certificate'"
          round
          class="training-view__btn"
          @click="onToggleCompletion"
        >
          {{ isCompleted ? '取消打卡' : '打卡' }}
        </van-button>
      </div>
    </div>

    <!-- 添加/编辑动作弹窗 -->
    <ActionForm
      v-model:show="showForm"
      :edit-item="editingItem"
      @submit="onFormSubmit"
    />

    <!-- 导入模板弹窗 -->
    <ImportTemplate
      v-model:show="showImport"
      :body-part="bodyPart"
      @import="onImportTemplate"
    />

    <!-- 复制历史弹窗 -->
    <van-calendar
      v-model:show="showCopyHistory"
      :poppable="true"
      :round="true"
      position="bottom"
      color="#4a7cf7"
      @confirm="onCopyHistory"
    />

    <!-- 保存为模板弹窗 -->
    <van-dialog
      v-model:show="showSaveTemplate"
      title="保存为模板"
      show-cancel-button
      :before-close="onSaveTemplate"
    >
      <div style="padding: 16px">
        <van-field
          v-model="templateName"
          label="模板名称"
          placeholder="请输入模板名称"
          clearable
        />
      </div>
    </van-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showSuccessToast } from 'vant'
import type { BodyPart, TrainingItem, TrainTemplate } from '@/types'
import { BODY_PART_CONFIG } from '@/types'
import { generateId } from '@/utils/id'
import { formatDateISO, formatDateChinese, parseDate } from '@/utils/date'
import { useTrainingStore } from '@/stores/training'
import { useTemplateStore } from '@/stores/template'
import NavBar from '@/components/layout/NavBar.vue'
import ActionList from '@/components/training/ActionList.vue'
import ActionForm from '@/components/training/ActionForm.vue'
import ImportTemplate from '@/components/training/ImportTemplate.vue'

const route = useRoute()
const router = useRouter()
const trainingStore = useTrainingStore()
const templateStore = useTemplateStore()

/** 路由参数：训练部位 */
const bodyPart = computed(() => route.params.bodyPart as BodyPart)
/** 路由参数：日期 */
const date = computed(() => route.params.date as string)

/** 页面标题 */
const pageTitle = computed(() => {
  const partLabel = BODY_PART_CONFIG[bodyPart.value]?.label || ''
  const dateObj = parseDate(date.value)
  const month = dateObj.getMonth() + 1
  const day = dateObj.getDate()
  return `${partLabel} · ${month}月${day}日`
})

/** 当前部位的训练动作列表 */
const currentActions = computed(() =>
  trainingStore.getRecordForBodyPart(date.value, bodyPart.value)
)

/** 是否已完成打卡 */
const isCompleted = computed(() => trainingStore.isCompleted(date.value))

// ============ 弹窗状态 ============
const showForm = ref(false)
const showImport = ref(false)
const showCopyHistory = ref(false)
const showSaveTemplate = ref(false)

/** 编辑中的动作 */
const editingItem = ref<TrainingItem | null>(null)

/** 模板名称 */
const templateName = ref('')

// ============ 操作方法 ============

/** 添加动作 */
function onAddAction() {
  editingItem.value = null
  showForm.value = true
}

/** 编辑动作 */
function onEditAction(item: TrainingItem) {
  editingItem.value = { ...item }
  showForm.value = true
}

/** 删除动作 */
function onDeleteAction(id: string) {
  trainingStore.removeAction(date.value, bodyPart.value, id)
  showToast('已删除')
}

/** 表单提交（新增或编辑） */
function onFormSubmit(item: TrainingItem) {
  if (editingItem.value) {
    trainingStore.updateAction(date.value, bodyPart.value, item)
    showSuccessToast('已更新')
  } else {
    trainingStore.addAction(date.value, bodyPart.value, item)
    showSuccessToast('已添加')
  }
  editingItem.value = null
}

/** 导入模板 */
function onImportTemplate(tpl: TrainTemplate) {
  // 为模板中的动作生成新ID
  const newActions = tpl.actionList.map((item) => ({
    ...item,
    id: generateId(),
  }))
  // 追加到当前记录（不清除已有动作）
  const record = trainingStore.ensureRecord(date.value)
  const existing = record[bodyPart.value]
  trainingStore.setActionsForBodyPart(date.value, bodyPart.value, [
    ...existing,
    ...newActions,
  ])
}

/** 复制历史记录 */
function onCopyHistory(selectedDate: Date) {
  const sourceDate = formatDateISO(selectedDate)
  if (sourceDate === date.value) {
    showToast('不能复制当天记录')
    return
  }
  const sourceActions = trainingStore.getRecordForBodyPart(sourceDate, bodyPart.value)
  if (sourceActions.length === 0) {
    showToast('该日期无训练记录')
    return
  }
  trainingStore.copyRecordToDate(sourceDate, date.value, bodyPart.value)
  showSuccessToast('已复制历史记录')
}

/** 切换打卡状态 */
function onToggleCompletion() {
  trainingStore.toggleCompletion(date.value)
  if (isCompleted.value) {
    showSuccessToast('打卡成功！')
  } else {
    showToast('已取消打卡')
  }
}

/** 保存为模板 */
function onSaveTemplate(
  action: string,
  done: () => void
) {
  if (action === 'confirm') {
    if (!templateName.value.trim()) {
      showToast('请输入模板名称')
      done()
      return
    }
    if (currentActions.value.length === 0) {
      showToast('当前没有训练动作')
      done()
      return
    }
    const tpl: TrainTemplate = {
      id: generateId(),
      title: templateName.value.trim(),
      bodyPart: bodyPart.value,
      actionList: currentActions.value.map((item) => ({
        ...item,
        id: generateId(),
      })),
    }
    templateStore.addTemplate(tpl)
    showSuccessToast('模板已保存')
    templateName.value = ''
    done()
  } else {
    templateName.value = ''
    done()
  }
}
</script>

<style lang="scss" scoped>
.training-view {
  min-height: 100vh;
  min-height: 100dvh;
  background: $color-bg-primary;
  display: flex;
  flex-direction: column;

  &__content {
    flex: 1;
    padding: $spacing-md;
    overflow-y: auto;
    padding-bottom: $spacing-sm;
  }

  &__bottom {
    position: sticky;
    bottom: 0;
    background: $color-bg-primary;
    padding: $spacing-sm $spacing-md;
    padding-bottom: calc(#{$spacing-md} + env(safe-area-inset-bottom, 0px));
    border-top: 1px solid $color-border;
  }

  &__btn-row {
    display: flex;
    gap: $spacing-sm;
    margin-bottom: $spacing-sm;

    &:last-child {
      margin-bottom: 0;
    }
  }

  &__btn {
    flex: 1;
    height: 40px;
  }
}
</style>
