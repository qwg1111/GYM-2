<template>
  <!-- 个人中心页 -->
  <div class="profile-view">
    <NavBar title="个人中心" :show-back="false" />

    <div class="profile-view__content">
      <!-- 体重记录卡片 -->
      <div class="profile-view__card">
        <div class="profile-view__card-title">
          <van-icon name="chart-trending-o" color="#34c759" />
          体重记录
        </div>

        <!-- 添加体重 -->
        <div class="profile-view__weight-input">
          <van-field
            v-model="weightInput"
            :label="`今日体重(${settingsStore.weightUnit})`"
            type="number"
            :placeholder="`输入体重(${settingsStore.weightUnit})`"
            clearable
          >
            <template #button>
              <van-button
                type="primary"
                size="small"
                round
                @click="onSaveWeight"
              >
                记录
              </van-button>
            </template>
          </van-field>
        </div>

        <!-- 最新体重 -->
        <div v-if="latestWeight" class="profile-view__latest">
          <span class="profile-view__latest-label">最近记录：</span>
          <span class="profile-view__latest-value">
            {{ settingsStore.displayWeight(latestWeight.weight) }}
          </span>
          <span class="profile-view__latest-date">（{{ formatDateLabel(latestWeight.date) }}）</span>
        </div>

        <!-- 体重历史 -->
        <div v-if="weightHistory.length > 0" class="profile-view__weight-list">
          <div
            v-for="record in weightHistory"
            :key="record.date"
            class="profile-view__weight-item"
          >
            <span class="profile-view__weight-date">{{ formatDateLabel(record.date) }}</span>
            <span class="profile-view__weight-value">
              {{ settingsStore.displayWeight(record.weight) }}
            </span>
            <van-icon
              name="delete-o"
              size="16"
              color="#ff3b30"
              @click="onDeleteWeight(record.date)"
            />
          </div>
        </div>

        <van-empty
          v-else-if="!latestWeight"
          description="暂无体重记录"
          image="search"
          style="padding: 16px 0"
        />
      </div>

      <!-- 设置 -->
      <div class="profile-view__card">
        <div class="profile-view__card-title">
          <van-icon name="setting-o" color="#86868b" />
          设置
        </div>

        <van-cell-group :border="false">
          <van-cell
            title="重量单位"
            :value="settingsStore.weightUnit.toUpperCase()"
            is-link
            @click="onToggleUnit"
          />
          <van-cell
            title="管理训练模板"
            is-link
            @click="goToTemplate"
          />
          <van-cell
            title="清除所有数据"
            is-link
            title-style="color: #ff3b30"
            @click="onClearData"
          />
        </van-cell-group>
      </div>

      <!-- 关于 -->
      <div class="profile-view__card">
        <div class="profile-view__card-title">
          <van-icon name="info-o" color="#4a7cf7" />
          关于
        </div>
        <van-cell-group :border="false">
          <van-cell title="应用名称" value="健身记录" />
          <van-cell title="版本" value="v1.0.0" />
          <van-cell title="技术栈" value="Vue3 + Vant4 + PWA" />
        </van-cell-group>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showSuccessToast, showConfirmDialog } from 'vant'
import { useSettingsStore } from '@/stores/settings'
import { useBodyDataStore } from '@/stores/bodyData'
import { getToday, formatDateSlash, parseDate } from '@/utils/date'
import NavBar from '@/components/layout/NavBar.vue'

const router = useRouter()
const settingsStore = useSettingsStore()
const bodyDataStore = useBodyDataStore()

/** 体重输入值 */
const weightInput = ref('')

/** 最新体重记录 */
const latestWeight = computed(() => bodyDataStore.getLatestWeight())

/** 体重历史记录（最多显示30条） */
const weightHistory = computed(() => bodyDataStore.getWeightHistory(30))

/** 格式化日期标签 */
function formatDateLabel(dateStr: string): string {
  return formatDateSlash(parseDate(dateStr))
}

/** 保存体重记录 */
function onSaveWeight() {
  const val = Number(weightInput.value)
  if (!val || val <= 0) {
    showToast('请输入有效体重')
    return
  }
  if (val > 500) {
    showToast('体重数值异常')
    return
  }
  // 转换为kg存储
  const weightInKg = settingsStore.toKg(val)
  bodyDataStore.setWeight(getToday(), weightInKg)
  showSuccessToast('已记录')
  weightInput.value = ''
}

/** 删除体重记录 */
async function onDeleteWeight(date: string) {
  try {
    await showConfirmDialog({ title: '确认删除此体重记录？' })
    bodyDataStore.removeWeight(date)
    showSuccessToast('已删除')
  } catch {
    // 取消操作
  }
}

/** 切换重量单位 */
function onToggleUnit() {
  settingsStore.toggleWeightUnit()
  showToast(`已切换为 ${settingsStore.weightUnit.toUpperCase()}`)
}

/** 跳转到模板管理 */
function goToTemplate() {
  router.push('/template')
}

/** 清除所有数据 */
async function onClearData() {
  try {
    await showConfirmDialog({
      title: '警告',
      message: '此操作将清除所有训练记录、模板和设置数据，且不可恢复！',
      confirmButtonColor: '#ff3b30',
    })
    settingsStore.clearAllData()
    showSuccessToast('已清除所有数据')
  } catch {
    // 取消操作
  }
}
</script>

<style lang="scss" scoped>
.profile-view {
  min-height: 100vh;
  min-height: 100dvh;
  background: $color-bg-primary;

  &__content {
    padding: $spacing-md;
    padding-bottom: calc(50px + #{$spacing-lg} + env(safe-area-inset-bottom, 0px));
  }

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

  // 体重输入
  &__weight-input {
    margin-bottom: $spacing-md;
  }

  // 最新体重
  &__latest {
    @include flex-row-center;
    gap: $spacing-xs;
    padding: $spacing-sm $spacing-md;
    background: $color-bg-tertiary;
    border-radius: $radius-sm;
    margin-bottom: $spacing-md;
  }

  &__latest-label {
    font-size: $font-size-sm;
    color: $color-text-secondary;
  }

  &__latest-value {
    font-size: $font-size-lg;
    font-weight: 600;
    color: $color-success;
  }

  &__latest-date {
    font-size: $font-size-sm;
    color: $color-text-secondary;
  }

  // 体重历史列表
  &__weight-list {
    max-height: 300px;
    overflow-y: auto;
  }

  &__weight-item {
    @include flex-row-center;
    justify-content: space-between;
    padding: $spacing-sm $spacing-md;
    border-bottom: 1px solid $color-border;

    &:last-child {
      border-bottom: none;
    }
  }

  &__weight-date {
    font-size: $font-size-base;
    color: $color-text-secondary;
    flex: 1;
  }

  &__weight-value {
    font-size: $font-size-base;
    color: $color-text-primary;
    font-weight: 500;
    margin-right: $spacing-md;
  }
}

:deep(.van-cell-group) {
  background: transparent;
}

:deep(.van-cell) {
  background: transparent;
  padding-left: 0;
  padding-right: 0;
}

:deep(.van-field__label) {
  color: $color-text-primary;
}
</style>
