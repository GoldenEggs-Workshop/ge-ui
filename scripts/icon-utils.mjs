// Shared utility: collect Material Symbols icon ligature names used across a project's source
// and @goldeneggs/ui components. Used by build-iconfont.mjs and check-icons.mjs.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
export const PACKAGE_ROOT = join(HERE, '..')

const ICON_NAME_RE = /^[a-z][a-z0-9_]*$/

export function resolveProjectPaths(root = process.cwd()) {
  const base = resolve(root)
  return {
    root: base,
    fontFile: join(base, 'src', 'assets', 'fonts', 'material-symbols-subset.woff2'),
    cssFile: join(base, 'src', 'iconfont.css'),
    manifestFile: join(base, 'scripts', 'iconfont-manifest.json'),
  }
}

function walk(dir, exts, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(path, exts, out)
    } else if (entry.isFile()) {
      const ext = entry.name.slice(entry.name.lastIndexOf('.'))
      if (exts.includes(ext)) out.push(path)
    }
  }
  return out
}

function addName(set, raw) {
  const name = String(raw || '').trim()
  if (ICON_NAME_RE.test(name)) set.add(name)
}

function addQuoted(set, text) {
  for (const m of text.matchAll(/'([a-z0-9_]+)'/g)) addName(set, m[1])
  for (const m of text.matchAll(/"([a-z0-9_]+)"/g)) addName(set, m[1])
}

/**
 * Scan source files and return sorted Material Symbols icon names.
 *
 * Covers:
 * 1. `<span class="ms ...">icon_name</span>` literals;
 * 2. Template conditional expressions like `{{ a ? 'visibility_off' : 'visibility' }}`;
 * 3. Closed-set dynamic values: `ICON_PRESETS = [...]` and `icon: '...'` properties.
 */
export function collectIconNames({
  root = process.cwd(),
  includePackageComponents = true,
  extraDirs = [],
  minIcons = 10,
} = {}) {
  const base = resolve(root)
  const scanDirs = [
    { dir: join(base, 'src'), exts: ['.vue', '.js'] },
    { dir: join(base, 'server'), exts: ['.js'] },
    ...(includePackageComponents ? [{ dir: join(PACKAGE_ROOT, 'components'), exts: ['.vue'] }] : []),
    ...extraDirs,
  ]

  const seenFiles = new Set()
  const files = []
  for (const { dir, exts } of scanDirs) {
    for (const file of walk(dir, exts)) {
      if (!seenFiles.has(file)) {
        seenFiles.add(file)
        files.push(file)
      }
    }
  }

  const names = new Set()
  for (const file of files) {
    const text = readFileSync(file, 'utf8')

    // 1/2. <span class="... ms ...">...</span> or :class="['ms', ...]"
    for (const m of text.matchAll(/<span((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)) {
      const attrs = m[1]
      const staticClassMatch = attrs.match(/(?:^|\s)class=(?:"([^"]*)"|'([^']*)')/)
      const hasStaticMs = Boolean(
        staticClassMatch && /(?:^|\s)ms(?:\s|$)/.test(staticClassMatch[1] ?? staticClassMatch[2] ?? ''),
      )
      const dynClassMatch = attrs.match(/(?:^|\s):class=(?:"([^"]*)"|'([^']*)')/)
      const hasDynMs = Boolean(
        dynClassMatch && /['"](?:[^'"]*\s)?ms(?:\s[^'"]*)?['"]/.test(dynClassMatch[1] ?? dynClassMatch[2] ?? ''),
      )
      if (!hasStaticMs && !hasDynMs) continue
      const start = m.index + m[0].length
      const end = text.indexOf('</span>', start)
      if (end === -1) continue
      const inner = text.slice(start, end)

      // Strip comparison operands (=== 'foo' / !== 'bar') so state names are not treated as icons.
      const expr = inner.replace(/{{([\s\S]*?)}}/g, (_, body) =>
        body.replace(/[=!]==?\s*(['"])[^'"]*\1/g, ''),
      )
      addQuoted(names, expr)

      const plain = inner.replace(/{{[\s\S]*?}}/g, '').trim()
      addName(names, plain)
    }

    // 3a. ICON_PRESETS arrays
    for (const m of text.matchAll(/ICON_PRESETS\s*=\s*\[([\s\S]*?)\]/g)) {
      addQuoted(names, m[1])
    }

    // 3b. Object properties: icon: '...'
    for (const m of text.matchAll(/\bicon:\s*'([a-z0-9_]+)'/g)) addName(names, m[1])
    for (const m of text.matchAll(/\bicon:\s*"([a-z0-9_]+)"/g)) addName(names, m[1])

    // 3c. Vue template component props: icon / action-icon / empty-icon / prefix-icon / suffix-icon / icon-right (kebab & camelCase) + dynamic : bindings
    if (file.endsWith('.vue')) {
      for (const m of text.matchAll(
        /(?:^|\s)(?:(?:action-|empty-|prefix-|suffix-)?icon|icon-right|(?:action|empty|prefix|suffix)Icon|iconRight)=["']([a-z][a-z0-9_]*)["']/g,
      )) {
        addName(names, m[1])
      }
      for (const m of text.matchAll(
        /(?:^|\s):(?:(?:action-|empty-|prefix-|suffix-)?icon|icon-right|(?:action|empty|prefix|suffix)Icon|iconRight)=(?:"([^"]+)"|'([^']+)')/g,
      )) {
        const rawExpr = m[1] ?? m[2] ?? ''
        const expr = rawExpr.replace(/[=!]==?\s*(['"])[^'"]*\1/g, '')
        addQuoted(names, expr)
      }
    }
  }

  if (names.size < minIcons) {
    throw new Error(`图标扫描结果异常（只找到 ${names.size} 个），请检查 icon-utils.mjs 扫描路径。`)
  }

  return [...names].sort()
}
