import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { BodyPart, TrainTemplate } from '@/types'
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '@/utils/storage'

/**
 * 训练模板存储
 * 管理用户创建的训练动作模板
 */
export const useTemplateStore = defineStore('template', () => {
  // ============ 状态 ============
  const templates = ref<TrainTemplate[]>(loadFromStorage(STORAGE_KEYS.TEMPLATES, []))

  // 持久化到LocalStorage
  watch(
    templates,
    (val) => {
      saveToStorage(STORAGE_KEYS.TEMPLATES, val)
    },
    { deep: true }
  )

  // ============ Getters ============

  /**
   * 按部位获取模板列表
   */
  function getTemplatesByBodyPart(bodyPart: BodyPart): TrainTemplate[] {
    return templates.value.filter((t) => t.bodyPart === bodyPart)
  }

  /**
   * 根据ID获取模板
   */
  function getTemplateById(id: string): TrainTemplate | undefined {
    return templates.value.find((t) => t.id === id)
  }

  // ============ Actions ============

  /**
   * 添加新模板
   */
  function addTemplate(template: TrainTemplate): void {
    templates.value.push({ ...template })
  }

  /**
   * 更新模板
   */
  function updateTemplate(template: TrainTemplate): void {
    const idx = templates.value.findIndex((t) => t.id === template.id)
    if (idx !== -1) {
      templates.value[idx] = { ...template }
    }
  }

  /**
   * 删除模板
   */
  function removeTemplate(id: string): void {
    templates.value = templates.value.filter((t) => t.id !== id)
  }

  /**
   * 重置所有模板
   */
  function resetTemplates(): void {
    templates.value = []
  }

  return {
    templates,
    getTemplatesByBodyPart,
    getTemplateById,
    addTemplate,
    updateTemplate,
    removeTemplate,
    resetTemplates,
  }
})
