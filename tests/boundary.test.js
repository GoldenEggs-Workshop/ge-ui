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

test('public UI package contains zero internal domains, secrets, or native browser controls/dialogs', () => {
  const files = listSourceFiles(['components', 'utils', 'styles', 'scripts'])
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
