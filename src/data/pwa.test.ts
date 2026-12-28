import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

const root = `${process.cwd()}/`
const read = (path: string) => readFileSync(root + path, 'utf8')

describe('PWA-Grundlagen', () => {
  it('hat ein gültiges Web-App-Manifest', () => {
    const manifest = JSON.parse(read('public/manifest.webmanifest'))
    expect(manifest.name).toBe('The 2027 Reset Adventure')
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('./')
    expect(manifest.theme_color).toBe('#c9a45c')
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3)
  })

  it('hat PNG-Icons in allen benötigten Größen', () => {
    for (const icon of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png']) {
      const path = `public/icons/${icon}`
      expect(existsSync(root + path)).toBe(true)
      const bytes = readFileSync(root + path)
      expect(bytes[0]).toBe(0x89)
      expect(bytes[1]).toBe(0x50)
      expect(bytes[2]).toBe(0x4e)
      expect(bytes[3]).toBe(0x47)
    }
  })

  it('hat einen Service Worker mit Offline-Cache', () => {
    const sw = read('public/sw.js')
    expect(sw).toContain("const CACHE = 'reset-adventure-v1'")
    expect(sw).toContain("addEventListener('fetch'")
    expect(sw).toContain("addEventListener('install'")
  })

  it('verknüpft Manifest und Apple-Touch-Icon in der index.html', () => {
    const html = read('index.html')
    expect(html).toContain('rel="manifest"')
    expect(html).toContain('rel="apple-touch-icon"')
    expect(html).toContain('apple-mobile-web-app-capable')
  })
})
