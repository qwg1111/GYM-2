/**
 * LocalStorage 工具函数
 * 提供类型安全的本地存储操作
 */

/** 存储键名常量 */
export const STORAGE_KEYS = {
  RECORDS: 'fitness-records',
  TEMPLATES: 'fitness-templates',
  BODY_DATA: 'fitness-body-data',
  SETTINGS: 'fitness-settings',
} as const

/**
 * 从LocalStorage加载数据
 * @param key 存储键名
 * @param fallback 默认值
 * @returns 解析后的数据或默认值
 */
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : fallback
  } catch {
    return fallback
  }
}

/**
 * 保存数据到LocalStorage
 * @param key 存储键名
 * @param value 要存储的数据
 */
export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('LocalStorage保存失败:', e)
  }
}

/**
 * 清除应用所有LocalStorage数据
 */
export function clearAllStorage(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key)
  })
}
