#!/usr/bin/env node
// Offline prebuild guard: verifies every Material Symbols icon used in project source
// (and @goldeneggs/ui components) exists in the committed icon subset.
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { collectIconNames, resolveProjectPaths } from './icon-utils.mjs'

export function checkIcons({ root = process.cwd() } = {}) {
  const { fontFile, cssFile, manifestFile } = resolveProjectPaths(root)

  const fail = (message) => {
    console.error(`\n✗ 图标字体校验失败：${message}`)
    console.error('  修复方式：运行 `npm run icons`，然后提交生成的字体、CSS 与 manifest。\n')
    return false
  }

  if (!existsSync(manifestFile)) return fail('缺少 scripts/iconfont-manifest.json。')
  if (!existsSync(fontFile) || statSync(fontFile).size < 1024) {
    return fail('缺少已生成的图标字体文件 src/assets/fonts/material-symbols-subset.woff2。')
  }
  if (!existsSync(cssFile) || !readFileSync(cssFile, 'utf8').includes('material-symbols-subset.woff2')) {
    return fail('缺少或损坏 src/iconfont.css（应引用 material-symbols-subset.woff2）。')
  }

  let manifest
  try {
    manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
  } catch {
    return fail('scripts/iconfont-manifest.json 不是合法 JSON。')
  }

  const used = collectIconNames({ root })
  const listed = new Set(Array.isArray(manifest.icons) ? manifest.icons : [])
  const missing = used.filter((name) => !listed.has(name))
  const stale = [...listed].filter((name) => !used.includes(name))

  if (missing.length) {
    return fail(`以下图标不在子集清单中：${missing.join(', ')}。`)
  }

  if (stale.length) {
    console.warn(`⚠ 子集清单中有不再使用的图标（可运行 npm run icons 清理）：${stale.join(', ')}。`)
  }

  console.log(`✓ 图标子集校验通过：${used.length} 个图标。`)
  return true
}

const isEntry = process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href
if (isEntry) {
  if (!checkIcons()) process.exitCode = 1
}
