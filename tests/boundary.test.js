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

test('index.js exports all 53 Vue components and every one is declared in types/index.d.ts', () => {
  const exportedComponents = getExportedComponents()
  assert.equal(exportedComponents.length, 53, `expected 53 exported components, got ${exportedComponents.length}`)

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
  assert.equal(exportedComponents.length, 53, `expected 53 exported components, got ${exportedComponents.length}`)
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
