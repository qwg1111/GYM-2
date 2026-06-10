<template>
  <!-- 模板管理页 -->
  <div class="template-view">
    <NavBar title="动作模板" :show-back="true">
      <template #right>
        <van-icon name="plus" size="22" color="#4a7cf7" @click="onAddTemplate" />
      </template>
    </NavBar>

    <!-- 按部位分组展示模板 -->
    <div class="template-view__content">
      <template v-for="bp in bodyParts" :key="bp">
        <div v-if="getTemplates(bp).length > 0" class="template-view__group">
          <div class="template-view__group-title">
            <van-icon :name="BODY_PART_CONFIG[bp].icon" :color="BODY_PART_CONFIG[bp].color" />
            {{ BODY_PART_CONFIG[bp].label }}
          </div>
          <van-swipe-cell v-for="tpl in getTemplates(bp)" :key="tpl.id">
            <van-cell
              :title="tpl.title"
              :label="`${tpl.actionList.length}个动作`"
              is-link
              @click="onEditTemplate(tpl)"
            />
            <template #right>
              <van-button
                square
                type="danger"
                text="删除"
                @click="onDeleteTemplate(tpl.id)"
              />
            </template>
          </van-swipe-cell>
        </div>
      </template>

      <!-- 空状态 -->
      <van-empty
        v-if="allTemplates.length === 0"
        description="暂无模板，点击右上角添加"
        image="search"
      />
    </div>

    <!-- 模板编辑弹窗 -->
    <van-popup
      v-model:show="showForm"
      position="bottom"
      round
      :style="{ maxHeight: '90vh' }"
    >
      <div class="template-form">
        <div class="template-form__header">
          <span class="template-form__title">{{ isEdit ? '编辑模板' : '新建模板' }}</span>
          <van-icon name="cross" size="20" @click="showForm = false" />
        </div>

        <van-form @submit="onSubmitTemplate">
          <van-field
            v-model="form.title"
            label="模板名称"
            placeholder="例如：胸部训练日"
            :rules="[{ required: true, message: '请输入模板名称' }]"
            clearable
          />

          <!-- 部位选择 -->
          <van-field
            v-model="bodyPartLabel"
            label="训练部位"
            is-link
            readonly
            placeholder="选择部位"
            @click="showBodyPartPicker = true"
          />

          <!-- 模板动作列表 -->
          <div class="template-form__actions">
            <div class="template-form__actions-title">
              训练动作 ({{ form.actions.length }})
              <van-button
                type="primary"
                size="mini"
                icon="plus"
                round
                @click="showActionForm = true"
              >
                添加
              </van-button>
            </div>

            <div
              v-for="(action, idx) in form.actions"
              :key="idx"
              class="template-form__action-item"
            >
              <div class="template-form__action-info">
                <span class="template-form__action-name">{{ action.name }}</span>
                <span class="template-form__action-detail">
                  {{ action.sets }}组×{{ action.reps }}次
                  <span v-if="action.weight > 0"> · {{ action.weight }}kg</span>
                </span>
              </div>
              <van-icon
                name="delete-o"
                color="#ff3b30"
                size="18"
                @click="form.actions.splice(idx, 1)"
              />
            </div>

            <van-empty
              v-if="form.actions.length === 0"
              description="请添加训练动作"
              image="search"
              style="padding: 20px 0"
            />
          </div>

          <div class="template-form__submit">
            <van-button type="primary" block round native-type="submit">
              {{ isEdit ? '保存修改' : '创建模板' }}
            </van-button>
          </div>
        </van-form>
      </div>
    </van-popup>

    <!-- 部位选择器 -->
    <van-popup v-model:show="showBodyPartPicker" position="bottom" round>
      <van-picker
        :columns="bodyPartColumns"
        @confirm="onBodyPartConfirm"
        @cancel="showBodyPartPicker = false"
      />
    </van-popup>

    <!-- 动作添加弹窗 -->
    <van-popup
      v-model:show="showActionForm"
      position="bottom"
      round
      :style="{ maxHeight: '85vh' }"
    >
      <div class="template-form">
        <div class="template-form__header">
          <span class="template-form__title">添加动作</span>
          <van-icon name="cross" size="20" @click="showActionForm = false" />
        </div>
        <van-form @submit="onAddAction">
          <van-field
            v-model="actionForm.name"
            label="动作名称"
            placeholder="例如：卧推"
            :rules="[{ required: true, message: '请输入动作名称' }]"
            clearable
          />
          <van-field label="组数" is-link>
            <template #input>
              <van-stepper v-model="actionForm.sets" :min="1" :max="20" theme="round" />
            </template>
          </van-field>
          <van-field label="次数" is-link>
            <template #input>
              <van-stepper v-model="actionForm.reps" :min="1" :max="100" theme="round" />
            </template>
          </van-field>
          <van-field
            v-model="actionForm.weight"
            label="重量(kg)"
            type="number"
            placeholder="0表示自重"
            clearable
          />
          <van-field
            v-model="actionForm.notes"
            label="备注"
            type="textarea"
            placeholder="可选备注"
            rows="2"
          />
          <div class="template-form__submit">
            <van-button type="primary" block round native-type="submit">
              添加动作
            </van-button>
          </div>
        </van-form>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { showToast, showSuccessToast, showConfirmDialog } from 'vant'
import type { BodyPart, TrainTemplate, TrainingItem } from '@/types'
import { BODY_PARTS, BODY_PART_CONFIG } from '@/types'
import { generateId } from '@/utils/id'
import { useTemplateStore } from '@/stores/template'
import NavBar from '@/components/layout/NavBar.vue'

const templateStore = useTemplateStore()

/** 所有训练部位 */
const bodyParts = BODY_PARTS

/** 所有模板列表 */
const allTemplates = computed(() => templateStore.templates)

/** 弹窗状态 */
const showForm = ref(false)
const showBodyPartPicker = ref(false)
const showActionForm = ref(false)

/** 是否为编辑模式 */
const isEdit = ref(false)
const editingId = ref('')

/** 模板表单 */
const form = reactive({
  title: '',
  bodyPart: 'chest-triceps' as BodyPart,
  actions: [] as TrainingItem[],
})

/** 动作表单 */
const actionForm = reactive({
  name: '',
  sets: 3,
  reps: 10,
  weight: '',
  notes: '',
})

/** 部位选择器列数据 */
const bodyPartColumns = BODY_PARTS.map((bp) => ({
  text: BODY_PART_CONFIG[bp].label,
  value: bp,
}))

/** 当前选择部位的标签文本 */
const bodyPartLabel = computed(
  () => BODY_PART_CONFIG[form.bodyPart]?.label || ''
)

/** 获取指定部位的模板列表 */
function getTemplates(bp: BodyPart) {
  return templateStore.getTemplatesByBodyPart(bp)
}

/** 新建模板 */
function onAddTemplate() {
  isEdit.value = false
  editingId.value = ''
  form.title = ''
  form.bodyPart = 'chest-triceps'
  form.actions = []
  showForm.value = true
}

/** 编辑模板 */
function onEditTemplate(tpl: TrainTemplate) {
  isEdit.value = true
  editingId.value = tpl.id
  form.title = tpl.title
  form.bodyPart = tpl.bodyPart
  form.actions = tpl.actionList.map((a) => ({ ...a }))
  showForm.value = true
}

/** 删除模板 */
async function onDeleteTemplate(id: string) {
  try {
    await showConfirmDialog({ title: '确认删除此模板？' })
    templateStore.removeTemplate(id)
    showSuccessToast('已删除')
  } catch {
    // 取消操作
  }
}

/** 部位选择确认 */
function onBodyPartConfirm({ selectedOptions }: { selectedOptions: Array<{ value: BodyPart }> }) {
  form.bodyPart = selectedOptions[0].value
  showBodyPartPicker.value = false
}

/** 添加动作到模板 */
function onAddAction() {
  if (!actionForm.name.trim()) {
    showToast('请输入动作名称')
    return
  }
  form.actions.push({
    id: generateId(),
    name: actionForm.name.trim(),
    sets: actionForm.sets,
    reps: actionForm.reps,
    weight: actionForm.weight ? Number(actionForm.weight) : 0,
    notes: actionForm.notes.trim(),
  })
  // 重置动作表单
  actionForm.name = ''
  actionForm.sets = 3
  actionForm.reps = 10
  actionForm.weight = ''
  actionForm.notes = ''
  showActionForm.value = false
  showSuccessToast('已添加')
}

/** 提交模板表单 */
function onSubmitTemplate() {
  if (!form.title.trim()) {
    showToast('请输入模板名称')
    return
  }
  if (form.actions.length === 0) {
    showToast('请至少添加一个动作')
    return
  }

  const tpl: TrainTemplate = {
    id: isEdit.value ? editingId.value : generateId(),
    title: form.title.trim(),
    bodyPart: form.bodyPart,
    actionList: form.actions.map((a) => ({ ...a, id: generateId() })),
  }

  if (isEdit.value) {
    templateStore.updateTemplate(tpl)
    showSuccessToast('已更新')
  } else {
    templateStore.addTemplate(tpl)
    showSuccessToast('已创建')
  }
  showForm.value = false
}
</script>

<style lang="scss" scoped>
.template-view {
  min-height: 100vh;
  min-height: 100dvh;
  background: $color-bg-primary;

  &__content {
    padding: $spacing-md;
  }

  &__group {
    margin-bottom: $spacing-lg;

    &-title {
      @include flex-row-center;
      gap: $spacing-sm;
      font-size: $font-size-lg;
      font-weight: 600;
      color: $color-text-primary;
      margin-bottom: $spacing-sm;
      padding-left: $spacing-xs;
    }
  }
}

.template-form {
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

  &__actions {
    padding: $spacing-md 0;

    &-title {
      @include flex-row-center;
      justify-content: space-between;
      font-size: $font-size-base;
      color: $color-text-primary;
      font-weight: 600;
      margin-bottom: $spacing-sm;
    }
  }

  &__action-item {
    @include flex-row-center;
    justify-content: space-between;
    padding: $spacing-sm $spacing-md;
    background: $color-bg-tertiary;
    border-radius: $radius-sm;
    margin-bottom: $spacing-xs;
  }

  &__action-info {
    flex: 1;
  }

  &__action-name {
    font-size: $font-size-base;
    color: $color-text-primary;
    font-weight: 500;
  }

  &__action-detail {
    font-size: $font-size-sm;
    color: $color-text-secondary;
    margin-left: $spacing-sm;
  }

  &__submit {
    margin-top: $spacing-lg;
    padding: 0 $spacing-xs;
  }
}

:deep(.van-cell) {
  background: $color-bg-secondary;
}

:deep(.van-swipe-cell) {
  margin-bottom: $spacing-xs;
  border-radius: $radius-sm;
  overflow: hidden;
}
</style>
