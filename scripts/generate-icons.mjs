/**
 * 简易PWA图标生成脚本（无需外部依赖）
 * 生成纯色PNG图标作为占位符
 *
 * 使用方法：node scripts/generate-icons.mjs
 */

import fs from 'fs'
import path from 'path'
import zlib from 'zlib'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outputDir = path.join(__dirname, '..', 'public', 'icons')

// 确保输出目录存在
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true })
}

/**
 * CRC32 计算
 */
function crc32(buf) {
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i]
    for (let j = 0; j < 8; j++) {
      if (crc & 1) {
        crc = (crc >>> 1) ^ 0xedb88320
      } else {
        crc >>>= 1
      }
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

/**
 * 创建PNG chunk
 */
function createChunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)

  const typeBuffer = Buffer.from(type, 'ascii')
  const crcData = Buffer.concat([typeBuffer, data])

  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(crcData), 0)

  return Buffer.concat([length, typeBuffer, data, crc])
}

/**
 * 生成最小有效PNG文件
 */
function createSimplePNG(width, height) {
  // PNG文件头
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  // IHDR chunk
  const ihdrData = Buffer.alloc(13)
  ihdrData.writeUInt32BE(width, 0)
  ihdrData.writeUInt32BE(height, 4)
  ihdrData.writeUInt8(8, 8)    // bit depth
  ihdrData.writeUInt8(2, 9)    // color type (RGB)
  ihdrData.writeUInt8(0, 10)   // compression
  ihdrData.writeUInt8(0, 11)   // filter
  ihdrData.writeUInt8(0, 12)   // interlace
  const ihdrChunk = createChunk('IHDR', ihdrData)

  // IDAT chunk - 创建蓝色渐变图像
  const rawData = Buffer.alloc(height * (1 + width * 3))
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (1 + width * 3)
    rawData[rowOffset] = 0 // filter type: None
    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 3
      const t = (x + y) / (width + height)
      rawData[pixelOffset] = Math.round(26 + (83 - 26) * t)
      rawData[pixelOffset + 1] = Math.round(26 + (114 - 26) * t)
      rawData[pixelOffset + 2] = Math.round(46 + (240 - 46) * t)
    }
  }

  const compressed = zlib.deflateSync(rawData)
  const idatChunk = createChunk('IDAT', compressed)

  // IEND chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0))

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk])
}

// 生成所有图标
const icons = [
  { name: 'pwa-192x192.png', size: 192 },
  { name: 'pwa-512x512.png', size: 512 },
  { name: 'pwa-maskable-192x192.png', size: 192 },
  { name: 'pwa-maskable-512x512.png', size: 512 },
]

for (const { name, size } of icons) {
  const png = createSimplePNG(size, size)
  fs.writeFileSync(path.join(outputDir, name), png)
  console.log(`✅ 已生成: ${name} (${size}x${size})`)
}

// 同时生成favicon
const favicon = createSimplePNG(32, 32)
fs.writeFileSync(path.join(__dirname, '..', 'public', 'favicon.ico'), favicon)
console.log('✅ 已生成: favicon.ico (32x32)')

console.log('\n🎉 所有PWA图标已生成完成！')
