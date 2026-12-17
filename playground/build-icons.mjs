#!/usr/bin/env node
// Rebuild self-hosted Material Symbols Rounded woff2 icon subset for the interactive docs playground.
// Scans both playground/ and components/ so every icon used in demos and UI components renders offline.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join, resolve } from 'node:path'
import { collectIconNames } from '../scripts/icon-utils.mjs'

const ROOT = resolve(import.meta.dirname, '..')
const PLAYGROUND = join(ROOT, 'playground')
const FONT_FILE = join(PLAYGROUND, 'assets', 'fonts', 'material-symbols-subset.woff2')
const CSS_FILE = join(PLAYGROUND, 'iconfont.css')
const MANIFEST_FILE = join(PLAYGROUND, 'iconfont-manifest.json')

const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const FAMILY_AND_AXES =
  'family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400..600,0..1,-50..200'

function sameIcons(a, b) {
  return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i])
}

async function run() {
  const force = process.argv.includes('--force')
  const names = collectIconNames({
    root: ROOT,
    includePackageComponents: true,
    extraDirs: [{ dir: PLAYGROUND, exts: ['.vue', '.js'] }],
  })

  let prev = null
  if (existsSync(MANIFEST_FILE)) {
    try { prev = JSON.parse(readFileSync(MANIFEST_FILE, 'utf8')) } catch {}
  }
  const bytes = existsSync(FONT_FILE) ? statSync(FONT_FILE).size : 0
  if (!force && prev && sameIcons(prev.icons, names) && bytes > 0 && existsSync(CSS_FILE)) {
    console.log(`Playground 图标清单未变化（${names.length} 个图标，${(bytes / 1024).toFixed(1)} KB），跳过下载。`)
    return
  }

  console.log(`正在为文档站生成图标子集：${names.length} 个图标…`)
  const cssUrl = `https://fonts.googleapis.com/css2?${FAMILY_AND_AXES}&icon_names=${encodeURIComponent(names.join(','))}`
  const cssRes = await fetch(cssUrl, {
    headers: { 'user-agent': CHROME_UA, accept: 'text/css,*/*;q=0.1' },
    signal: AbortSignal.timeout(30_000),
  })
  if (!cssRes.ok) throw new Error(`获取 Google Fonts CSS 失败：HTTP ${cssRes.status}`)
  const css = await cssRes.text()

  const match = css.match(/url\(['"]?([^)'"]+)['"]?\)/)
  if (!match) throw new Error('Google Fonts CSS 中未找到字体地址。')
  const rawUrl = match[1]
  const url = rawUrl.startsWith('http')
    ? rawUrl
    : rawUrl.startsWith('//')
      ? `https:${rawUrl}`
      : `https://fonts.gstatic.com${rawUrl}`

  const fontRes = await fetch(url, {
    headers: { 'user-agent': CHROME_UA, accept: 'font/woff2,*/*' },
    signal: AbortSignal.timeout(120_000),
  })
  if (!fontRes.ok) throw new Error(`下载字体失败：HTTP ${fontRes.status}`)
  const buf = Buffer.from(await fontRes.arrayBuffer())
  if (buf.length < 1024) throw new Error(`字体文件异常（仅 ${buf.length} 字节）。`)

  const sha256 = createHash('sha256').update(buf).digest('hex')
  mkdirSync(dirname(FONT_FILE), { recursive: true })
  writeFileSync(FONT_FILE, buf)
  writeFileSync(
    CSS_FILE,
    `/* Self-hosted Material Symbols Rounded subset (${names.length} icons) for docs playground */\n` +
      `@font-face {\n` +
      `  font-family: 'Material Symbols Rounded';\n` +
      `  font-style: normal;\n` +
      `  font-weight: 400 600;\n` +
      `  font-display: block;\n` +
      `  src: url('./assets/fonts/material-symbols-subset.woff2') format('woff2');\n` +
      `}\n`,
    'utf8',
  )
  writeFileSync(
    MANIFEST_FILE,
    JSON.stringify(
      {
        family: 'Material Symbols Rounded',
        icons: names,
        bytes: buf.length,
        sha256,
        generatedAt: new Date().toISOString(),
      },
      null,
      2,
    ) + '\n',
    'utf8',
  )
  console.log(`完成：${names.length} 个图标，${(buf.length / 1024).toFixed(1)} KB，sha256=${sha256.slice(0, 12)}…`)
}

run().catch((err) => {
  console.error(err.message)
  process.exitCode = 1
})
