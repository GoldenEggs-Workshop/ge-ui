#!/usr/bin/env node
// Offline UI anti-drift guard: prevents hand-rolled tables, invalid primitive nesting,
// hardcoded card radii, and legacy controls/tokens in consuming Vue apps.
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import { join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'

const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'coverage', 'assets'])

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue
    const full = join(dir, ent.name)
    if (ent.isDirectory()) walkFiles(full, out)
    else if (ent.isFile() && /\.(vue|css)$/.test(ent.name) && ent.name !== 'iconfont.css') {
      out.push(full)
    }
  }
  return out
}

function lineNumberAt(text, index) {
  let line = 1
  for (let i = 0; i < index; i++) {
    if (text.charCodeAt(i) === 10) line += 1
  }
  return line
}

function isSuppressed(text, index, ruleId) {
  const lineStart = text.lastIndexOf('\n', Math.max(0, index - 1)) + 1
  const prevEnd = Math.max(0, lineStart - 1)
  const prevStart = text.lastIndexOf('\n', Math.max(0, prevEnd - 1)) + 1
  const windowText = text.slice(prevStart, text.indexOf('\n', index) === -1 ? text.length : text.indexOf('\n', index))
  if (!windowText.includes('ge-style-check-disable')) return false
  const m = windowText.match(/ge-style-check-disable(?:-[a-z-]+)?(?:\s+([a-z0-9,-]+))?/i)
  if (!m) return false
  if (!m[1]) return true
  return m[1].split(',').map((s) => s.trim()).includes(ruleId)
}

function extractBlock(source, tag) {
  if (tag === 'template') {
    const openMatch = /<template\b[^>]*>/i.exec(source)
    const closeIdx = source.lastIndexOf('</template>')
    if (!openMatch || closeIdx === -1 || closeIdx <= openMatch.index) return []
    const start = openMatch.index + openMatch[0].length
    return [{ content: source.slice(start, closeIdx), offset: start }]
  }
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi')
  const blocks = []
  let m
  while ((m = re.exec(source))) {
    blocks.push({ content: m[1], offset: m.index + m[0].indexOf('>') + 1 })
  }
  return blocks
}

export function scanSourceForStyleDrift(source, relPath) {
  const violations = []
  const push = (rule, index, message) => {
    if (isSuppressed(source, index, rule)) return
    violations.push({ file: relPath, line: lineNumberAt(source, index), rule, message })
  }

  const isVue = relPath.endsWith('.vue')
  const templates = isVue ? extractBlock(source, 'template') : []
  const styles = isVue
    ? extractBlock(source, 'style')
    : [{ content: source, offset: 0 }]

  // 1. Template checks
  for (const tpl of templates) {
    const s = tpl.content

    // 1a. Raw <table> without .ge-table
    const tableRe = /<table\b([^>]*)>/gi
    let m
    while ((m = tableRe.exec(s))) {
      const attrs = m[1] || ''
      const hasGeTable = /\bge-table\b/.test(attrs)
      if (!hasGeTable) {
        push(
          'no-raw-table',
          tpl.offset + m.index,
          '禁止手写裸 <table>，请使用 `.ge-table-wrap > table.ge-table` 统一表格样式。',
        )
      }
    }

    // 1b. Native <select> or native date/time/color inputs
    const nativeSelRe = /<select\b/g
    while ((m = nativeSelRe.exec(s))) {
      push('no-native-select', tpl.offset + m.index, '禁止使用原生 <select>，请改用 @goldeneggs/ui <Select>。')
    }
    const nativePickerRe = /<input\b[^>]*\btype=["'](date|time|datetime-local|month|week|color)["']/gi
    while ((m = nativePickerRe.exec(s))) {
      push('no-native-picker', tpl.offset + m.index, '禁止使用原生 date/time/color 输入框，请改用 @goldeneggs/ui 组件。')
    }

    // 1c. SegmentedTabs / FilterChips / UnderlineTabs using wrong :options prop
    const badOptionsRe = /<(SegmentedTabs|FilterChips|UnderlineTabs)\b[^>]*\b:?options\s*=/g
    while ((m = badOptionsRe.exec(s))) {
      push(
        'use-items-prop',
        tpl.offset + m.index,
        `<${m[1]}> 的列表属性名为 :items（而非 :options）。`,
      )
    }

    // 1d. .ge-st-row-item nested inside .ge-card (causes 2px squashed top/bottom padding)
    const cardWithStRowRe = /class="[^"]*\bge-card\b[^"]*"[^>]*>[\s\S]{0,600}?\bge-st-row-item\b/g
    while ((m = cardWithStRowRe.exec(s))) {
      push(
        'no-st-row-in-card',
        tpl.offset + m.index,
        '禁止将 `.ge-st-row-item` 放进 `.ge-card`（首尾仅 2px 会贴边），卡片内列表请使用 `.ge-row-list > .ge-row-item`。',
      )
    }

    // 1e. <Select> inside <FilterBar> should explicitly pass inline for clarity
    const fbarRe = /<FilterBar\b[^>]*>([\s\S]*?)<\/FilterBar>/g
    while ((m = fbarRe.exec(s))) {
      const inner = m[1]
      const innerBase = tpl.offset + m.index + m[0].indexOf('>') + 1
      const selRe = /<Select\b([^>]*)\/?>/g
      let sm
      while ((sm = selRe.exec(inner))) {
        if (!/\binline\b/.test(sm[1])) {
          push(
            'filterbar-select-inline',
            innerBase + sm.index,
            '<FilterBar> 内的 <Select> 应显式传递 `inline` 属性。',
          )
        }
      }
    }
  }

  // 2. Style checks
  for (const st of styles) {
    const s = st.content
    let m

    // 2a. Legacy tokens / classes
    const legacyRe = /(--md-sys-[a-z0-9-]+|\.(?:m3|ge-pj)-[a-z0-9-]+|fonts\.googleapis\.com)/gi
    while ((m = legacyRe.exec(s))) {
      push('no-legacy-tokens', st.offset + m.index, `禁止使用遗留样式或外链字体：${m[1]}`)
    }

    // 2b. Hardcoded card-like radii (6px..16px) instead of var(--ge-radius-*)
    const radiusRe = /border-radius\s*:\s*(6|8|10|12|14|16)px\b/g
    while ((m = radiusRe.exec(s))) {
      push(
        'no-hardcoded-radius',
        st.offset + m.index,
        `禁止硬编码 \`border-radius: ${m[1]}px\`，请使用 \`var(--ge-radius-sm|md|lg|xl)\`。`,
      )
    }

    // 2c. Pseudo-card surface using --ge-surface instead of .ge-card (--ge-surface-lowest)
    const pseudoCardRe = /\.[a-z0-9_-]*card[a-z0-9_-]*\s*\{[^}]*background\s*:\s*var\(--ge-surface\)\s*;/gi
    while ((m = pseudoCardRe.exec(s))) {
      push(
        'no-pseudo-card-surface',
        st.offset + m.index,
        '卡片容器请直接复用 `.ge-card`（`--ge-surface-lowest`）或 `<MetricStrip>`，禁止用 `--ge-surface` 灰底手写卡片。',
      )
    }
  }

  return violations
}

export function checkStyle({ root = process.cwd(), dirs = ['src'] } = {}) {
  const files = []
  for (const d of dirs) {
    walkFiles(join(root, d), files)
  }
  const allViolations = []
  for (const file of files) {
    const rel = relative(root, file).replace(/\\/g, '/')
    const src = readFileSync(file, 'utf8')
    allViolations.push(...scanSourceForStyleDrift(src, rel))
  }

  if (allViolations.length) {
    console.error(`\n✗ UI 样式防漂移校验失败（发现 ${allViolations.length} 处违规）：`)
    for (const v of allViolations) {
      console.error(`  - ${v.file}:${v.line} [${v.rule}] ${v.message}`)
    }
    console.error('  参考 @goldeneggs/ui/CATALOG.md 复用标准原语；确需豁免可在上一行添加 `ge-style-check-disable-next-line <rule>`。\n')
    return { ok: false, filesChecked: files.length, violations: allViolations }
  }

  console.log(`✓ UI 样式防漂移校验通过：已检查 ${files.length} 个文件，0 处违规。`)
  return { ok: true, filesChecked: files.length, violations: [] }
}

const isEntry = process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href
if (isEntry) {
  const args = process.argv.slice(2)
  const dirs = []
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--dir' && args[i + 1]) {
      dirs.push(args[i + 1])
      i += 1
    }
  }
  const res = checkStyle({ dirs: dirs.length ? dirs : ['src'] })
  if (!res.ok) process.exitCode = 1
}
