import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  pushModal,
  activeModalCount,
  getFocusableElements,
  focusFirstInContainer,
} from '../utils/modalStack.js'
import {
  registerActivePopover,
  unregisterActivePopover,
  hasActivePopover,
} from '../utils/floatingPopover.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

function createMockEl(id, { hidden = false, disabled = false, ariaHidden = null, isConnected = true, body = false } = {}) {
  const el = {
    id,
    hidden,
    disabled,
    isConnected,
    _children: [],
    _bodyEl: null,
    _preferred: null,
    _focusCalls: 0,
    getAttribute(attr) {
      if (attr === 'aria-hidden') return ariaHidden
      return null
    },
    closest() {
      return null
    },
    contains(target) {
      if (target === el) return true
      return el._children.some((c) => c === target || (typeof c.contains === 'function' && c.contains(target)))
    },
    querySelector(sel) {
      if (sel.includes('autofocus')) return el._preferred
      if (sel.includes('.ge-dlg-body')) return el._bodyEl
      return null
    },
    querySelectorAll() {
      return el._children
    },
    focus() {
      el._focusCalls += 1
      if (globalThis.document) globalThis.document.activeElement = el
    },
  }
  if (body) el._bodyEl = el
  return el
}

function createEnv() {
  const listeners = new Map()
  let hasNativeDialog = false
  const body = { style: { overflow: 'auto' } }
  const triggerBtn = createMockEl('trigger-btn')
  const env = {
    listeners,
    triggerBtn,
    setNativeDialog(v) {
      hasNativeDialog = v
    },
    dispatchKey(key, { shiftKey = false } = {}) {
      let prevented = false
      let stopped = false
      listeners.get('keydown')?.({
        key,
        shiftKey,
        preventDefault: () => (prevented = true),
        stopPropagation: () => (stopped = true),
      })
      return { prevented, stopped }
    },
  }
  globalThis.window = {
    addEventListener(type, fn) {
      listeners.set(type, fn)
    },
    removeEventListener(type, fn) {
      if (listeners.get(type) === fn) listeners.delete(type)
    },
  }
  globalThis.document = {
    body,
    activeElement: triggerBtn,
    querySelector(sel) {
      return sel === 'dialog[open]' && hasNativeDialog ? {} : null
    },
  }
  return env
}

test('[A3] modalStack Tab 焦点循环、焦点自动移入与关闭恢复触发按钮', () => {
  const origWindow = globalThis.window
  const origDoc = globalThis.document
  const env = createEnv()

  try {
    const closeBtn = createMockEl('close-btn')
    const inputA = createMockEl('input-a')
    const saveBtn = createMockEl('save-btn')
    const hiddenBtn = createMockEl('hidden-btn', { hidden: true })
    const disabledBtn = createMockEl('disabled-btn', { disabled: true })

    const bodyEl = createMockEl('dlg-body')
    bodyEl._children = [inputA, saveBtn]

    const dialogEl = createMockEl('dlg')
    dialogEl._bodyEl = bodyEl
    dialogEl._children = [closeBtn, inputA, hiddenBtn, disabledBtn, saveBtn]

    const visible = getFocusableElements(dialogEl)
    assert.deepEqual(visible.map((x) => x.id), ['close-btn', 'input-a', 'save-btn'])

    const pop = pushModal({
      onEscape: () => {},
      container: () => dialogEl,
      restoreFocus: true,
    })

    // 打开时将焦点优先移入正文首控件而非右上角关闭按钮，也不能停留在背景触发按钮上
    focusFirstInContainer(dialogEl)
    assert.equal(globalThis.document.activeElement.id, 'input-a')

    // 若焦点意外跑到背景元素，首次按 Tab 立即拉回弹窗内首个可聚焦控件
    globalThis.document.activeElement = env.triggerBtn
    const rPull = env.dispatchKey('Tab')
    assert.equal(rPull.prevented, true)
    assert.equal(globalThis.document.activeElement.id, 'close-btn')

    // 在首个控件按 Shift+Tab 循环至末尾控件
    const rBack = env.dispatchKey('Tab', { shiftKey: true })
    assert.equal(rBack.prevented, true)
    assert.equal(globalThis.document.activeElement.id, 'save-btn')

    // 在末尾控件按 Tab 循环回首个控件
    const rFwd = env.dispatchKey('Tab')
    assert.equal(rFwd.prevented, true)
    assert.equal(globalThis.document.activeElement.id, 'close-btn')

    // 在中间控件按 Tab 不拦截，交给浏览器原生顺序
    globalThis.document.activeElement = inputA
    const rMid = env.dispatchKey('Tab')
    assert.equal(rMid.prevented, false)

    // 关闭弹窗后恢复焦点到触发按钮
    pop()
    assert.equal(activeModalCount(), 0)
    assert.equal(globalThis.document.activeElement.id, 'trigger-btn')
  } finally {
    globalThis.window = origWindow
    globalThis.document = origDoc
  }
})

test('[A3] 浮层下拉/日期选择器与原生确认框打开时，Escape 与 Tab 不误关父弹窗', () => {
  const origWindow = globalThis.window
  const origDoc = globalThis.document
  const env = createEnv()

  try {
    const dlgBtn = createMockEl('dlg-btn')
    const dialogEl = createMockEl('dlg')
    dialogEl._children = [dlgBtn]

    const popPanel = createMockEl('select-panel')
    const popSearch = createMockEl('select-search')
    popPanel._children = [popSearch]

    let escClosed = 0
    const pop = pushModal({
      onEscape: () => (escClosed += 1),
      container: () => dialogEl,
      restoreFocus: true,
    })

    // 浮层打开时，Escape 让位给浮层，不关闭父弹窗
    const closePop = () => {}
    registerActivePopover(closePop, () => popPanel)
    assert.equal(hasActivePopover(), true)

    const rEscPop = env.dispatchKey('Escape')
    assert.equal(rEscPop.prevented, false)
    assert.equal(escClosed, 0)

    // 焦点在浮层内部按 Tab 不被父弹窗抢回
    globalThis.document.activeElement = popSearch
    const rTabPop = env.dispatchKey('Tab')
    assert.equal(rTabPop.prevented, false)

    // 关闭浮层后，Escape 恢复触发父弹窗
    unregisterActivePopover(closePop)
    assert.equal(hasActivePopover(), false)

    // 原生 ConfirmDialog 打开时，Tab 和 Escape 均让位
    env.setNativeDialog(true)
    const rTabNative = env.dispatchKey('Tab')
    const rEscNative = env.dispatchKey('Escape')
    assert.equal(rTabNative.prevented, false)
    assert.equal(rEscNative.prevented, false)
    assert.equal(escClosed, 0)

    env.setNativeDialog(false)
    const rEscDlg = env.dispatchKey('Escape')
    assert.equal(rEscDlg.prevented, true)
    assert.equal(escClosed, 1)

    pop()
  } finally {
    unregisterActivePopover(() => {})
    globalThis.window = origWindow
    globalThis.document = origDoc
  }
})

test('[A3] 嵌套弹窗：Esc 仅关闭最上层，关闭后焦点回到下层弹窗', () => {
  const origWindow = globalThis.window
  const origDoc = globalThis.document
  const env = createEnv()

  try {
    const m1Input = createMockEl('m1-input')
    const m1 = createMockEl('m1')
    m1._children = [m1Input]

    const m2Btn = createMockEl('m2-btn')
    const m2 = createMockEl('m2')
    m2._children = [m2Btn]

    const closed = []
    const pop1 = pushModal({ onEscape: () => closed.push('m1'), container: () => m1 })
    focusFirstInContainer(m1)
    assert.equal(globalThis.document.activeElement.id, 'm1-input')

    const pop2 = pushModal({ onEscape: () => closed.push('m2'), container: () => m2 })
    focusFirstInContainer(m2)
    assert.equal(globalThis.document.activeElement.id, 'm2-btn')

    env.dispatchKey('Escape')
    assert.deepEqual(closed, ['m2'])

    pop2()
    assert.equal(globalThis.document.activeElement.id, 'm1-input')

    pop1()
    assert.equal(globalThis.document.activeElement.id, 'trigger-btn')
  } finally {
    globalThis.window = origWindow
    globalThis.document = origDoc
  }
})

test('[A3] 静态源码守卫：Dialog / SideSheet / PlatformSwitcherDialog / ConfirmDialog 接入焦点管理与浮层协调', () => {
  const dlg = readFileSync(resolve(ROOT, 'components/Dialog.vue'), 'utf8')
  const sheet = readFileSync(resolve(ROOT, 'components/SideSheet.vue'), 'utf8')
  const ps = readFileSync(resolve(ROOT, 'components/PlatformSwitcherDialog.vue'), 'utf8')
  const cfm = readFileSync(resolve(ROOT, 'components/ConfirmDialog.vue'), 'utf8')
  const sel = readFileSync(resolve(ROOT, 'components/Select.vue'), 'utf8')
  const dp = readFileSync(resolve(ROOT, 'components/DatePicker.vue'), 'utf8')
  const tp = readFileSync(resolve(ROOT, 'components/TimePicker.vue'), 'utf8')
  const pop = readFileSync(resolve(ROOT, 'components/Popover.vue'), 'utf8')
  const dd = readFileSync(resolve(ROOT, 'components/DropdownMenu.vue'), 'utf8')

  assert.ok(dlg.includes('focusFirstInContainer') && dlg.includes('container: () => dialogEl.value') && dlg.includes('tabindex="-1"'))
  assert.ok(sheet.includes('container: () => panelEl.value'))
  assert.ok(ps.includes('focusFirstInContainer') && ps.includes('container: () => dialogEl.value') && ps.includes('tabindex="-1"'))
  assert.ok(cfm.includes('previousFocus') && cfm.includes('target.focus('))
  assert.ok(sel.includes('registerActivePopover(close, () => panelRef.value)'))
  assert.ok(dp.includes('registerActivePopover(close, () => panelRef.value)'))
  assert.ok(tp.includes('registerActivePopover(close, () => panelRef.value)'))
  assert.ok(pop.includes('registerActivePopover(close, () => panelRef.value)'))
  assert.ok(dd.includes('registerActivePopover(close, () => panelRef.value)'))
})
