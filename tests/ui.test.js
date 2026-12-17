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
import { formatRelativeTime, useNotificationCenter } from '../utils/notifications.js'
import { buildPageNumbers, paginateItems } from '../utils/pagination.js'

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

test('AppShell collapsed rail locks icon axis (zero X/Y jump), matches full-tile hover, and .ms enforces 1em containment', () => {
  const shell = fs.readFileSync(new URL('../components/AppShell.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  assert.doesNotMatch(shell, /\.ge-shell\.is-collapsed\s+\.ge-nav-item:hover\s+\.ge-nav-ico-wrap/)
  assert.match(shell, /\.ge-shell\.is-collapsed\s+\.ge-nav-item:hover\s*\{\s*background:\s*var\(--ss-hover\)/)
  // Fixed icon slot + fixed row height: never flip to flex-direction:column or height:auto on collapse
  assert.match(shell, /--ge-row-h:\s*40px;/)
  assert.match(shell, /--ge-ico-slot:\s*44px;/)
  assert.doesNotMatch(shell, /\.ge-shell\.is-collapsed\s+\.ge-nav-item\s*\{[\s\S]*?flex-direction:\s*column/)
  assert.doesNotMatch(shell, /\.ge-shell\.is-collapsed\s+\.ge-nav-item\s*\{[\s\S]*?height:\s*auto/)
  assert.match(base, /\.ms\s*\{[\s\S]*width:\s*1em;[\s\S]*height:\s*1em;[\s\S]*overflow:\s*hidden;/)
  assert.match(base, /\.ge-view-enter-active\s*\{/)
})

test('shared primitives export PageTransition, BootScreen, MemberRolesDialog, CollapsePanel, and AnnotateControls shortcut support', () => {
  const idx = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  const annot = fs.readFileSync(new URL('../components/AnnotateControls.vue', import.meta.url), 'utf8')
  const shell = fs.readFileSync(new URL('../components/AppShell.vue', import.meta.url), 'utf8')
  const ph = fs.readFileSync(new URL('../components/PageHeader.vue', import.meta.url), 'utf8')
  for (const name of ['PageTransition', 'BootScreen', 'MemberRolesDialog', 'CollapsePanel', 'CommandPalette', 'SegmentedTabs', 'FilterChips', 'SearchInput', 'FilterBar']) {
    assert.match(idx, new RegExp(`export\\s*\\{\\s*default\\s+as\\s+${name}\\s*\\}`))
  }
  const seg = fs.readFileSync(new URL('../components/SegmentedTabs.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  assert.match(seg, /label:\s*\{\s*type:\s*String/)
  assert.match(seg, /scrollable:\s*\{\s*type:\s*Boolean/)
  assert.match(base, /\.m3-table-wrap\s*\{/)
  assert.match(base, /\.m3-kpi-grid\s*\{/)
  assert.match(annot, /shortcut:\s*\{\s*type:\s*Boolean/)
  assert.match(shell, /showSearch:\s*\{\s*type:\s*Boolean/)
  assert.match(ph, /<slot name="subtitle">/)
})

test('formatRelativeTime and useNotificationCenter handle tabs, optimistic read, and markAll', async () => {
  const now = Date.UTC(2026, 11, 15, 10, 0, 0)
  assert.equal(formatRelativeTime(now - 10_000, now), '刚刚')
  assert.equal(formatRelativeTime(now - 5 * 60_000, now), '5 分钟前')
  assert.equal(formatRelativeTime(now - 2 * 3600_000, now), '2 小时前')
  assert.equal(formatRelativeTime(now - 3 * 86400_000, now), '12月12日')

  const marked = []
  let markedAllSource = 'unset'
  const nc = useNotificationCenter({
    fetchList: async () => ({
      items: [
        { id: 'n1', source: 'rd', title: '节点审核', body: '请处理', level: 'action', created_at: new Date(now - 60_000).toISOString(), read_at: null },
        { id: 'n2', source: 'oa', title: '日报完成', body: '', created_at: new Date(now - 60_000).toISOString(), read_at: '2026-12-15T00:00:00Z' },
      ],
      unread: 1,
      unreadBySource: { rd: 1, oa: 0 },
    }),
    markOne: async (n) => { marked.push(n.id) },
    markAll: async (src) => { markedAllSource = src },
    sources: [
      { key: 'rd', label: '科研', fullLabel: '科研平台', tone: 'info' },
      { key: 'oa', label: '工作台', fullLabel: '金蛋工作台' },
    ],
    currentSource: 'oa',
    enableDesktopPush: false,
  })

  await nc.load()
  assert.equal(nc.tab.value, 'all')
  assert.equal(nc.unread.value, 1)
  assert.equal(nc.tabs.value.length, 3)
  assert.equal(nc.displayItems.value.length, 2)
  assert.equal(nc.displayItems.value[0].external, true)
  assert.equal(nc.displayItems.value[0].sourceTag, '科研')
  assert.equal(nc.displayItems.value[1].external, false)

  await nc.markRead(nc.displayItems.value[0])
  assert.deepEqual(marked, ['n1'])
  assert.equal(nc.unread.value, 0)

  nc.tab.value = 'rd'
  assert.equal(nc.emptyText.value, '暂无科研平台通知')
  await nc.markAll()
  assert.equal(markedAllSource, 'rd')
})

test('paginateItems and buildPageNumbers handle bounds, empty lists, and ellipsis cleanly', () => {
  const empty = paginateItems([], 3, 20)
  assert.deepEqual(empty, { page: 1, pageSize: 20, total: 0, totalPages: 1, start: 0, end: 0, slice: [] })

  const items = Array.from({ length: 45 }, (_, i) => i + 1)
  const p2 = paginateItems(items, 2, 20)
  assert.equal(p2.page, 2)
  assert.equal(p2.totalPages, 3)
  assert.equal(p2.start, 21)
  assert.equal(p2.end, 40)
  assert.equal(p2.slice.length, 20)
  assert.equal(p2.slice[0], 21)

  const clamped = paginateItems(items, 99, 20)
  assert.equal(clamped.page, 3)
  assert.equal(clamped.start, 41)
  assert.equal(clamped.end, 45)
  assert.deepEqual(clamped.slice, [41, 42, 43, 44, 45])

  assert.deepEqual(buildPageNumbers(1, 5), [1, 2, 3, 4, 5])
  assert.deepEqual(buildPageNumbers(2, 12), [1, 2, 3, 4, '…', 12])
  assert.deepEqual(buildPageNumbers(6, 12), [1, '…', 5, 6, 7, '…', 12])
  assert.deepEqual(buildPageNumbers(11, 12), [1, '…', 9, 10, 11, 12])
})

test('exports M3Switch, MemberTable, and SegmentedTabs prevents full-width flex stretch', () => {
  const idx = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  const seg = fs.readFileSync(new URL('../components/SegmentedTabs.vue', import.meta.url), 'utf8')
  const sw = fs.readFileSync(new URL('../components/M3Switch.vue', import.meta.url), 'utf8')
  const mt = fs.readFileSync(new URL('../components/MemberTable.vue', import.meta.url), 'utf8')
  assert.match(idx, /export\s*\{\s*default\s+as\s+M3Switch\s*\}/)
  assert.match(idx, /export\s*\{\s*default\s+as\s+MemberTable\s*\}/)
  assert.match(seg, /align-self:\s*flex-start;/)
  assert.match(seg, /width:\s*fit-content;/)
  assert.match(sw, /role="switch"/)
  assert.match(mt, /paginateItems/)
  assert.match(mt, /selectable:\s*\{\s*type:\s*Boolean/)
  assert.match(mt, /name="bulk-actions"/)
  assert.match(mt, /hasLeftFilters/)
})

test('embedded inputs suppress inner focus ring and active controls prevent hover washout', () => {
  const search = fs.readFileSync(new URL('../components/SearchInput.vue', import.meta.url), 'utf8')
  const cmd = fs.readFileSync(new URL('../components/CommandPalette.vue', import.meta.url), 'utf8')
  const chips = fs.readFileSync(new URL('../components/FilterChips.vue', import.meta.url), 'utf8')
  const seg = fs.readFileSync(new URL('../components/SegmentedTabs.vue', import.meta.url), 'utf8')
  const dp = fs.readFileSync(new URL('../components/M3DatePicker.vue', import.meta.url), 'utf8')
  const mt = fs.readFileSync(new URL('../components/MemberTable.vue', import.meta.url), 'utf8')
  assert.match(search, /\.ge-search-in:focus-visible\s*\{[^}]*box-shadow:\s*none/)
  assert.match(cmd, /\.ge-cmd-input:focus-visible\s*\{[^}]*box-shadow:\s*none/)
  assert.match(chips, /\.ge-chip:hover:not\(:disabled\):not\(\.active\)/)
  assert.match(seg, /\.ge-seg-btn:hover:not\(:disabled\):not\(\.disabled\):not\(\.active\)/)
  assert.match(dp, /\.m3d-day:hover:not\(:disabled\):not\(\.selected\)/)
  assert.match(mt, /\.ge-pg-btn:hover:not\(:disabled\):not\(\.active\)/)
})

test('PageTransition uses enter-only flicker-free transition without out-in blank leave gap', () => {
  const pt = fs.readFileSync(new URL('../components/PageTransition.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  assert.doesNotMatch(pt, /mode="out-in"/)
  assert.match(pt, /leave:\s*0/)
  assert.match(base, /\.ge-view-leave-active\s*\{[^}]*display:\s*none\s*!important/)
  assert.doesNotMatch(base, /\.ge-view-enter-from\s*\{[^}]*opacity:\s*0;/)
})

test('exports unified detail-page, sidebar, repo chip, underline tabs, and settings section primitives', () => {
  const idx = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const dts = fs.readFileSync(new URL('../types/index.d.ts', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')

  const names = [
    'BackBar',
    'DetailHero',
    'StageRail',
    'PriorityCard',
    'RepoChip',
    'UnderlineTabs',
    'TwoColumnLayout',
    'AsideCard',
    'CompactMemberList',
    'SettingsSection',
  ]
  for (const name of names) {
    assert.ok(fs.existsSync(new URL(`../components/${name}.vue`, import.meta.url)), `missing ${name}.vue`)
    assert.match(idx, new RegExp(`export\\s*\\{\\s*default\\s+as\\s+${name}\\s*\\}`))
    assert.equal(pkg.exports[`./components/${name}.vue`], `./components/${name}.vue`)
    assert.match(dts, new RegExp(`export const ${name}:`))
  }
  assert.match(base, /\.m3-page-stack > nav\.ge-utabs\s*\{[^}]*margin-bottom:\s*-6px/)
  assert.match(base, /\.mono\s*\{[^}]*font-family:\s*var\(--ss-mono\)/)
  assert.match(base, /\.ge-aside-flat\s*\{/)
  assert.match(base, /\.ge-focus-pulse\s*\{/)
  assert.match(base, /\.m3-btn\.danger-filled\s*\{/)

  const hero = fs.readFileSync(new URL('../components/DetailHero.vue', import.meta.url), 'utf8')
  assert.ok(hero.includes('ge-dh-flat') && hero.includes('<StageRail'), 'DetailHero supports flat variant and StageRail')
  const utabs = fs.readFileSync(new URL('../components/UnderlineTabs.vue', import.meta.url), 'utf8')
  assert.ok(utabs.includes('<slot name="actions"') && utabs.includes('hideIcons'), 'UnderlineTabs supports #actions slot and hideIcons')
  const pc = fs.readFileSync(new URL('../components/PriorityCard.vue', import.meta.url), 'utf8')
  assert.ok(pc.includes('is-alert') && pc.includes('is-info') && pc.includes('danger-filled'), 'PriorityCard supports monochrome default, alert, and info tones')

  const repoChip = fs.readFileSync(new URL('../components/RepoChip.vue', import.meta.url), 'utf8')
  assert.match(repoChip, /\.ge-repo-link\s*\{[^}]*font-family:\s*var\(--ss-mono\);[^}]*font-size:\s*12px/)

  const shell = fs.readFileSync(new URL('../components/AppShell.vue', import.meta.url), 'utf8')
  assert.match(shell, /\.ge-tb-app\s*\{[^}]*margin:\s*0 -6px;[^}]*line-height:\s*28px/)
  assert.match(shell, /\.ge-tb-sep\s*\{[^}]*line-height:\s*28px/)
  assert.match(shell, /\.ge-tb-title\s*\{[^}]*line-height:\s*28px;[^}]*font-size:\s*14px/)
})

test('AppShell topbar brand navigates home instead of switching platform and renders multi-level breadcrumbs', () => {
  const shell = fs.readFileSync(new URL('../components/AppShell.vue', import.meta.url), 'utf8')
  assert.match(shell, /breadcrumbs:\s*\{\s*type:\s*Array,\s*default:\s*null\s*\}/)
  assert.match(shell, /homeHref:\s*\{\s*type:\s*String,\s*default:\s*''\s*\}/)
  assert.match(shell, /'go-home'/)
  assert.match(shell, /'breadcrumb-click'/)
  assert.match(shell, /<nav class="ge-tb-crumbs" aria-label="面包屑导航">/)
  assert.match(shell, /class="ge-tb-crumb"/)
  assert.match(shell, /aria-current="page"/)
  // Topbar root brand must go home, never switch platform (platform switcher lives on sidebar & mobile brand)
  const topbarBlock = shell.slice(shell.indexOf('<slot name="topbar-left">'), shell.indexOf('</slot>', shell.indexOf('<slot name="topbar-left">')))
  assert.doesNotMatch(topbarBlock, /switch-platform/)
  assert.match(topbarBlock, /onGoHome/)
  // Sidebar & mobile brand switcher remain intact
  assert.match(shell, /class="ge-brand-btn"[\s\S]*?emit\('switch-platform'\)/)
  assert.match(shell, /class="ge-mobile-brand"[\s\S]*?emit\('switch-platform'\)/)
})

test('filter bar sm controls lock to unified 32px height and base.css provides shared .ge-pj-* list classes', () => {
  const chips = fs.readFileSync(new URL('../components/FilterChips.vue', import.meta.url), 'utf8')
  const sel = fs.readFileSync(new URL('../components/M3Select.vue', import.meta.url), 'utf8')
  const dp = fs.readFileSync(new URL('../components/M3DatePicker.vue', import.meta.url), 'utf8')
  const seg = fs.readFileSync(new URL('../components/SegmentedTabs.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  assert.doesNotMatch(chips, /padding-bottom:\s*1px/)
  assert.match(chips, /\.ge-chip\s*\{[\s\S]*?height:\s*32px;/)
  assert.doesNotMatch(chips, /\.ge-chip\.active\s*\{[^}]*font-weight:/)
  const fbar = fs.readFileSync(new URL('../components/FilterBar.vue', import.meta.url), 'utf8')
  assert.match(fbar, /\.ge-fbar-sub\s*\{[^}]*min-height:\s*32px;/)
  assert.match(sel, /\.m3s-trigger\.sz-sm\s*\{[^}]*height:\s*32px;/)
  assert.match(dp, /\.m3d-trigger\.sz-sm\s*\{[^}]*height:\s*32px;/)
  assert.match(seg, /\.ge-seg\.size-sm\s+\.ge-seg-btn\s*\{[^}]*height:\s*28px;/)
  assert.match(base, /\.m3-page-stack\s+\.ge-fbar\s*\{[^}]*margin-bottom:\s*0/)
  assert.match(base, /\.ge-pj-list\s*\{/)
  assert.match(base, /\.ge-pj-row\s*\{/)
})

test('SettingsLayout exports full-width borderless divider layout with mobile drill-in and shared .ge-st-* primitives', () => {
  const layout = fs.readFileSync(new URL('../components/SettingsLayout.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  const entry = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

  assert.match(entry, /export \{ default as SettingsLayout \} from '\.\/components\/SettingsLayout\.vue'/)
  assert.equal(pkg.exports['./components/SettingsLayout.vue'], './components/SettingsLayout.vue')
  assert.match(layout, /grid-template-columns:\s*var\(--ge-st-nav-w,\s*200px\)\s+minmax\(0,\s*1fr\)/)
  assert.match(layout, /\.ge-st-pane\s*\{[\s\S]*?width:\s*100%[\s\S]*?border-left:\s*1px solid var\(--ss-line\)/)
  assert.doesNotMatch(layout, /max-width:\s*760px/)
  assert.match(layout, /ge-st-mobile-list/)
  assert.match(layout, /ge-st-mobile-back/)
  assert.match(base, /\.ge-st-panel\s*\{/)
  assert.match(base, /\.ge-st-head\s*\{/)
  assert.match(base, /\.ge-st-repo-bar\s*\{/)
  assert.match(base, /\.ge-st-footer\s*\{/)
  assert.match(base, /\.ge-st-danger-zone\s*\{/)
})

test('InlineBanner, MetricStrip, ConflictResolver and base.css stack/legend/copy-pill primitives are exported and zero-business-coupled', () => {
  const banner = fs.readFileSync(new URL('../components/InlineBanner.vue', import.meta.url), 'utf8')
  const strip = fs.readFileSync(new URL('../components/MetricStrip.vue', import.meta.url), 'utf8')
  const conflict = fs.readFileSync(new URL('../components/ConflictResolver.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  const tokens = fs.readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8')
  const entry = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

  for (const name of ['InlineBanner', 'MetricStrip', 'ConflictResolver']) {
    assert.match(entry, new RegExp(`export \\{ default as ${name} \\} from '\\./components/${name}\\.vue'`))
    assert.equal(pkg.exports[`./components/${name}.vue`], `./components/${name}.vue`)
  }
  assert.match(banner, /tone-info/)
  assert.match(banner, /tone-error/)
  assert.match(strip, /--ge-metric-cols/)
  assert.match(strip, /is-borderless/)
  assert.match(conflict, /emit\('resolve',\s*item\.key,\s*'server'\)/)
  assert.match(conflict, /emit\('resolve',\s*item\.key,\s*'local'\)/)
  assert.match(base, /\.m3-page-stack > \.ge-utabs-bar/)
  assert.match(base, /\.m3-page-stack\.compact/)
  assert.match(base, /\.ge-legend-bar\s*\{/)
  assert.match(base, /\.ge-copy-pill\s*\{/)
  assert.equal((tokens.match(/--md-sys-color-info:/g) || []).length, 3, 'light, data-theme=dark, and prefers-color-scheme=dark all define --md-sys-color-info')
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ge-ui-v0912-'))
  try {
    fs.mkdirSync(path.join(tmp, 'src'), { recursive: true })
    fs.writeFileSync(path.join(tmp, 'src', 'App.vue'), '<template><span class="ms">dashboard</span></template>')
    const icons = collectIconNames({ root: tmp })
    for (const ic of ['info', 'check_circle', 'warning', 'error']) {
      assert.ok(icons.includes(ic), `InlineBanner default icon "${ic}" must be auto-discovered by collectIconNames`)
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})
