#!/usr/bin/env node
// Build self-hosted Material Symbols Rounded woff2 icon subset for the current project.
// Usage:
//   ge-icons-build            # skip network if manifest + font are already up to date
//   ge-icons-build --force    # force re-download from Google Fonts
import { existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { collectIconNames, resolveProjectPaths } from './icon-utils.mjs'

const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const FAMILY_AND_AXES =
  'family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400..600,0..1,-50..200'

function sameIcons(a, b) {
  return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((name, i) => name === b[i])
}

export async function buildIconFont({ root = process.cwd(), force = false } = {}) {
  const { fontFile, cssFile, manifestFile } = resolveProjectPaths(root)
  const names = collectIconNames({ root })

  let manifest = null
  if (existsSync(manifestFile)) {
    try { manifest = JSON.parse(readFileSync(manifestFile, 'utf8')) } catch {}
  }

  const fontBytes = existsSync(fontFile) ? statSync(fontFile).size : 0
  const unchanged = manifest && sameIcons(manifest.icons, names) && fontBytes > 0 && existsSync(cssFile)
  if (unchanged && !force) {
    console.log(
      `图标清单未变化（${names.length} 个图标，字体 ${(fontBytes / 1024).toFixed(1)} KB），跳过下载。` +
        `\n如需强制重新生成，运行：npm run icons -- --force`,
    )
    return { skipped: true, count: names.length, bytes: fontBytes }
  }

  console.log(`正在生成图标子集：${names.length} 个图标（${names.join(', ')}）…`)
  const cssUrl = `https://fonts.googleapis.com/css2?${FAMILY_AND_AXES}&icon_names=${encodeURIComponent(names.join(','))}`
  const cssRes = await fetch(cssUrl, {
    headers: { 'user-agent': CHROME_UA, accept: 'text/css,*/*;q=0.1' },
    signal: AbortSignal.timeout(30_000),
  })
  if (!cssRes.ok) throw new Error(`获取 Google Fonts CSS 失败：HTTP ${cssRes.status}`)
  const css = await cssRes.text()

  const match = css.match(/url\(['"]?([^)'"]+)['"]?\)/)
  if (!match) throw new Error('Google Fonts CSS 中未找到字体地址，接口返回可能已变化。')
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
  if (!fontRes.ok) throw new Error(`下载图标字体失败：HTTP ${fontRes.status}`)
  const buffer = Buffer.from(await fontRes.arrayBuffer())
  if (buffer.length < 1024) throw new Error(`下载的字体文件异常（仅 ${buffer.length} 字节）。`)
  if (buffer.length > 2 * 1024 * 1024) {
    console.warn(`⚠ 子集字体仍有 ${(buffer.length / 1024).toFixed(0)} KB，请检查 icon_names 参数是否生效。`)
  }

  const sha256 = createHash('sha256').update(buffer).digest('hex')
  mkdirSync(dirname(fontFile), { recursive: true })
  mkdirSync(dirname(manifestFile), { recursive: true })
  writeFileSync(fontFile, buffer)

  writeFileSync(
    cssFile,
    `/* 由 @goldeneggs/ui 图标脚本自动生成；新增图标请运行 npm run icons，请勿手改。 */\n` +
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
    manifestFile,
    JSON.stringify(
      {
        family: 'Material Symbols Rounded',
        icons: names,
        fontFile: 'src/assets/fonts/material-symbols-subset.woff2',
        bytes: buffer.length,
        sha256,
        generatedAt: new Date().toISOString(),
      },
      null,
      2,
    ) + '\n',
    'utf8',
  )

  console.log(
    `完成：${names.length} 个图标，${(buffer.length / 1024).toFixed(1)} KB，sha256=${sha256.slice(0, 12)}…\n` +
      `已更新 src/iconfont.css 与 scripts/iconfont-manifest.json。`,
  )
  return { skipped: false, count: names.length, bytes: buffer.length, sha256 }
}

const isEntry = process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href
if (isEntry) {
  buildIconFont({ force: process.argv.includes('--force') }).catch((error) => {
    console.error(`\n生成失败：${error.message}`)
    console.error('请确认当前网络可以访问 fonts.googleapis.com / fonts.gstatic.com。')
    process.exitCode = 1
  })
}
