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
import { zhCN, enUS, resolveLocale } from '../utils/locale.js'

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

test('toast queues info/success/warning/error messages, supports options/action, normalizes unknown type, and dismisses cleanly', () => {
  toasts.splice(0, toasts.length)
  const id1 = toast('保存成功', 'success', 0)
  const id2 = toast('注意检查配置', 'warning', 0)
  const id3 = toast('已撤销', { type: 'info', duration: 0, action: { label: '重试', run: () => {} } })
  const id4 = toast('未知类型降级', 'unknown-type', 0)
  assert.equal(toasts.length, 4)
  assert.equal(toasts[0].type, 'success')
  assert.equal(toasts[1].type, 'warning')
  assert.equal(toasts[1].message, '注意检查配置')
  assert.equal(toasts[2].action.label, '重试')
  assert.equal(toasts[3].type, 'info')
  dismissToast(id1)
  dismissToast(id2)
  dismissToast(id3)
  dismissToast(id4)
  assert.equal(toasts.length, 0)
})

test('locale utilities support zhCN, enUS, resolveLocale merging, and bilingual formatRelativeTime', () => {
  assert.equal(zhCN.code, 'zh-CN')
  assert.equal(enUS.code, 'en-US')
  assert.equal(resolveLocale(), zhCN)
  assert.equal(resolveLocale('zh'), zhCN)
  assert.equal(resolveLocale('zh-CN'), zhCN)
  assert.equal(resolveLocale('en'), enUS)
  assert.equal(resolveLocale('en-US'), enUS)

  const custom = resolveLocale({ common: { empty: '暂无记录' }, pagination: { prev: '上一页按钮' } })
  assert.equal(custom.code, 'zh-CN')
  assert.equal(custom.common.empty, '暂无记录')
  assert.equal(custom.common.close, zhCN.common.close)
  assert.equal(custom.pagination.prev, '上一页按钮')
  assert.equal(custom.pagination.next, zhCN.pagination.next)

  const now = Date.UTC(2026, 11, 15, 10, 0, 0)
  assert.equal(formatRelativeTime(now - 10_000, now, 'zh-CN'), '刚刚')
  assert.equal(formatRelativeTime(now - 5 * 60_000, now, 'zh-CN'), '5 分钟前')
  assert.equal(formatRelativeTime(now - 2 * 3600_000, now, 'zh-CN'), '2 小时前')
  assert.equal(formatRelativeTime(now - 3 * 86400_000, now, 'zh-CN'), '12月12日')

  assert.equal(formatRelativeTime(now - 10_000, now, 'en-US'), 'Just now')
  assert.equal(formatRelativeTime(now - 5 * 60_000, now, 'en-US'), '5m ago')
  assert.equal(formatRelativeTime(now - 2 * 3600_000, now, 'en-US'), '2h ago')
  assert.equal(formatRelativeTime(now - 3 * 86400_000, now, 'en-US'), '12/12')
  assert.equal(formatRelativeTime(now - 5 * 60_000, now, enUS), '5m ago')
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
      'check',
      'remove',
      'info',
      'check_circle',
      'warning',
      'error',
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

test('CSS cascade layers declare @layer ge.tokens, ge.reset, ge.base, ge.patterns cleanly across style entrypoints', () => {
  const indexCss = fs.readFileSync(new URL('../styles/index.css', import.meta.url), 'utf8')
  const tokensCss = fs.readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8')
  const resetCss = fs.readFileSync(new URL('../styles/reset.css', import.meta.url), 'utf8')
  const baseCss = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  const patternsCss = fs.readFileSync(new URL('../styles/patterns.css', import.meta.url), 'utf8')

  assert.match(indexCss, /@layer\s+ge\.tokens,\s*ge\.reset,\s*ge\.base,\s*ge\.patterns;/)
  assert.match(tokensCss, /@layer\s+ge\.tokens\s*\{/)
  assert.match(resetCss, /@layer\s+ge\.reset\s*\{/)
  assert.match(baseCss, /@layer\s+ge\.base\s*\{/)
  assert.match(patternsCss, /@layer\s+ge\.patterns\s*\{/)
  assert.match(resetCss, /:where\(html,\s*body\)/, 'reset.css must keep zero-specificity :where() selectors')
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
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ge-ui-v10-'))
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
  assert.match(shell, /\.ge-shell\.is-collapsed\s+\.ge-nav-item:hover\s*\{\s*background:\s*var\(--ge-hover\)/)
  // Fixed icon slot + fixed row height: never flip to flex-direction:column or height:auto on collapse
  assert.match(shell, /--ge-row-h:\s*40px;/)
  assert.match(shell, /--ge-ico-slot:\s*44px;/)
  assert.doesNotMatch(shell, /\.ge-shell\.is-collapsed\s+\.ge-nav-item\s*\{[\s\S]*?flex-direction:\s*column/)
  assert.doesNotMatch(shell, /\.ge-shell\.is-collapsed\s+\.ge-nav-item\s*\{[\s\S]*?height:\s*auto/)
  assert.match(base, /\.ms\s*\{[\s\S]*width:\s*1em;[\s\S]*height:\s*1em;[\s\S]*overflow:\s*hidden;/)
  assert.match(base, /\.ge-view-enter-active\s*\{/)
})

test('v1.0.0 barrel exports new base primitives, overlays, data components, and removes deprecated/app-specific exports', () => {
  const idx = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  const shell = fs.readFileSync(new URL('../components/AppShell.vue', import.meta.url), 'utf8')
  const ph = fs.readFileSync(new URL('../components/PageHeader.vue', import.meta.url), 'utf8')
  const seg = fs.readFileSync(new URL('../components/SegmentedTabs.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')

  for (const name of [
    'Avatar',
    'Button',
    'Checkbox',
    'ConfigProvider',
    'FormField',
    'Input',
    'Skeleton',
    'Switch',
    'Textarea',
    'Select',
    'DatePicker',
    'TimePicker',
    'Dialog',
    'Popover',
    'Tooltip',
    'DropdownMenu',
    'Pagination',
    'DataTable',
    'DigestCard',
    'DigestPanel',
    'PageTransition',
    'BootScreen',
    'CollapsePanel',
    'CommandPalette',
    'SegmentedTabs',
    'FilterChips',
    'SearchInput',
    'FilterBar',
  ]) {
    assert.match(idx, new RegExp(`export\\s*\\{\\s*default\\s+as\\s+${name}\\s*\\}`))
  }

  for (const removed of [
    'M3Select',
    'M3DatePicker',
    'M3TimePicker',
    'M3Switch',
    'M3Dialog',
    'ProjectDailyPanel',
    'ProjectReportCard',
    'MemberRolesDialog',
    'RepoChip',
    'AsideCard',
    'SettingsSection',
    'AnnotateControls',
  ]) {
    assert.doesNotMatch(idx, new RegExp(`\\b${removed}\\b`), `removed symbol ${removed} must not be exported in v1.0.0`)
  }
  assert.ok(!fs.existsSync(new URL('../utils/realtime.js', import.meta.url)), 'realtime.js should be removed from @goldeneggs/ui')

  assert.match(seg, /label:\s*\{\s*type:\s*String/)
  assert.match(seg, /scrollable:\s*\{\s*type:\s*Boolean/)
  assert.match(base, /\.ge-table-wrap\s*\{/)
  assert.match(shell, /showSearch:\s*\{\s*type:\s*Boolean/)
  assert.match(ph, /<slot name="subtitle">/)
})

test('useNotificationCenter handles tabs, optimistic read, markAll, and locale support', async () => {
  const now = Date.UTC(2026, 11, 15, 10, 0, 0)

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
      { key: 'oa', label: '工作台', fullLabel: '办公工作台' },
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

  // English locale check
  const ncEn = useNotificationCenter({
    fetchList: async () => ({ items: [], unread: 0, unreadBySource: {} }),
    sources: [{ key: 'core', label: 'Core', fullLabel: 'Core Workspace' }],
    locale: 'en-US',
    enableDesktopPush: false,
  })
  await ncEn.load()
  assert.equal(ncEn.tabs.value[0].label, 'All')
  assert.equal(ncEn.emptyText.value, 'No notifications')
  ncEn.tab.value = 'core'
  assert.equal(ncEn.emptyText.value, 'No Core Workspace notifications')

  // splitByLevel mode: action tab shows ONLY active (unread & unresolved) action/warning items;
  // read/resolved historical actions move to info tab without screaming red action tags.
  let markedLevelGroup = ''
  const ncSplit = useNotificationCenter({
    splitByLevel: true,
    fetchList: async () => ({
      items: [
        { id: 'a1', source: 'rd', title: '待审核版本', body: '', level: 'action', created_at: new Date(now - 60_000).toISOString(), read_at: null, resolved_at: null },
        { id: 'w1', source: 'mini', title: '同步告警', body: '', level: 'warning', created_at: new Date(now - 60_000).toISOString(), read_at: null, resolved_at: null },
        { id: 'a_done', source: 'mini', title: '已审核历史提审', body: '', level: 'action', created_at: new Date(now - 120_000).toISOString(), read_at: new Date(now - 90_000).toISOString(), resolved_at: new Date(now - 90_000).toISOString() },
        { id: 'a_read', source: 'mini', title: '已读历史审批', body: '', level: 'action', created_at: new Date(now - 180_000).toISOString(), read_at: new Date(now - 120_000).toISOString(), resolved_at: null },
        { id: 'i1', source: 'mini', title: '审核已通过', body: '', level: 'info', created_at: new Date(now - 60_000).toISOString(), read_at: null, resolved_at: null },
      ],
      actionUnread: 2,
      infoUnread: 1,
    }),
    markOne: async () => {},
    markAll: async (group) => { markedLevelGroup = group },
    sources: [
      { key: 'rd', label: '科研', tone: 'info' },
      { key: 'mini', label: '小游戏' },
    ],
    currentSource: 'oa',
    enableDesktopPush: false,
  })
  await ncSplit.load()
  assert.equal(ncSplit.tab.value, 'action')
  assert.equal(ncSplit.unread.value, 2)
  assert.equal(ncSplit.tabs.value[0].label, '待处理')
  assert.equal(ncSplit.tabs.value[0].count, 2)
  assert.equal(ncSplit.tabs.value[1].label, '动态与历史')
  assert.equal(ncSplit.tabs.value[1].count, 0)
  assert.equal(ncSplit.tabs.value[1].quietCount, 1)
  // Only the 2 active unread/unresolved priority items appear in 待处理
  assert.equal(ncSplit.displayItems.value.length, 2)
  assert.equal(ncSplit.displayItems.value[0].actionTag, '需处理')
  assert.equal(ncSplit.displayItems.value[1].actionTone, 'warning')

  // Marking an active action read moves it immediately out of 待处理 -> 动态与历史
  await ncSplit.markRead(ncSplit.displayItems.value[0])
  assert.equal(ncSplit.displayItems.value.length, 1)
  assert.equal(ncSplit.unread.value, 1)

  ncSplit.tab.value = 'info'
  assert.equal(ncSplit.displayItems.value.length, 4)
  const resolvedEntry = ncSplit.displayItems.value.find((x) => x.key === 'a_done')
  const readHistEntry = ncSplit.displayItems.value.find((x) => x.key === 'a_read')
  assert.equal(resolvedEntry.actionTag, '已处理')
  assert.equal(resolvedEntry.actionTone, 'resolved')
  assert.equal(readHistEntry.actionTag, '')
  const infoEntry = ncSplit.displayItems.value.find((x) => x.key === 'i1')
  await ncSplit.markRead(infoEntry)
  assert.equal(ncSplit.infoUnread.value, 0)
  assert.equal(ncSplit.unread.value, 1)
  await ncSplit.markAll()
  assert.equal(markedLevelGroup, 'info')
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

test('exports Switch, DataTable, MemberTable, and SegmentedTabs prevents full-width flex stretch', () => {
  const idx = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  const seg = fs.readFileSync(new URL('../components/SegmentedTabs.vue', import.meta.url), 'utf8')
  const sw = fs.readFileSync(new URL('../components/Switch.vue', import.meta.url), 'utf8')
  const dt = fs.readFileSync(new URL('../components/DataTable.vue', import.meta.url), 'utf8')
  const mt = fs.readFileSync(new URL('../components/MemberTable.vue', import.meta.url), 'utf8')
  assert.match(idx, /export\s*\{\s*default\s+as\s+Switch\s*\}/)
  assert.match(idx, /export\s*\{\s*default\s+as\s+DataTable\s*\}/)
  assert.match(idx, /export\s*\{\s*default\s+as\s+MemberTable\s*\}/)
  assert.match(seg, /align-self:\s*flex-start;/)
  assert.match(seg, /width:\s*fit-content;/)
  assert.match(sw, /role="switch"/)
  assert.match(dt, /paginateItems/)
  assert.match(mt, /<DataTable\b/)
  assert.match(mt, /selectable:\s*\{\s*type:\s*Boolean/)
  assert.match(mt, /name="bulk-actions"/)
  assert.match(mt, /hasLeftFilters/)
})

test('embedded inputs suppress inner focus ring and active controls prevent hover washout', () => {
  const search = fs.readFileSync(new URL('../components/SearchInput.vue', import.meta.url), 'utf8')
  const cmd = fs.readFileSync(new URL('../components/CommandPalette.vue', import.meta.url), 'utf8')
  const chips = fs.readFileSync(new URL('../components/FilterChips.vue', import.meta.url), 'utf8')
  const seg = fs.readFileSync(new URL('../components/SegmentedTabs.vue', import.meta.url), 'utf8')
  const dp = fs.readFileSync(new URL('../components/DatePicker.vue', import.meta.url), 'utf8')
  const pg = fs.readFileSync(new URL('../components/Pagination.vue', import.meta.url), 'utf8')
  assert.match(search, /\.ge-search-in:focus-visible\s*\{[^}]*box-shadow:\s*none/)
  assert.match(cmd, /\.ge-cmd-input:focus-visible\s*\{[^}]*box-shadow:\s*none/)
  assert.match(chips, /\.ge-chip:hover:not\(:disabled\):not\(\.active\)/)
  assert.match(seg, /\.ge-seg-btn:hover:not\(:disabled\):not\(\.disabled\):not\(\.active\)/)
  assert.match(dp, /\.ge-date-day:hover:not\(:disabled\):not\(\.selected\)/)
  assert.match(pg, /\.ge-pg-btn:hover:not\(:disabled\):not\(\.active\)/)
})

test('PageTransition uses enter-only flicker-free transition without out-in blank leave gap', () => {
  const pt = fs.readFileSync(new URL('../components/PageTransition.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  assert.doesNotMatch(pt, /mode="out-in"/)
  assert.match(pt, /leave:\s*0/)
  assert.match(base, /\.ge-view-leave-active\s*\{[^}]*display:\s*none\s*!important/)
  assert.doesNotMatch(base, /\.ge-view-enter-from\s*\{[^}]*opacity:\s*0;/)
})

test('StageRail and DetailHero share unified 0-based step contract and emit structured payloads', () => {
  const sr = fs.readFileSync(new URL('../components/StageRail.vue', import.meta.url), 'utf8')
  const dh = fs.readFileSync(new URL('../components/DetailHero.vue', import.meta.url), 'utf8')

  assert.match(sr, /activeStep:\s*\{\s*type:\s*Number,\s*default:\s*-1\s*\}/)
  assert.match(sr, /currentStep:\s*\{\s*type:\s*Number,\s*default:\s*0\s*\}/)
  assert.match(sr, /displayNum:\s*stepIdx\s*\+\s*1/)
  assert.match(sr, /emit\('select',\s*\{\s*item:\s*item\.raw,\s*index:\s*item\.index,\s*key:\s*item\.key\s*\}\)/)

  assert.match(dh, /currentStep:\s*\{\s*type:\s*Number,\s*default:\s*-1\s*\}/)
  assert.match(dh, /activeStep:\s*\{\s*type:\s*Number,\s*default:\s*-1\s*\}/)
  assert.match(dh, /:current-step="currentStep"/)
  assert.match(dh, /:active-step="activeStep"/)
  assert.match(dh, /@select="\(\{\s*index\s*\}\)\s*=>\s*emit\('select-step',\s*index\)"/)
})

test('exports unified detail-page, sidebar, underline tabs, and v1.0.0 base/patterns style primitives', () => {
  const idx = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const dts = fs.readFileSync(new URL('../types/index.d.ts', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  const patterns = fs.readFileSync(new URL('../styles/patterns.css', import.meta.url), 'utf8')

  assert.equal(pkg.exports['./components/*'], './components/*')

  const names = [
    'BackBar',
    'DetailHero',
    'StageRail',
    'PriorityCard',
    'UnderlineTabs',
    'TwoColumnLayout',
    'CompactMemberList',
    'SettingsLayout',
  ]
  for (const name of names) {
    assert.ok(fs.existsSync(new URL(`../components/${name}.vue`, import.meta.url)), `missing ${name}.vue`)
    assert.match(idx, new RegExp(`export\\s*\\{\\s*default\\s+as\\s+${name}\\s*\\}`))
    assert.match(dts, new RegExp(`export const ${name}:`))
  }
  assert.match(base, /\.ge-page-stack > nav\.ge-utabs\s*\{[^}]*margin-bottom:\s*-6px/)
  assert.match(base, /\.mono\s*\{[^}]*font-family:\s*var\(--ge-font-mono\)/)
  assert.match(patterns, /\.ge-aside-flat\s*\{/)
  assert.match(patterns, /\.ge-focus-pulse\s*\{/)
  assert.match(base, /\.ge-btn\.danger-filled\s*\{/)

  const hero = fs.readFileSync(new URL('../components/DetailHero.vue', import.meta.url), 'utf8')
  assert.ok(hero.includes('ge-dh-flat') && hero.includes('<StageRail'), 'DetailHero supports flat variant and StageRail')
  const utabs = fs.readFileSync(new URL('../components/UnderlineTabs.vue', import.meta.url), 'utf8')
  assert.ok(utabs.includes('<slot name="actions"') && utabs.includes('hideIcons'), 'UnderlineTabs supports #actions slot and hideIcons')
  const pc = fs.readFileSync(new URL('../components/PriorityCard.vue', import.meta.url), 'utf8')
  assert.ok(pc.includes('is-error') && pc.includes('is-info') && pc.includes('danger-filled'), 'PriorityCard supports monochrome default, error, and info tones')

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
  assert.match(shell, /<nav class="ge-tb-crumbs" :aria-label="locale\.shell\.breadcrumbLabel">/)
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

test('filter bar sm controls lock to unified 32px height and patterns.css provides shared .ge-list-* classes', () => {
  const chips = fs.readFileSync(new URL('../components/FilterChips.vue', import.meta.url), 'utf8')
  const sel = fs.readFileSync(new URL('../components/Select.vue', import.meta.url), 'utf8')
  const dp = fs.readFileSync(new URL('../components/DatePicker.vue', import.meta.url), 'utf8')
  const seg = fs.readFileSync(new URL('../components/SegmentedTabs.vue', import.meta.url), 'utf8')
  const fbar = fs.readFileSync(new URL('../components/FilterBar.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  const patterns = fs.readFileSync(new URL('../styles/patterns.css', import.meta.url), 'utf8')

  assert.doesNotMatch(chips, /padding-bottom:\s*1px/)
  assert.match(chips, /\.ge-chip\s*\{[\s\S]*?height:\s*32px;/)
  assert.doesNotMatch(chips, /\.ge-chip\.active\s*\{[^}]*font-weight:/)
  assert.match(fbar, /\.ge-fbar-sub\s*\{[^}]*min-height:\s*32px;/)
  assert.match(sel, /\.ge-select-trigger\.sz-sm\s*\{[^}]*height:\s*32px;/)
  assert.match(dp, /\.ge-date-trigger\.sz-sm\s*\{[^}]*height:\s*32px;/)
  assert.match(seg, /\.ge-seg\.size-sm\s+\.ge-seg-btn\s*\{[^}]*height:\s*28px;/)
  assert.match(base, /\.ge-page-stack\s+\.ge-fbar\s*\{[^}]*margin-bottom:\s*0/)
  assert.match(fbar, /@layer\s+ge\.base\s*\{[\s\S]*?\.ge-fbar\s*\{[^}]*margin-bottom:\s*14px;/)
  assert.doesNotMatch(fbar.replace(/@layer\s+ge\.base\s*\{[\s\S]*?\}\s*\}/, ''), /margin-bottom:/)
  const ph = fs.readFileSync(new URL('../components/PageHeader.vue', import.meta.url), 'utf8')
  assert.match(ph, /@layer\s+ge\.base\s*\{[\s\S]*?\.ge-page-head\s*\{[^}]*margin-bottom:\s*18px;/)
  assert.doesNotMatch(ph.replace(/@layer\s+ge\.base\s*\{[\s\S]*?\}\s*\}/, ''), /margin-bottom:/)
  assert.match(patterns, /\.ge-page-stack\s*>\s*\.ge-page-head[\s\S]*?\.ge-page-stack\s+\.ge-fbar\.compact\s*\{[^}]*margin-bottom:\s*0/)
  assert.match(patterns, /\.ge-list\s*\{/)
  assert.match(patterns, /\.ge-list-row\s*\{/)
})

test('SettingsLayout exports full-width borderless divider layout with mobile drill-in and shared .ge-st-* primitives', () => {
  const layout = fs.readFileSync(new URL('../components/SettingsLayout.vue', import.meta.url), 'utf8')
  const patterns = fs.readFileSync(new URL('../styles/patterns.css', import.meta.url), 'utf8')
  const entry = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')

  assert.match(entry, /export \{ default as SettingsLayout \} from '\.\/components\/SettingsLayout\.vue'/)
  assert.match(layout, /grid-template-columns:\s*var\(--ge-st-nav-w,\s*200px\)\s+minmax\(0,\s*1fr\)/)
  assert.match(layout, /\.ge-st-pane\s*\{[\s\S]*?width:\s*100%[\s\S]*?border-left:\s*1px solid var\(--ge-border\)/)
  assert.doesNotMatch(layout, /max-width:\s*760px/)
  assert.match(layout, /ge-st-mobile-list/)
  assert.match(layout, /ge-st-mobile-back/)
  assert.match(patterns, /\.ge-st-panel\s*\{/)
  assert.match(patterns, /\.ge-st-head\s*\{/)
  assert.match(patterns, /\.ge-st-resource-bar,[\s\S]*?\.ge-st-repo-bar\s*\{/)
  assert.match(patterns, /\.ge-st-footer\s*\{/)
  assert.match(patterns, /\.ge-st-danger-zone\s*\{/)
})

test('InlineBanner, MetricStrip, ConflictResolver and base/patterns primitives are exported and zero-business-coupled', () => {
  const banner = fs.readFileSync(new URL('../components/InlineBanner.vue', import.meta.url), 'utf8')
  const strip = fs.readFileSync(new URL('../components/MetricStrip.vue', import.meta.url), 'utf8')
  const conflict = fs.readFileSync(new URL('../components/ConflictResolver.vue', import.meta.url), 'utf8')
  const base = fs.readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8')
  const patterns = fs.readFileSync(new URL('../styles/patterns.css', import.meta.url), 'utf8')
  const tokens = fs.readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8')
  const entry = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8')

  for (const name of ['InlineBanner', 'MetricStrip', 'ConflictResolver']) {
    assert.match(entry, new RegExp(`export \\{ default as ${name} \\} from '\\./components/${name}\\.vue'`))
  }
  assert.match(banner, /tone-info/)
  assert.match(banner, /tone-error/)
  assert.match(strip, /--ge-metric-cols/)
  assert.match(strip, /is-borderless/)
  assert.match(conflict, /emit\('resolve',\s*item\.key,\s*'server'\)/)
  assert.match(conflict, /emit\('resolve',\s*item\.key,\s*'local'\)/)
  assert.match(base, /\.ge-page-stack > \.ge-utabs-bar/)
  assert.match(base, /\.ge-page-stack\.compact/)
  assert.match(patterns, /\.ge-legend-bar\s*\{/)
  assert.match(patterns, /\.ge-copy-pill\s*\{/)
  assert.equal((tokens.match(/--ge-info:/g) || []).length, 3, 'light, data-theme=dark, and prefers-color-scheme=dark all define --ge-info')

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ge-ui-v10-icons-'))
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
