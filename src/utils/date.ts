/**
 * 日期工具函数
 */

/** 星期名称 */
const WEEKDAY_NAMES = ['日', '一', '二', '三', '四', '五', '六']

/**
 * 格式化日期为中文格式
 * @example "2026年6月10日 星期三"
 */
export function formatDateChinese(date: Date): string {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekday = WEEKDAY_NAMES[date.getDay()]
  return `${year}年${month}月${day}日 星期${weekday}`
}

/**
 * 格式化日期为ISO格式
 * @example "2026-06-10"
 */
export function formatDateISO(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * 解析ISO日期字符串为Date对象
 */
export function parseDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/**
 * 获取今天的ISO日期字符串
 */
export function getToday(): string {
  return formatDateISO(new Date())
}

/**
 * 获取指定月份的天数
 */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

/**
 * 获取最近N天的日期字符串数组
 */
export function getLastNDays(n: number): string[] {
  const dates: string[] = []
  const today = new Date()
  for (let i = 0; i < n; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    dates.push(formatDateISO(d))
  }
  return dates
}

/**
 * 判断两个日期字符串是否同一天
 */
export function isSameDay(a: string, b: string): boolean {
  return a === b
}

/**
 * 格式化日期为简短格式
 * @example "6月10日"
 */
export function formatDateShort(date: Date): string {
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${month}月${day}日`
}

/**
 * 格式化日期为月日格式（用于显示）
 * @example "06/10"
 */
export function formatDateSlash(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${month}/${day}`
}

/**
 * 获取指定日期所在月份的起止日期
 */
export function getMonthRange(year: number, month: number): { start: string; end: string } {
  const start = `${year}-${String(month).padStart(2, '0')}-01`
  const end = `${year}-${String(month).padStart(2, '0')}-${String(getDaysInMonth(year, month)).padStart(2, '0')}`
  return { start, end }
}

/**
 * 判断是否为今天
 */
export function isToday(dateStr: string): boolean {
  return dateStr === getToday()
}
