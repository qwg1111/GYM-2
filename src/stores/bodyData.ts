import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { BodyData } from '@/types'
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '@/utils/storage'

/**
 * 身体数据存储
 * 管理每日体重记录
 */
export const useBodyDataStore = defineStore('bodyData', () => {
  // ============ 状态 ============
  const weightRecords = ref<BodyData[]>(loadFromStorage(STORAGE_KEYS.BODY_DATA, []))

  // 持久化到LocalStorage
  watch(
    weightRecords,
    (val) => {
      saveToStorage(STORAGE_KEYS.BODY_DATA, val)
    },
    { deep: true }
  )

  // ============ Getters ============

  /**
   * 获取指定日期的体重
   */
  function getWeightByDate(date: string): number | undefined {
    const record = weightRecords.value.find((r) => r.date === date)
    return record?.weight
  }

  /**
   * 获取体重历史记录（按日期倒序）
   * @param limit 返回条数限制
   */
  function getWeightHistory(limit?: number): BodyData[] {
    const sorted = [...weightRecords.value].sort((a, b) => b.date.localeCompare(a.date))
    return limit ? sorted.slice(0, limit) : sorted
  }

  /**
   * 获取最近一条体重记录
   */
  function getLatestWeight(): BodyData | undefined {
    if (weightRecords.value.length === 0) return undefined
    return [...weightRecords.value].sort((a, b) => b.date.localeCompare(a.date))[0]
  }

  // ============ Actions ============

  /**
   * 设置体重（按日期更新或新增）
   */
  function setWeight(date: string, weight: number): void {
    const idx = weightRecords.value.findIndex((r) => r.date === date)
    if (idx !== -1) {
      weightRecords.value[idx].weight = weight
    } else {
      weightRecords.value.push({ date, weight })
    }
  }

  /**
   * 删除指定日期的体重记录
   */
  function removeWeight(date: string): void {
    weightRecords.value = weightRecords.value.filter((r) => r.date !== date)
  }

  /**
   * 重置所有体重记录
   */
  function resetBodyData(): void {
    weightRecords.value = []
  }

  return {
    weightRecords,
    getWeightByDate,
    getWeightHistory,
    getLatestWeight,
    setWeight,
    removeWeight,
    resetBodyData,
  }
})
