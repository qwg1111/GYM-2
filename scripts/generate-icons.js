/**
 * PWA图标生成脚本
 * 使用Node.js canvas生成应用图标
 *
 * 使用方法：
 * 1. npm install canvas
 * 2. node scripts/generate-icons.js
 *
 * 如果没有canvas模块，请手动在 public/icons/ 目录下放置以下图标文件：
 * - pwa-192x192.png
 * - pwa-512x512.png
 * - pwa-maskable-192x192.png
 * - pwa-maskable-512x512.png
 */

const fs = require('fs')
const path = require('path')

// 尝试使用canvas模块
try {
  const { createCanvas } = require('canvas')

  const icons = [
    { name: 'pwa-192x192.png', size: 192 },
    { name: 'pwa-512x512.png', size: 512 },
    { name: 'pwa-maskable-192x192.png', size: 192 },
    { name: 'pwa-maskable-512x512.png', size: 512 },
  ]

  const outputDir = path.join(__dirname, '..', 'public', 'icons')

  // 确保输出目录存在
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true })
  }

  icons.forEach(({ name, size }) => {
    const canvas = createCanvas(size, size)
    const ctx = canvas.getContext('2d')

    // 背景色
    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, size, size)

    // 圆角矩形（模拟图标形状）
    const padding = size * 0.1
    const radius = size * 0.15
    ctx.beginPath()
    ctx.roundRect(padding, padding, size - padding * 2, size - padding * 2, radius)
    ctx.fillStyle = '#16213e'
    ctx.fill()

    // 蓝色圆形背景
    const centerX = size / 2
    const centerY = size / 2
    const circleRadius = size * 0.25
    ctx.beginPath()
    ctx.arc(centerX, centerY, circleRadius, 0, Math.PI * 2)
    ctx.fillStyle = '#5372f0'
    ctx.fill()

    // 哑铃图标（简化版）
    ctx.fillStyle = '#ffffff'
    ctx.font = `bold ${size * 0.15}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('💪', centerX, centerY)

    // 保存文件
    const buffer = canvas.toBuffer('image/png')
    fs.writeFileSync(path.join(outputDir, name), buffer)
    console.log(`✅ 已生成: ${name}`)
  })

  console.log('\n所有图标已生成完成！')
} catch (e) {
  console.log('⚠️  未安装canvas模块，请手动创建PWA图标：')
  console.log('   在 public/icons/ 目录下放置以下文件：')
  console.log('   - pwa-192x192.png (192x192)')
  console.log('   - pwa-512x512.png (512x512)')
  console.log('   - pwa-maskable-192x192.png (192x192)')
  console.log('   - pwa-maskable-512x512.png (512x512)')
  console.log('\n推荐使用 https://favicon.io/ 或 https://www.pwabuilder.com/ 生成图标')
}
