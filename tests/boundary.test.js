import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')

function listSourceFiles(dirs) {
  const out = []
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (/\.(vue|js|mjs|css)$/.test(entry.name)) out.push(full)
    }
  }
  for (const d of dirs) walk(path.join(ROOT, d))
  return out
}

function getExportedComponents() {
  const indexSrc = fs.readFileSync(path.join(ROOT, 'index.js'), 'utf8')
  return [...indexSrc.matchAll(/export\s*\{\s*default\s+as\s+([A-Z][A-Za-z0-9]+)\s*\}/g)].map((m) => m[1])
}

test('public UI package and docs playground contain zero internal domains, secrets, or native browser controls/dialogs', () => {
  const files = listSourceFiles(['components', 'utils', 'styles', 'scripts', 'playground'])
  assert.ok(files.length >= 50)

  for (const file of files) {
    const rel = path.relative(ROOT, file)
    const content = fs.readFileSync(file, 'utf8')
    assert.ok(!/eg\.gs\.cn|feishu\.cn|supabase\.co/i.test(content), `internal domain found in ${rel}`)
    assert.ok(!/\b(?:window\.)?(?:confirm|alert|prompt)\s*\(/.test(content), `native dialog found in ${rel}`)
    if (file.endsWith('.vue')) {
      // Case-sensitive `<select` avoids false-positives on Vue `<Select>` component
      assert.ok(!/<select\b/.test(content), `native <select> found in ${rel}`)
      assert.ok(
        !/type=["'](?:date|time|datetime-local|month|week|color)["']/i.test(content),
        `native picker found in ${rel}`,
      )
    }
  }
})

test('components and styles contain zero internal business terms or legacy CSS prefixes (--md-sys-, --ss-, .m3-)', () => {
  const files = listSourceFiles(['components', 'styles'])
  assert.ok(files.length >= 50)

  const forbiddenBizRe = /Studio Hub|oaboard|rdboard|minigamedash|AI 项目日报|阶段交付/i
  const legacyPrefixRe = /--md-sys-|--ss-|\.m3-/

  for (const file of files) {
    const rel = path.relative(ROOT, file)
    const content = fs.readFileSync(file, 'utf8')
    assert.ok(!forbiddenBizRe.test(content), `internal business term found in ${rel}`)
    // Strip CSS block comments so documentation headers like "Zero legacy .m3-* selectors" do not false-positive
    const withoutCssComments = file.endsWith('.css') ? content.replace(/\/\*[\s\S]*?\*\//g, '') : content
    assert.ok(!legacyPrefixRe.test(withoutCssComments), `legacy CSS prefix found in ${rel}`)
  }
})

test('index.js exports all 55 Vue components and every one is declared in types/index.d.ts', () => {
  const exportedComponents = getExportedComponents()
  assert.equal(exportedComponents.length, 55, `expected 55 exported components, got ${exportedComponents.length}`)

  const dtsSrc = fs.readFileSync(path.join(ROOT, 'types', 'index.d.ts'), 'utf8')
  const compFiles = fs
    .readdirSync(path.join(ROOT, 'components'))
    .filter((f) => f.endsWith('.vue'))
    .map((f) => f.replace(/\.vue$/, ''))
    .sort()

  assert.deepEqual([...exportedComponents].sort(), compFiles, 'index.js exports must match components/*.vue 1-to-1')

  for (const name of exportedComponents) {
    assert.match(
      dtsSrc,
      new RegExp(`export\\s+const\\s+${name}\\s*:`),
      `types/index.d.ts is missing declaration for component ${name}`,
    )
  }
})

test('docs playground navigation covers every exported Vue component in index.js', () => {
  const exportedComponents = getExportedComponents()
  const navSrc = fs.readFileSync(path.join(ROOT, 'playground', 'nav.js'), 'utf8')
  assert.equal(exportedComponents.length, 55, `expected 55 exported components, got ${exportedComponents.length}`)
  const missing = exportedComponents.filter((name) => !new RegExp(`['"]${name}['"]`).test(navSrc))
  assert.deepEqual(missing, [], `docs playground nav.js is missing components: ${missing.join(', ')}`)
})

test('package.json declares explicit files allowlist, types, v1.0.0 layer styles, and barrel exports', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
  assert.match(pkg.version, /^1\.\d+\.\d+$/)
  assert.ok(Array.isArray(pkg.files) && pkg.files.includes('index.js') && pkg.files.includes('types/'))
  assert.ok(!pkg.files.some((f) => f.includes('playground') || f.includes('tests')))
  assert.equal(pkg.exports['.'].import, './index.js')
  assert.equal(pkg.exports['.'].types, './types/index.d.ts')
  assert.equal(pkg.exports['./styles'], './styles/index.css')
  assert.equal(pkg.exports['./styles/tokens.css'], './styles/tokens.css')
  assert.equal(pkg.exports['./styles/reset.css'], './styles/reset.css')
  assert.equal(pkg.exports['./styles/base.css'], './styles/base.css')
  assert.equal(pkg.exports['./styles/patterns.css'], './styles/patterns.css')
  assert.equal(pkg.exports['./components/*'], './components/*')
  assert.equal(pkg.exports['./utils/*'], './utils/*')
  assert.ok(fs.existsSync(path.join(ROOT, 'index.js')))
  assert.ok(fs.existsSync(path.join(ROOT, 'types', 'index.d.ts')))
  assert.ok(fs.existsSync(path.join(ROOT, 'styles', 'index.css')))
})

function parseBraceBlock(src, startIdx) {
  let depth = 0
  let i = startIdx
  while (i < src.length && src[i] !== '{') i += 1
  if (i >= src.length) return ''
  const begin = i
  let inStr = null
  for (; i < src.length; i += 1) {
    const ch = src[i]
    if (inStr) {
      if (ch === '\\' && i + 1 < src.length) {
        i += 1
        continue
      }
      if (ch === inStr) inStr = null
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch
      continue
    }
    if (ch === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i += 1
      continue
    }
    if (ch === '{') depth += 1
    else if (ch === '}') {
      depth -= 1
      if (depth === 0) return src.slice(begin + 1, i)
    }
  }
  return ''
}

function extractTsObjectKeys(block) {
  const keys = []
  let depth = 0
  let inStr = null
  let start = 0
  const chunks = []
  for (let i = 0; i < block.length; i += 1) {
    const ch = block[i]
    if (inStr) {
      if (ch === '\\' && i + 1 < block.length) {
        i += 1
        continue
      }
      if (ch === inStr) inStr = null
      continue
    }
    if (ch === '"' || ch === "'") {
      inStr = ch
      continue
    }
    if (ch === '/' && block[i + 1] === '/') {
      while (i < block.length && block[i] !== '\n') i += 1
      continue
    }
    if (ch === '{' || ch === '(' || ch === '[' || ch === '<') depth += 1
    else if (ch === '}' || ch === ')' || ch === ']') depth -= 1
    else if (ch === '>' && block[i - 1] !== '=') depth -= 1
    else if ((ch === ';' || ch === '\n') && depth === 0) {
      chunks.push(block.slice(start, i))
      start = i + 1
    }
  }
  chunks.push(block.slice(start))
  for (const c of chunks) {
    const t = c.replace(/\/\/.*$/gm, '').trim()
    if (!t || t.startsWith('[')) continue
    const m = t.match(/^(?:["']([^"']+)["']|([A-Za-z_$][A-Za-z0-9_$-]*))\s*\??\s*:/)
    if (m) keys.push(m[1] || m[2])
  }
  return keys
}

function extractJsObjectKeys(block) {
  const keys = []
  let depth = 0
  let inStr = null
  let start = 0
  const chunks = []
  for (let i = 0; i < block.length; i += 1) {
    const ch = block[i]
    if (inStr) {
      if (ch === '\\' && i + 1 < block.length) {
        i += 1
        continue
      }
      if (ch === inStr) inStr = null
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch
      continue
    }
    if (ch === '/' && block[i + 1] === '/') {
      while (i < block.length && block[i] !== '\n') i += 1
      continue
    }
    if (ch === '{' || ch === '(' || ch === '[') depth += 1
    else if (ch === '}' || ch === ')' || ch === ']') depth -= 1
    else if (ch === ',' && depth === 0) {
      chunks.push(block.slice(start, i))
      start = i + 1
    }
  }
  chunks.push(block.slice(start))
  for (const c of chunks) {
    const t = c.replace(/\/\/.*$/gm, '').trim()
    if (!t) continue
    const m = t.match(/^(?:["']([^"']+)["']|([A-Za-z_$][A-Za-z0-9_$]*))\s*(?::|,|$)/)
    if (m) keys.push(m[1] || m[2])
  }
  return keys
}

function extractDtsComponentContract(dts, name) {
  const startRe = new RegExp(`export\\s+const\\s+${name}\\s*:\\s*GeComp\\b`)
  const m = startRe.exec(dts)
  if (!m) return null
  let i = m.index + m[0].length
  while (i < dts.length && /\s/.test(dts[i])) i += 1
  if (dts[i] !== '<') return { props: [], emits: [], slots: [], exposed: [] }
  let depth = 0
  const begin = i + 1
  let inStr = null
  for (; i < dts.length; i += 1) {
    const ch = dts[i]
    if (inStr) {
      if (ch === '\\' && i + 1 < dts.length) {
        i += 1
        continue
      }
      if (ch === inStr) inStr = null
      continue
    }
    if (ch === '"' || ch === "'") {
      inStr = ch
      continue
    }
    if (ch === '<') depth += 1
    else if (ch === '>' && dts[i - 1] !== '=') {
      depth -= 1
      if (depth === 0) break
    }
  }
  const inner = dts.slice(begin, i)
  const args = []
  depth = 0
  let start = 0
  for (let j = 0; j < inner.length; j += 1) {
    const ch = inner[j]
    if (ch === '{' || ch === '<' || ch === '(' || ch === '[') depth += 1
    else if (ch === '}' || ch === ')' || ch === ']') depth -= 1
    else if (ch === '>' && inner[j - 1] !== '=') depth -= 1
    else if (ch === ',' && depth === 0) {
      args.push(inner.slice(start, j).trim())
      start = j + 1
    }
  }
  args.push(inner.slice(start).trim())
  const parseArg = (arg) => {
    if (!arg || arg.startsWith('Record<')) return []
    const body = arg.startsWith('{') ? arg.slice(1, -1) : ''
    return extractTsObjectKeys(body)
  }
  return {
    props: parseArg(args[0]),
    emits: parseArg(args[1]),
    slots: parseArg(args[2]),
    exposed: parseArg(args[3]),
  }
}

test('types/index.d.ts matches all 55 Vue SFC props, emits, slots, and defineExpose bidirectionally', () => {
  const dts = fs.readFileSync(path.join(ROOT, 'types', 'index.d.ts'), 'utf8')
  const compFiles = fs
    .readdirSync(path.join(ROOT, 'components'))
    .filter((f) => f.endsWith('.vue'))
    .sort()

  for (const file of compFiles) {
    const name = file.replace(/\.vue$/, '')
    const src = fs.readFileSync(path.join(ROOT, 'components', file), 'utf8')
    const script = (src.match(/<script[^>]*>([\s\S]*?)<\/script>/) || [])[1] || ''
    const tStart = src.indexOf('<template>')
    const tEnd = src.lastIndexOf('</template>')
    const tmpl = tStart >= 0 && tEnd > tStart ? src.slice(tStart + 10, tEnd) : ''

    const propIdx = script.indexOf('defineProps(')
    const sfcProps = propIdx >= 0 ? extractJsObjectKeys(parseBraceBlock(script, propIdx)) : []

    const emitMatch = script.match(/defineEmits\(\s*\[([\s\S]*?)\]\s*\)/)
    const sfcEmits = emitMatch ? [...emitMatch[1].matchAll(/["']([^"']+)["']/g)].map((m) => m[1]) : []

    const slotSet = new Set()
    for (const m of tmpl.matchAll(/<slot\b([^>]*)/g)) {
      const attrs = m[1]
      if (/:name=/.test(attrs)) continue
      const named = attrs.match(/(?:^|\s)name=["']([^"']+)["']/)
      slotSet.add(named ? named[1] : 'default')
    }
    const sfcSlots = [...slotSet]

    const expIdx = script.indexOf('defineExpose(')
    const sfcExposed = expIdx >= 0 ? extractJsObjectKeys(parseBraceBlock(script, expIdx)) : []

    const dtsContract = extractDtsComponentContract(dts, name)
    assert.ok(dtsContract, `${name} must have a GeComp declaration in types/index.d.ts`)

    assert.deepEqual([...dtsContract.props].sort(), [...sfcProps].sort(), `${name} props mismatch vs types/index.d.ts`)
    assert.deepEqual([...dtsContract.emits].sort(), [...sfcEmits].sort(), `${name} emits mismatch vs types/index.d.ts`)
    assert.deepEqual([...dtsContract.slots].sort(), [...sfcSlots].sort(), `${name} slots mismatch vs types/index.d.ts`)
    assert.deepEqual(
      [...dtsContract.exposed].sort(),
      [...sfcExposed].sort(),
      `${name} defineExpose mismatch vs types/index.d.ts`,
    )
  }
})

test('README.md quick-reference table lists all 55 exported Vue components', () => {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8')
  assert.match(readme, /全量 55 个组件速查表/)
  const exportedComponents = getExportedComponents()
  const missing = exportedComponents.filter((name) => !readme.includes(`| \`${name}\` |`))
  assert.deepEqual(missing, [], `README.md quick-reference table is missing: ${missing.join(', ')}`)
})
