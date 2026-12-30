import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { sanitizeHref } from '../utils/url.js'
import { resolveLocale } from '../utils/locale.js'
import { collectIconNames } from '../scripts/icon-utils.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')

test('[UI-P1-1] sanitizeHref allows only safe relative paths and http/https/mailto URLs', () => {
  assert.equal(sanitizeHref('/projects/42'), '/projects/42')
  assert.equal(sanitizeHref('#/settings'), '#/settings')
  assert.equal(sanitizeHref('./doc.html'), './doc.html')
  assert.equal(sanitizeHref('../index.html'), '../index.html')
  assert.equal(sanitizeHref('?tab=all'), '?tab=all')
  assert.equal(sanitizeHref('https://example.com/path?a=1#b'), 'https://example.com/path?a=1#b')
  assert.equal(sanitizeHref('http://localhost:3000/test'), 'http://localhost:3000/test')
  assert.equal(sanitizeHref('mailto:user@example.com'), 'mailto:user@example.com')
  assert.equal(sanitizeHref('  https://example.com/trimmed  '), 'https://example.com/trimmed')

  // Dangerous schemes and obfuscations
  assert.equal(sanitizeHref('javascript:alert(1)'), '')
  assert.equal(sanitizeHref('JAVASCRIPT:alert(1)'), '')
  assert.equal(sanitizeHref('  javascript:void(0)'), '')
  assert.equal(sanitizeHref('java\tscript:alert(1)'), '')
  assert.equal(sanitizeHref('java\nscript:alert(1)'), '')
  assert.equal(sanitizeHref('java\rscript:alert(1)'), '')
  assert.equal(sanitizeHref('data:text/html,<script>alert(1)</script>'), '')
  assert.equal(sanitizeHref('vbscript:msgbox(1)'), '')
  assert.equal(sanitizeHref('file:///etc/passwd'), '')
  assert.equal(sanitizeHref('blob:https://example.com/123'), '')
  assert.equal(sanitizeHref('//evil.example/hijack'), '')
  assert.equal(sanitizeHref('/\\evil.example/hijack'), '')
  assert.equal(sanitizeHref('https:evil.example'), '')
  assert.equal(sanitizeHref('https://example.com/\u0000foo'), '')
  assert.equal(sanitizeHref(''), '')
  assert.equal(sanitizeHref(null), '')
  assert.equal(sanitizeHref(undefined), '')
  assert.equal(sanitizeHref(123), '')
})

test('[UI-P2-2] collectIconNames scans prefix-icon, suffix-icon, icon-right and camelCase/dynamic bindings', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ge-ui-icon-props-'))
  try {
    const srcDir = path.join(tmp, 'src')
    fs.mkdirSync(srcDir, { recursive: true })
    fs.writeFileSync(
      path.join(srcDir, 'Sample.vue'),
      `<template>
        <Input prefix-icon="mail" suffix-icon="visibility" />
        <Input :prefix-icon="isLock ? 'lock' : 'lock_open'" :suffix-icon="mode === 'hide' ? 'visibility_off' : 'remove_red_eye'" />
        <Input prefixIcon="alternate_email" suffixIcon="verified" />
        <Button icon-right="arrow_forward" />
        <Button :icon-right="busy ? 'sync' : 'chevron_right'" />
        <Button iconRight="open_in_new" />
      </template>`,
      'utf8',
    )
    const icons = collectIconNames({ root: tmp, includePackageComponents: false, minIcons: 1 })
    for (const expected of [
      'mail',
      'visibility',
      'lock',
      'lock_open',
      'visibility_off',
      'remove_red_eye',
      'alternate_email',
      'verified',
      'arrow_forward',
      'sync',
      'chevron_right',
      'open_in_new',
    ]) {
      assert.ok(icons.includes(expected), `expected icon "${expected}" to be scanned, got: ${icons.join(', ')}`)
    }
    assert.ok(!icons.includes('hide'), 'comparison literal must not be treated as icon')
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('[UI-P3-1] DatePicker uses local calendar date instead of hardcoded UTC+8 beijingToday', () => {
  const src = fs.readFileSync(path.join(ROOT, 'components', 'DatePicker.vue'), 'utf8')
  assert.ok(!src.includes('beijingToday'), 'DatePicker must not hardcode beijingToday')
  assert.ok(!src.includes('8 * 3_600_000'), 'DatePicker must not hardcode UTC+8 offset')
  assert.ok(src.includes('localToday') && src.includes('refreshToday'), 'DatePicker should dynamically refresh localToday')
})

test('[UI-P3-2] resolveLocale guards prototype pollution keys and preserves nested sibling keys', () => {
  const malicious = JSON.parse('{"__proto__":{"polluted":"yes"},"constructor":{"bad":1},"prototype":{"bad":2},"digest":{"stages":{"queued":"Waiting"}}}')
  const merged = resolveLocale(malicious)
  assert.equal(({}).polluted, undefined)
  assert.equal(merged.polluted, undefined)
  assert.equal(merged.digest.stages.queued, 'Waiting')
  assert.equal(merged.digest.stages.collecting, '正在采集记录', 'nested merge must preserve sibling keys')
})
