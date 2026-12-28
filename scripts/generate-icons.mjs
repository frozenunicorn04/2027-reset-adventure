import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'icons')
mkdirSync(outDir, { recursive: true })

const CREAM = [253, 246, 238]
const BG = [250, 243, 234]
const PINK_BG = [243, 217, 221]
const PINK = [232, 180, 188]
const PINK_DARK = [223, 159, 169]
const BROWN = [107, 79, 63]
const OUTLINE = [217, 196, 176]
const GOLD = [201, 164, 92]

function crc32(buf) {
  let table = crc32.table
  if (!table) {
    table = crc32.table = Array.from({ length: 256 }, (_, n) => {
      let c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      return c >>> 0
    })
  }
  let c = 0xffffffff
  for (const byte of buf) c = table[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

function encodePng(size, pixels) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1)
    raw[rowStart] = 0
    pixels.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function renderIcon(size, maskable) {
  const scale = 4
  const s = size * scale
  const buf = Buffer.alloc(s * s * 4)
  const set = (x, y, color) => {
    if (x < 0 || y < 0 || x >= s || y >= s) return
    const i = (y * s + x) * 4
    buf[i] = color[0]
    buf[i + 1] = color[1]
    buf[i + 2] = color[2]
    buf[i + 3] = 255
  }
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) set(x, y, BG)

  const circle = (cx, cy, r, color) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(x, y, color)
      }
    }
  }
  const ellipse = (cx, cy, rx, ry, angle, color) => {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const max = Math.max(rx, ry)
    for (let y = Math.floor(cy - max); y <= Math.ceil(cy + max); y++) {
      for (let x = Math.floor(cx - max); x <= Math.ceil(cx + max); x++) {
        const dx = x - cx
        const dy = y - cy
        const ux = dx * cos + dy * sin
        const uy = -dx * sin + dy * cos
        if ((ux * ux) / (rx * rx) + (uy * uy) / (ry * ry) <= 1) set(x, y, color)
      }
    }
  }
  const triangle = (ax, ay, bx, by, cx2, cy2, color) => {
    const minX = Math.floor(Math.min(ax, bx, cx2))
    const maxX = Math.ceil(Math.max(ax, bx, cx2))
    const minY = Math.floor(Math.min(ay, by, cy2))
    const maxY = Math.ceil(Math.max(ay, by, cy2))
    const area = (bx - ax) * (cy2 - ay) - (by - ay) * (cx2 - ax)
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((bx - x) * (cy2 - y) - (by - y) * (cx2 - x)) / area
        const w2 = ((cx2 - x) * (ay - y) - (cy2 - y) * (ax - x)) / area
        const w3 = 1 - w1 - w2
        if (w1 >= 0 && w2 >= 0 && w3 >= 0) set(x, y, color)
      }
    }
  }
  const sparkle = (cx, cy, r, color) => {
    triangle(cx, cy - r, cx + r * 0.22, cy, cx, cy + r, color)
    triangle(cx, cy - r, cx - r * 0.22, cy, cx, cy + r, color)
    triangle(cx - r, cy, cx, cy - r * 0.22, cx + r, cy, color)
    triangle(cx - r, cy, cx, cy + r * 0.22, cx + r, cy, color)
  }

  const u = (v) => v * s
  const pad = maskable ? 0.82 : 1
  const center = u(0.5)
  circle(center, center, u(0.46) * pad, PINK_BG)

  ellipse(u(0.385), u(0.31), u(0.072), u(0.19), -0.18, CREAM)
  ellipse(u(0.615), u(0.31), u(0.072), u(0.19), 0.18, CREAM)
  ellipse(u(0.385), u(0.31), u(0.032), u(0.13), -0.18, PINK_BG)
  ellipse(u(0.615), u(0.31), u(0.032), u(0.13), 0.18, PINK_BG)

  circle(u(0.5), u(0.615), u(0.245), OUTLINE)
  circle(u(0.5), u(0.615), u(0.228), CREAM)

  triangle(u(0.5), u(0.4), u(0.415), u(0.355), u(0.415), u(0.445), PINK)
  triangle(u(0.5), u(0.4), u(0.585), u(0.355), u(0.585), u(0.445), PINK)
  circle(u(0.5), u(0.4), u(0.032), PINK_DARK)

  circle(u(0.425), u(0.595), u(0.021), BROWN)
  circle(u(0.575), u(0.595), u(0.021), BROWN)
  circle(u(0.431), u(0.588), u(0.007), [255, 255, 255])
  circle(u(0.581), u(0.588), u(0.007), [255, 255, 255])
  ellipse(u(0.365), u(0.655), u(0.038), u(0.022), 0, PINK_BG)
  ellipse(u(0.635), u(0.655), u(0.038), u(0.022), 0, PINK_BG)
  ellipse(u(0.5), u(0.645), u(0.018), u(0.013), 0, PINK_DARK)

  sparkle(u(0.2), u(0.24), u(0.045), GOLD)
  sparkle(u(0.8), u(0.2), u(0.035), GOLD)
  sparkle(u(0.83), u(0.78), u(0.04), GOLD)

  const out = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const acc = [0, 0, 0, 0]
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const i = ((y * scale + dy) * s + (x * scale + dx)) * 4
          for (let c = 0; c < 4; c++) acc[c] += buf[i + c]
        }
      }
      const o = (y * size + x) * 4
      for (let c = 0; c < 4; c++) out[o + c] = Math.round(acc[c] / (scale * scale))
    }
  }
  return encodePng(size, out)
}

for (const [name, size, maskable] of [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
  ['apple-touch-icon.png', 180, false],
  ['favicon-32.png', 32, false],
]) {
  writeFileSync(join(outDir, name), renderIcon(size, maskable))
  console.log('generated', name)
}
