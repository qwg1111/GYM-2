/**
 * 训练部位类型
 */
export type BodyPart = 'chest-triceps' | 'shoulders-abs' | 'back-biceps' | 'legs'

/**
 * 单条训练动作
 */
export interface TrainingItem {
  /** 唯一标识 */
  id: string
  /** 动作名称 */
  name: string
  /** 组数 */
  sets: number
  /** 次数 */
  reps: number
  /** 重量（内部统一存储为kg） */
  weight: number
  /** 备注 */
  notes: string
}

/**
 * 单日完整训练记录
 */
export interface DailyRecord {
  /** 日期 YYYY-MM-DD */
  date: string
  /** 完成打卡状态 */
  completionStatus: boolean
  /** 胸部+三头 */
  'chest-triceps': TrainingItem[]
  /** 肩部+腹部 */
  'shoulders-abs': TrainingItem[]
  /** 背部+二头 */
  'back-biceps': TrainingItem[]
  /** 腿部 */
  'legs': TrainingItem[]
}

/**
 * 训练模板
 */
export interface TrainTemplate {
  /** 唯一标识 */
  id: string
  /** 模板标题 */
  title: string
  /** 所属部位 */
  bodyPart: BodyPart
  /** 动作列表 */
  actionList: TrainingItem[]
}

/**
 * 每日体重记录
 */
export interface BodyData {
  /** 日期 YYYY-MM-DD */
  date: string
  /** 体重（内部统一存储为kg） */
  weight: number
}

/**
 * 重量单位
 */
export type WeightUnit = 'kg' | 'lb'

/**
 * 训练部位配置信息
 */
export interface BodyPartConfig {
  label: string
  icon: string
  color: string
}

/**
 * 四大训练部位配置
 */
export const BODY_PART_CONFIG: Record<BodyPart, BodyPartConfig> = {
  'chest-triceps': {
    label: '胸部+三头',
    icon: 'fire-o',
    color: '#f44336',
  },
  'shoulders-abs': {
    label: '肩部+腹部',
    icon: 'star-o',
    color: '#ff9800',
  },
  'back-biceps': {
    label: '背部+二头',
    icon: 'like-o',
    color: '#4caf50',
  },
  legs: {
    label: '腿部',
    icon: 'point-gift-o',
    color: '#2196f3',
  },
}

/**
 * 所有训练部位列表
 */
export const BODY_PARTS: BodyPart[] = [
  'chest-triceps',
  'shoulders-abs',
  'back-biceps',
  'legs',
]

/**
 * 创建空白的每日记录
 */
export function createEmptyDailyRecord(date: string): DailyRecord {
  return {
    date,
    completionStatus: false,
    'chest-triceps': [],
    'shoulders-abs': [],
    'back-biceps': [],
    legs: [],
  }
}

/**
 * 创建空白的训练动作
 */
export function createEmptyTrainingItem(): TrainingItem {
  return {
    id: '',
    name: '',
    sets: 3,
    reps: 10,
    weight: 0,
    notes: '',
  }
}
