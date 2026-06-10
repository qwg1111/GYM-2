import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { WeightUnit } from '@/types'
import { loadFromStorage, saveToStorage, STORAGE_KEYS, clearAllStorage } from '@/utils/storage'
import { useTrainingStore } from './training'
import { useTemplateStore } from './template'
import { useBodyDataStore } from './bodyData'

interface SettingsData {
  weightUnit: WeightUnit
}

/**
 * 系统设置存储
 * 管理重量单位等全局设置
 */
export const useSettingsStore = defineStore('settings', () => {
  // ============ 状态 ============
  const saved = loadFromStorage<SettingsData>(STORAGE_KEYS.SETTINGS, {
    weightUnit: 'kg',
  })
  const weightUnit = ref<WeightUnit>(saved.weightUnit)

  // 持久化到LocalStorage
  watch(weightUnit, (val) => {
    saveToStorage(STORAGE_KEYS.SETTINGS, { weightUnit: val })
  })

  // ============ 工具函数 ============

  /**
   * 将kg转换为lb
   */
  function kgToLb(kg: number): number {
    return Math.round(kg * 2.20462 * 10) / 10
  }

  /**
   * 将lb转换为kg
   */
  function lbToKg(lb: number): number {
    return Math.round((lb / 2.20462) * 10) / 10
  }

  /**
   * 根据当前单位显示重量
   * @param weightKg 以kg为单位的重量值
   */
  function displayWeight(weightKg: number): string {
    if (weightUnit.value === 'lb') {
      return `${kgToLb(weightKg)} lb`
    }
    return `${weightKg} kg`
  }

  /**
   * 将输入的重量值转换为kg存储
   * @param inputWeight 用户输入的重量值
   */
  function toKg(inputWeight: number): number {
    if (weightUnit.value === 'lb') {
      return lbToKg(inputWeight)
    }
    return inputWeight
  }

  /**
   * 将kg存储值转换为当前单位显示
   * @param weightKg 以kg为单位的重量值
   */
  function fromKg(weightKg: number): number {
    if (weightUnit.value === 'lb') {
      return kgToLb(weightKg)
    }
    return weightKg
  }

  // ============ Actions ============

  /**
   * 切换重量单位
   */
  function toggleWeightUnit(): void {
    weightUnit.value = weightUnit.value === 'kg' ? 'lb' : 'kg'
  }

  /**
   * 清除所有应用数据
   */
  function clearAllData(): void {
    // 清除LocalStorage
    clearAllStorage()
    // 重置所有Store
    const trainingStore = useTrainingStore()
    const templateStore = useTemplateStore()
    const bodyDataStore = useBodyDataStore()
    trainingStore.resetRecords()
    templateStore.resetTemplates()
    bodyDataStore.resetBodyData()
    // 重置设置
    weightUnit.value = 'kg'
  }

  return {
    weightUnit,
    kgToLb,
    lbToKg,
    displayWeight,
    toKg,
    fromKg,
    toggleWeightUnit,
    clearAllData,
  }
})
