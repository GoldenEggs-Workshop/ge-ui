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

test('public UI package and docs playground contain zero internal domains, secrets, or native browser controls/dialogs', () => {
  const files = listSourceFiles(['components', 'utils', 'styles', 'scripts', 'playground'])
  assert.ok(files.length >= 15)

  for (const file of files) {
    const rel = path.relative(ROOT, file)
    const content = fs.readFileSync(file, 'utf8')
    assert.ok(!/eg\.gs\.cn|feishu\.cn|supabase\.co/i.test(content), `internal domain found in ${rel}`)
    assert.ok(!/\b(?:window\.)?(?:confirm|alert|prompt)\s*\(/.test(content), `native dialog found in ${rel}`)
    if (file.endsWith('.vue')) {
      assert.ok(
        !/<select\b|type=["'](?:date|time|datetime-local|month|week|color)["']/i.test(content),
        `native picker found in ${rel}`,
      )
    }
  }
})

test('docs playground navigation covers every exported Vue component in index.js', () => {
  const indexSrc = fs.readFileSync(path.join(ROOT, 'index.js'), 'utf8')
  const navSrc = fs.readFileSync(path.join(ROOT, 'playground', 'nav.js'), 'utf8')
  const exportedComponents = [...indexSrc.matchAll(/export\s*\{\s*default\s+as\s+([A-Z][A-Za-z0-9]+)\s*\}/g)].map(
    (m) => m[1],
  )
  assert.ok(exportedComponents.length >= 40, `expected >= 40 exported components, got ${exportedComponents.length}`)
  for (const name of exportedComponents) {
    assert.ok(navSrc.includes(`'${name}'`), `docs playground nav.js is missing component ${name}`)
  }
})

test('package.json declares explicit files allowlist, types, and root barrel exports', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
  assert.ok(Array.isArray(pkg.files) && pkg.files.includes('index.js') && pkg.files.includes('types/'))
  assert.ok(!pkg.files.some((f) => f.includes('playground') || f.includes('tests')))
  assert.equal(pkg.exports['.'].import, './index.js')
  assert.equal(pkg.exports['.'].types, './types/index.d.ts')
  assert.equal(pkg.exports['./styles'], './styles/index.css')
  assert.ok(fs.existsSync(path.join(ROOT, 'index.js')))
  assert.ok(fs.existsSync(path.join(ROOT, 'types', 'index.d.ts')))
  assert.ok(fs.existsSync(path.join(ROOT, 'styles', 'index.css')))
})
