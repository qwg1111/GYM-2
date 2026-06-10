import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { BodyPart, DailyRecord, TrainingItem } from '@/types'
import { createEmptyDailyRecord, BODY_PARTS } from '@/types'
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '@/utils/storage'
import { formatDateISO, getLastNDays } from '@/utils/date'

/**
 * 训练记录存储
 * 管理所有每日训练数据，以日期为键存储在LocalStorage中
 */
export const useTrainingStore = defineStore('training', () => {
  // ============ 状态 ============
  /** 所有训练记录，键为日期字符串 YYYY-MM-DD */
  const records = ref<Record<string, DailyRecord>>(loadFromStorage(STORAGE_KEYS.RECORDS, {}))

  // 持久化到LocalStorage
  watch(
    records,
    (val) => {
      saveToStorage(STORAGE_KEYS.RECORDS, val)
    },
    { deep: true }
  )

  // ============ Getters ============

  /**
   * 获取指定日期的训练记录
   */
  function getRecord(date: string): DailyRecord | undefined {
    return records.value[date]
  }

  /**
   * 获取指定日期指定部位的训练动作列表
   */
  function getRecordForBodyPart(date: string, bodyPart: BodyPart): TrainingItem[] {
    const record = records.value[date]
    return record ? record[bodyPart] : []
  }

  /**
   * 判断指定日期是否有训练记录（至少有一个动作）
   */
  function hasRecord(date: string): boolean {
    const record = records.value[date]
    if (!record) return false
    return BODY_PARTS.some((bp) => record[bp].length > 0)
  }

  /**
   * 判断指定日期是否已完成打卡
   */
  function isCompleted(date: string): boolean {
    const record = records.value[date]
    return record ? record.completionStatus : false
  }

  /**
   * 获取指定月份的所有训练记录
   */
  function getRecordsInMonth(year: number, month: number): DailyRecord[] {
    const monthStr = String(month).padStart(2, '0')
    const prefix = `${year}-${monthStr}`
    return Object.values(records.value).filter((r) => r.date.startsWith(prefix))
  }

  /**
   * 获取指定月份的训练天数（至少有一个动作的天数）
   */
  function getTrainingDaysInMonth(year: number, month: number): number {
    return getRecordsInMonth(year, month).filter((r) =>
      BODY_PARTS.some((bp) => r[bp].length > 0)
    ).length
  }

  /**
   * 获取指定月份打卡完成的天数
   */
  function getCompletedDaysInMonth(year: number, month: number): number {
    return getRecordsInMonth(year, month).filter((r) => r.completionStatus).length
  }

  /**
   * 获取指定月份某部位的训练次数
   */
  function getBodyPartCountInMonth(year: number, month: number, bodyPart: BodyPart): number {
    return getRecordsInMonth(year, month).filter((r) => r[bodyPart].length > 0).length
  }

  /**
   * 获取最近7天的训练状态
   */
  function getLast7DaysStatus(): Array<{
    date: string
    status: 'none' | 'trained' | 'completed'
  }> {
    const dates = getLastNDays(7)
    return dates.map((date) => {
      const record = records.value[date]
      if (!record) return { date, status: 'none' as const }
      const hasAny = BODY_PARTS.some((bp) => record[bp].length > 0)
      if (!hasAny) return { date, status: 'none' as const }
      if (record.completionStatus) return { date, status: 'completed' as const }
      return { date, status: 'trained' as const }
    })
  }

  /**
   * 获取所有有训练记录的日期列表
   */
  function getRecordDates(): string[] {
    return Object.keys(records.value).filter((date) =>
      BODY_PARTS.some((bp) => records.value[date][bp].length > 0)
    )
  }

  /**
   * 获取所有已完成打卡的日期列表
   */
  function getCompletedDates(): string[] {
    return Object.values(records.value)
      .filter((r) => r.completionStatus)
      .map((r) => r.date)
  }

  // ============ Actions ============

  /**
   * 确保指定日期有记录，没有则创建空白记录
   */
  function ensureRecord(date: string): DailyRecord {
    if (!records.value[date]) {
      records.value[date] = createEmptyDailyRecord(date)
    }
    return records.value[date]
  }

  /**
   * 添加训练动作到指定日期的指定部位
   */
  function addAction(date: string, bodyPart: BodyPart, item: TrainingItem): void {
    const record = ensureRecord(date)
    record[bodyPart].push({ ...item })
  }

  /**
   * 更新指定日期指定部位的某个训练动作
   */
  function updateAction(date: string, bodyPart: BodyPart, item: TrainingItem): void {
    const record = records.value[date]
    if (!record) return
    const idx = record[bodyPart].findIndex((i) => i.id === item.id)
    if (idx !== -1) {
      record[bodyPart][idx] = { ...item }
    }
  }

  /**
   * 删除指定日期指定部位的某个训练动作
   */
  function removeAction(date: string, bodyPart: BodyPart, itemId: string): void {
    const record = records.value[date]
    if (!record) return
    record[bodyPart] = record[bodyPart].filter((i) => i.id !== itemId)
  }

  /**
   * 切换指定日期的打卡状态
   */
  function toggleCompletion(date: string): void {
    const record = ensureRecord(date)
    record.completionStatus = !record.completionStatus
  }

  /**
   * 将指定日期的动作列表整体设置（用于模板导入等场景）
   */
  function setActionsForBodyPart(
    date: string,
    bodyPart: BodyPart,
    actions: TrainingItem[]
  ): void {
    const record = ensureRecord(date)
    record[bodyPart] = [...actions]
  }

  /**
   * 复制历史记录到当前日期
   * @param sourceDate 源日期
   * @param targetDate 目标日期
   * @param bodyPart 指定部位，不传则复制所有部位
   */
  function copyRecordToDate(
    sourceDate: string,
    targetDate: string,
    bodyPart?: BodyPart
  ): void {
    const source = records.value[sourceDate]
    if (!source) return

    const target = ensureRecord(targetDate)

    if (bodyPart) {
      // 复制指定部位，重新生成ID
      target[bodyPart] = source[bodyPart].map((item) => ({
        ...item,
        id: crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      }))
    } else {
      // 复制所有部位
      BODY_PARTS.forEach((bp) => {
        target[bp] = source[bp].map((item) => ({
          ...item,
          id: crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
        }))
      })
    }
  }

  /**
   * 重置所有训练记录
   */
  function resetRecords(): void {
    records.value = {}
  }

  return {
    // 状态
    records,
    // Getters
    getRecord,
    getRecordForBodyPart,
    hasRecord,
    isCompleted,
    getRecordsInMonth,
    getTrainingDaysInMonth,
    getCompletedDaysInMonth,
    getBodyPartCountInMonth,
    getLast7DaysStatus,
    getRecordDates,
    getCompletedDates,
    // Actions
    ensureRecord,
    addAction,
    updateAction,
    removeAction,
    toggleCompletion,
    setActionsForBodyPart,
    copyRecordToDate,
    resetRecords,
  }
})
