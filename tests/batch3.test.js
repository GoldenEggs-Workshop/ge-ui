import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pushModal, activeModalCount } from '../utils/modalStack.js'
import { backdropClose } from '../utils/backdropClose.js'
import { collectIconNames } from '../scripts/icon-utils.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

test('[P1-31] modalStack 实现引用计数滚动锁、LIFO 栈顶 Escape 与 dialog[open] 让位', () => {
  const listeners = new Map()
  let hasNativeDialog = false
  const origWindow = globalThis.window
  const origDoc = globalThis.document

  globalThis.window = {
    addEventListener(type, fn) {
      listeners.set(type, fn)
    },
    removeEventListener(type, fn) {
      if (listeners.get(type) === fn) listeners.delete(type)
    },
  }
  globalThis.document = {
    body: { style: { overflow: 'auto' } },
    querySelector(sel) {
      return sel === 'dialog[open]' && hasNativeDialog ? {} : null
    },
  }

  try {
    const closed = []
    const pop1 = pushModal({ onEscape: () => closed.push('m1') })
    assert.equal(globalThis.document.body.style.overflow, 'hidden')
    assert.equal(activeModalCount(), 1)

    const pop2 = pushModal({ onEscape: () => closed.push('m2') })
    assert.equal(activeModalCount(), 2)

    // 当原生 <dialog open> 打开时，Escape 必须让位给原生弹窗
    hasNativeDialog = true
    let prevented = false
    listeners.get('keydown')({ key: 'Escape', preventDefault: () => (prevented = true), stopPropagation: () => {} })
    assert.deepEqual(closed, [])
    assert.equal(prevented, false)

    // 关闭原生弹窗后，Escape 只触发栈顶 m2
    hasNativeDialog = false
    listeners.get('keydown')({ key: 'Escape', preventDefault: () => (prevented = true), stopPropagation: () => {} })
    assert.deepEqual(closed, ['m2'])
    assert.equal(prevented, true)

    // 非 LIFO 卸载：先卸载 m1，滚动仍锁定；再卸载 m2，恢复初始 'auto'
    pop1()
    assert.equal(activeModalCount(), 1)
    assert.equal(globalThis.document.body.style.overflow, 'hidden')
    pop2()
    assert.equal(activeModalCount(), 0)
    assert.equal(globalThis.document.body.style.overflow, 'auto')
    assert.equal(listeners.size, 0)
  } finally {
    globalThis.window = origWindow
    globalThis.document = origDoc
  }
})

test('[P2] backdropClose updated 钩子更新回调且不捕获过期闭包', () => {
  const handlers = {}
  const el = {
    addEventListener(type, fn) {
      handlers[type] = fn
    },
    removeEventListener(type) {
      delete handlers[type]
    },
  }
  let calls = []
  backdropClose.mounted(el, { value: () => calls.push('v1') })
  backdropClose.updated(el, { value: () => calls.push('v2') })
  handlers.pointerdown({ target: el, button: 0, pointerId: 1 })
  handlers.pointerup({ target: el, pointerId: 1 })
  handlers.click({ target: el })
  assert.deepEqual(calls, ['v2'])
  backdropClose.beforeUnmount(el)
  assert.equal(Object.keys(handlers).length, 0)
})

test('[P2] icon-utils 精确匹配独立 ms 类名，排除 ms-hero-sub 并覆盖单引号、动态 :class 与 empty-icon', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ge-ui-icons-'))
  try {
    mkdirSync(join(tmp, 'src'), { recursive: true })
    writeFileSync(
      join(tmp, 'src', 'Demo.vue'),
      `<template>
        <span class="ms-hero-sub">not_an_icon</span>
        <span class='ms sm'>rocket_launch</span>
        <span :class="['ms', active && 'fill']">auto_awesome</span>
        <MemberTable empty-icon="folder_off" :empty-icon="flag ? 'search_off' : 'inbox'" />
      </template>`,
    )
    const icons = collectIconNames({ root: tmp, includePackageComponents: false, minIcons: 1 })
    assert.ok(!icons.includes('not_an_icon'), 'ms-hero-sub 不应被误识别为 ms 图标')
    assert.ok(icons.includes('rocket_launch'), '应支持单引号 class')
    assert.ok(icons.includes('auto_awesome'), '应支持动态 :class 中的 ms')
    assert.ok(icons.includes('folder_off'), '应支持静态 empty-icon')
    assert.ok(icons.includes('search_off') && icons.includes('inbox'), '应支持动态 :empty-icon')
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('[P1-29..32][P2] 组件静态契约校验（Select/CommandPalette/ConfirmDialog/Dialog/SideSheet/PlatformSwitcher/NotificationMenu/DataTable/MemberTable/CollapsePanel）', () => {
  const sel = readFileSync(resolve(ROOT, 'components/Select.vue'), 'utf8')
  const cmd = readFileSync(resolve(ROOT, 'components/CommandPalette.vue'), 'utf8')
  const cfm = readFileSync(resolve(ROOT, 'components/ConfirmDialog.vue'), 'utf8')
  const dlg = readFileSync(resolve(ROOT, 'components/Dialog.vue'), 'utf8')
  const sheet = readFileSync(resolve(ROOT, 'components/SideSheet.vue'), 'utf8')
  const ps = readFileSync(resolve(ROOT, 'components/PlatformSwitcherDialog.vue'), 'utf8')
  const nm = readFileSync(resolve(ROOT, 'components/NotificationMenu.vue'), 'utf8')
  const dt = readFileSync(resolve(ROOT, 'components/DataTable.vue'), 'utf8')
  const mt = readFileSync(resolve(ROOT, 'components/MemberTable.vue'), 'utf8')
  const cp = readFileSync(resolve(ROOT, 'components/CollapsePanel.vue'), 'utf8')

  assert.ok(!sel.includes('@keydown.stop="onKeyDown"'), 'Select 搜索框不得重复绑定 @keydown.stop')
  assert.ok(sel.includes('!e.isComposing') && sel.includes('!inSearch'), 'Select 需防 IME 误提交并放行搜索框 Home/End')
  assert.ok(cmd.includes('!e.isComposing'), 'CommandPalette 回车需防 IME 误提交')
  assert.ok(cfm.includes('ge-confirm-inner') && cfm.includes('padding: 0;'), 'ConfirmDialog padding 需移至内层包装')
  assert.ok(/<Teleport\b[^>]*to="body"/.test(dlg) && dlg.includes('pushModal'), 'Dialog 需 Teleport + modalStack')
  assert.ok(/<Teleport\b[^>]*to="body"/.test(sheet) && sheet.includes('pushModal'), 'SideSheet 需 Teleport + modalStack')
  assert.ok(/<Teleport\b[^>]*to="body"/.test(ps) && ps.includes('pushModal'), 'PlatformSwitcherDialog 需 Teleport + modalStack')
  assert.ok(/<Teleport\b[^>]*to="body"/.test(nm) && nm.includes('position: fixed'), 'NotificationMenu 浮层需 Teleport + fixed 防移动端裁切与遮挡')
  assert.ok(dt.includes('currentPage.value = 1') && dt.includes('pageOffset'), 'DataTable 需重置第 1 页且 keyOf 使用全局索引')
  assert.ok(mt.includes('resetPage') && mt.includes('<DataTable'), 'MemberTable 搜索需重置第 1 页并复用 DataTable')
  assert.ok(cp.includes(':inert="!open"'), 'CollapsePanel 需设置 :inert')

  const dh = readFileSync(resolve(ROOT, 'components/DetailHero.vue'), 'utf8')
  const ut = readFileSync(resolve(ROOT, 'components/UnderlineTabs.vue'), 'utf8')
  assert.ok(dh.includes('statusLabel') && dh.includes('statusTone'), 'DetailHero 需支持独立的阶段与状态徽标')
  assert.ok(dh.includes('isStepClickable') && dh.includes('aria-current') && dh.includes('ge-meta-toggle'), 'DetailHero 需支持每步可选态（未来只读预览）、无障碍状态与阈值折叠切换')
  assert.ok(dh.includes('overflow-wrap: anywhere') && dh.includes('onMounted(scrollStepIntoView)'), 'DetailHero 需支持窄屏长文本换行与挂载时滚动当前阶段至可见区')
  assert.ok(sheet.includes('focusFirstInContainer') && sheet.includes('restoreFocus: true') && sheet.includes('tabindex="-1"'), 'SideSheet 需在打开时移入焦点、关闭后恢复触发入口焦点')
  assert.ok(ut.includes('onKeyDown') && ut.includes('ArrowRight') && ut.includes('scrollActiveIntoView'), 'UnderlineTabs 需支持左右方向键切换及选中标签自动滚入可见区')
  assert.ok(nm.includes('registerActivePopover') && nm.includes('unregisterActivePopover'), 'NotificationMenu 需接入 floatingPopover')
  assert.ok(cfm.includes('onBeforeUnmount') && cfm.includes('if (confirmState.open) settleConfirm(false)'), 'ConfirmDialog 卸载时需兜底 settle pending promise')

  const dts = readFileSync(resolve(ROOT, 'types/index.d.ts'), 'utf8')
  assert.match(dts, /actionTone\?:\s*'action'\s*\|\s*'warning'\s*\|\s*'resolved'/)
  assert.match(dts, /interface PlatformItem[\s\S]*?appendReturnTo\?:\s*boolean/)
  assert.match(dts, /PlatformSwitcherDialog[\s\S]*?item:\s*PlatformItem;\s*active:\s*boolean/)
  assert.match(dts, /AccessDeniedScreen[\s\S]*?logoutLabel\?:\s*string[\s\S]*?'select-platform'/)
  assert.match(dts, /CompactMemberList[\s\S]*?moreLabel\?:\s*string/)
  assert.match(dts, /AppShell[\s\S]*?'user-click':\s*\(\)\s*=>\s*void/)
  assert.match(dts, /CommandPalette[\s\S]*?close:\s*\(\)\s*=>\s*void[\s\S]*?open:\s*\(\)\s*=>\s*void;\s*close:\s*\(\)\s*=>\s*void/)
  assert.match(dts, /NotificationMenu[\s\S]*?'open-change':\s*\(open:\s*boolean\)\s*=>\s*void/)
  assert.match(dts, /UserMenu[\s\S]*?'open-change':\s*\(open:\s*boolean\)\s*=>\s*void/)
})
