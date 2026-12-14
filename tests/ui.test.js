import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { confirmDialog, promptDialog, confirmState, settleConfirm } from '../utils/confirm.js'
import { dismissToast, toast, toasts } from '../utils/toast.js'
import { clearViewCache, getCached, removeCached, setCachePrefix, setCacheScope, setCached } from '../utils/viewCache.js'
import { collectIconNames } from '../scripts/icon-utils.mjs'
import { applyTheme } from '../utils/theme.js'
import { readSharedPref, writeSharedPref } from '../utils/prefs.js'

test('confirmDialog resolves true/false and cancels prior pending prompt', async () => {
  const first = confirmDialog({ title: '确认操作', message: '删除吗？', confirmText: '删除', danger: true })
  assert.equal(confirmState.open, true)
  assert.equal(confirmState.title, '确认操作')
  assert.equal(confirmState.danger, true)

  const second = confirmDialog('第二条确认')
  assert.equal(await first, false)
  assert.equal(confirmState.open, true)
  assert.equal(confirmState.message, '第二条确认')

  settleConfirm(true)
  assert.equal(await second, true)
  assert.equal(confirmState.open, false)
})

test('promptDialog resolves text or null and enforces required flag', async () => {
  const p1 = promptDialog({ title: '退回原因', message: '请说明问题', defaultValue: '初始值', required: true })
  assert.equal(confirmState.open, true)
  assert.equal(confirmState.mode, 'prompt')
  assert.equal(confirmState.inputValue, '初始值')

  // Required prompt ignores empty submission
  confirmState.inputValue = '   '
  settleConfirm(true)
  assert.equal(confirmState.open, true)

  confirmState.inputValue = '邀请已过期'
  settleConfirm(true)
  assert.equal(await p1, '邀请已过期')
  assert.equal(confirmState.open, false)

  const p2 = promptDialog('补充原因', '默认')
  settleConfirm(false)
  assert.equal(await p2, null)
})

test('toast queues messages, supports options/action, and dismisses cleanly', () => {
  toasts.splice(0, toasts.length)
  const id1 = toast('保存成功', 'success', 0)
  const id2 = toast('已撤销', { type: 'info', duration: 0, action: { label: '重试', run: () => {} } })
  assert.equal(toasts.length, 2)
  assert.equal(toasts[0].type, 'success')
  assert.equal(toasts[1].action.label, '重试')
  dismissToast(id1)
  dismissToast(id2)
  assert.equal(toasts.length, 0)
})

test('viewCache scopes entries per user, supports custom prefix, expires by TTL, and clears', () => {
  const storeMap = new Map()
  globalThis.sessionStorage = {
    get length() { return storeMap.size },
    key(i) { return [...storeMap.keys()][i] ?? null },
    getItem(k) { return storeMap.has(k) ? storeMap.get(k) : null },
    setItem(k, v) { storeMap.set(k, String(v)) },
    removeItem(k) { storeMap.delete(k) },
  }

  setCachePrefix('test_vc')
  setCacheScope('')
  setCached('board', { projects: [1] })
  assert.equal(getCached('board'), null)

  setCacheScope('user_a')
  setCached('board', { projects: ['alpha'] })
  assert.deepEqual(getCached('board'), { projects: ['alpha'] })
  assert.ok([...storeMap.keys()].every((k) => k.startsWith('test_vc:')))

  setCacheScope('user_b')
  assert.equal(getCached('board'), null)
  setCached('board', { projects: ['beta'] })
  assert.deepEqual(getCached('board'), { projects: ['beta'] })

  assert.equal(getCached('board', -1), null)

  setCached('k1', { ok: true })
  removeCached('k1')
  assert.equal(getCached('k1'), null)

  setCached('k2', { ok: true })
  clearViewCache()
  assert.equal(getCached('k2'), null)
  assert.equal(storeMap.size, 0)

  delete globalThis.sessionStorage
})

test('realtime only reports connected after every subscribed join succeeds', async () => {
  class FakeSocket {
    static OPEN = 1
    static instance
    constructor() { this.readyState = 0; this.sent = []; FakeSocket.instance = this }
    send(text) { this.sent.push(JSON.parse(text)) }
    open() { this.readyState = 1; this.onopen() }
    reply(msg, status) { this.onmessage({ data: JSON.stringify({ topic: msg.topic, event: 'phx_reply', ref: msg.ref, payload: { status } }) }) }
  }

  globalThis.WebSocket = FakeSocket
  const oldTimeout = globalThis.setTimeout
  const oldInterval = globalThis.setInterval
  globalThis.setTimeout = () => 1
  globalThis.setInterval = () => 1
  try {
    const rt = await import('../utils/realtime.js')
    rt.startRealtime({ url: 'https://example.test', key: 'key' })
    const offA = rt.subscribe('a', () => {})
    const offB = rt.subscribe('b', () => {})
    const socket = FakeSocket.instance
    socket.open()
    assert.equal(rt.connected.value, false)
    socket.reply(socket.sent[0], 'ok')
    assert.equal(rt.connected.value, false)
    socket.reply(socket.sent[1], 'ok')
    assert.equal(rt.connected.value, true)
    socket.onmessage({ data: JSON.stringify({ topic: 'realtime:a', event: 'phx_error' }) })
    assert.equal(rt.connected.value, false)
    offA()
    offB()
    socket.onclose()
    rt.stopRealtime()
  } finally {
    globalThis.setTimeout = oldTimeout
    globalThis.setInterval = oldInterval
  }
})

test('collectIconNames scans consumer source and automatically includes @goldeneggs/ui component icons', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ge-ui-icons-'))
  try {
    fs.mkdirSync(path.join(tmp, 'src'), { recursive: true })
    fs.writeFileSync(
      path.join(tmp, 'src', 'App.vue'),
      `<template><span class="ms">dashboard</span><span class="ms">{{ dark ? 'light_mode' : 'dark_mode' }}</span><EmptyState icon="folder_open" /><LoginScreen :action-icon="ok ? 'verified' : 'login'" /></template>`,
    )
    const icons = collectIconNames({ root: tmp })
    for (const expected of [
      'dashboard',
      'light_mode',
      'dark_mode',
      'unfold_more',
      'calendar_month',
      'arrow_outward',
      'close',
      'left_panel_open',
      'left_panel_close',
      'logout',
      'login',
      'arrow_back',
      'inbox',
      'notifications',
      'notifications_none',
      'draw',
      'done',
      'visibility',
      'visibility_off',
      'delete_sweep',
      'folder_open',
      'verified',
    ]) {
      assert.ok(icons.includes(expected), `expected icon ${expected}`)
    }
    assert.ok(!icons.includes('dark'), 'comparison operand must not be parsed as icon')
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('applyTheme normalizes and writes dataset.theme safely', () => {
  const prevDoc = globalThis.document
  globalThis.document = { documentElement: { dataset: {} } }
  try {
    applyTheme('dark')
    assert.equal(globalThis.document.documentElement.dataset.theme, 'dark')
    applyTheme('light')
    assert.equal(globalThis.document.documentElement.dataset.theme, 'light')
    applyTheme('unexpected')
    assert.equal(globalThis.document.documentElement.dataset.theme, 'light')
  } finally {
    globalThis.document = prevDoc
  }
})

test('shared prefs prefer cookie over localStorage and serialize optional cookieDomain', () => {
  const prevDoc = globalThis.document
  const prevStorage = globalThis.localStorage
  const store = new Map()
  const writes = []
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  }
  globalThis.document = {
    _cookie: '',
    get cookie() { return this._cookie },
    set cookie(v) {
      writes.push(v)
      const [pair] = String(v).split(';')
      this._cookie = pair
    },
  }
  try {
    writeSharedPref('ge-ui-theme', 'dark', { cookieName: 'ge_theme', cookieDomain: '.example.test' })
    assert.equal(store.get('ge-ui-theme'), 'dark')
    assert.ok(writes[0].includes('Domain=.example.test'))
    assert.equal(readSharedPref('ge-ui-theme', 'ge_theme'), 'dark')
    store.set('ge-ui-theme', 'light')
    assert.equal(readSharedPref('ge-ui-theme', 'ge_theme'), 'dark', 'shared cookie should override localStorage')
  } finally {
    globalThis.document = prevDoc
    globalThis.localStorage = prevStorage
  }
})

test('AppShell defaults to collapsed sidebar', () => {
  const src = fs.readFileSync(new URL('../components/AppShell.vue', import.meta.url), 'utf8')
  assert.match(src, /defaultCollapsed:\s*\{\s*type:\s*Boolean,\s*default:\s*true\s*\}/)
})

test('AccessDeniedScreen and PlatformSwitcherDialog expose permission-aware props and icons', () => {
  const deny = fs.readFileSync(new URL('../components/AccessDeniedScreen.vue', import.meta.url), 'utf8')
  const switcher = fs.readFileSync(new URL('../components/PlatformSwitcherDialog.vue', import.meta.url), 'utf8')
  assert.match(deny, /accountUrl/)
  assert.match(switcher, /accountItem/)
  assert.match(switcher, /item\.disabled/)
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ge-ui-v05-'))
  try {
    fs.mkdirSync(path.join(tmp, 'src'), { recursive: true })
    fs.writeFileSync(path.join(tmp, 'src', 'App.vue'), '<template><span class="ms">dashboard</span></template>')
    const icons = collectIconNames({ root: tmp })
    assert.ok(icons.includes('lock'))
    assert.ok(icons.includes('manage_accounts'))
    assert.ok(icons.includes('expand_more'))
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('AppShell uses UserMenu dropdown instead of direct one-click logout', () => {
  const shell = fs.readFileSync(new URL('../components/AppShell.vue', import.meta.url), 'utf8')
  const menu = fs.readFileSync(new URL('../components/UserMenu.vue', import.meta.url), 'utf8')
  assert.match(shell, /<UserMenu\b/)
  assert.match(shell, /accountUrl/)
  assert.match(menu, /role="menu"/)
  assert.match(menu, /accountExternal/)
  assert.match(menu, /manage_accounts/)
})

test('AppShell collapsed rail uses single-layer full-tile hover matching hit area and .ms enforces 1em containment', () => {
  const shell = fs.readFileSync(new URL('../components/AppShell.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  assert.doesNotMatch(shell, /\.ge-shell\.is-collapsed\s+\.ge-nav-item:hover\s+\.ge-nav-ico-wrap/)
  assert.match(shell, /\.ge-shell\.is-collapsed\s+\.ge-nav-item:hover\s*\{\s*background:\s*var\(--ss-hover\)/)
  assert.match(base, /\.ms\s*\{[\s\S]*width:\s*1em;[\s\S]*height:\s*1em;[\s\S]*overflow:\s*hidden;/)
})
