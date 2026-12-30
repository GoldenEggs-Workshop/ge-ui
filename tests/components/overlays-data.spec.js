import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import {
  ConfirmDialog,
  ConflictResolver,
  DataTable,
  DetailHero,
  Dialog,
  DigestCard,
  DigestPanel,
  DropdownMenu,
  MemberTable,
  NotificationMenu,
  Pagination,
  Popover,
  SideSheet,
  StageRail,
  ToastStack,
  Tooltip,
  activeModalCount,
  closeActivePopover,
  confirmDialog,
  confirmState,
  hasActivePopover,
  promptDialog,
  settleConfirm,
  toast,
  toasts,
} from '@goldeneggs/ui'

const mounted = []

function mountAttached(comp, options = {}) {
  const wrapper = mount(comp, { attachTo: document.body, ...options })
  mounted.push(wrapper)
  return wrapper
}

afterEach(() => {
  while (mounted.length) {
    mounted.pop().unmount()
  }
  if (confirmState.open) settleConfirm(false)
  toasts.splice(0, toasts.length)
  closeActivePopover()
  document.body.innerHTML = ''
  vi.useRealTimers()
})

describe('Dialog & SideSheet & modalStack', () => {
  it('Dialog opens/closes via open prop, emits update:open(false) & close on close button, and blocks close when closable=false', async () => {
    const wrapper = mountAttached(Dialog, {
      props: { open: false, title: 'Settings' },
      slots: { default: '<p class="dlg-body-txt">Hello dialog</p>' },
    })

    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    expect(activeModalCount()).toBe(0)

    await wrapper.setProps({ open: true })
    await nextTick()
    expect(activeModalCount()).toBe(1)
    const dlg = document.body.querySelector('[role="dialog"]')
    expect(dlg).not.toBeNull()
    expect(dlg.getAttribute('aria-modal')).toBe('true')
    expect(dlg.textContent).toContain('Hello dialog')

    const closeBtn = dlg.querySelector('.ge-dlg-close')
    expect(closeBtn).not.toBeNull()
    closeBtn.click()
    await nextTick()
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    expect(wrapper.emitted('close')).toHaveLength(1)

    // closable=false hides close button and blocks Escape
    await wrapper.setProps({ closable: false })
    await nextTick()
    expect(document.body.querySelector('.ge-dlg-close')).toBeNull()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:open')).toHaveLength(1)
    expect(wrapper.emitted('close')).toHaveLength(1)

    // Dragging from dialog content to scrim must NOT close even when closable=true
    await wrapper.setProps({ closable: true })
    await nextTick()
    const scrim = document.body.querySelector('.ge-scrim')
    const inner = document.body.querySelector('.dlg-body-txt')
    inner.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    scrim.dispatchEvent(new Event('pointerup', { bubbles: true }))
    scrim.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('close')).toHaveLength(1)

    await wrapper.setProps({ open: false })
    await nextTick()
    expect(activeModalCount()).toBe(0)
  })

  it('SideSheet coordinates with Dialog on modalStack so Escape closes only the topmost overlay', async () => {
    const dlg = mountAttached(Dialog, {
      props: { open: true, title: 'Base Dialog' },
      slots: { default: '<p>Base</p>' },
    })
    await nextTick()
    expect(activeModalCount()).toBe(1)

    const sheet = mountAttached(SideSheet, {
      props: { open: true, title: 'Inspector' },
      slots: { default: '<p class="sheet-content">Details</p>' },
    })
    await nextTick()
    expect(activeModalCount()).toBe(2)
    expect(document.body.querySelector('.ge-sheet-panel')).not.toBeNull()

    // Pressing Escape must close only the topmost SideSheet, NOT the underlying Dialog
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(sheet.emitted('update:open')?.[0]).toEqual([false])
    expect(sheet.emitted('close')).toHaveLength(1)
    expect(dlg.emitted('close')).toBeUndefined()

    await sheet.setProps({ open: false })
    await nextTick()
    expect(activeModalCount()).toBe(1)

    // Now Escape closes the underlying Dialog
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(dlg.emitted('update:open')?.[0]).toEqual([false])
    expect(dlg.emitted('close')).toHaveLength(1)
  })
})

describe('ConfirmDialog & ToastStack', () => {
  it('ConfirmDialog renders alertdialog for confirmDialog and promptDialog with required validation', async () => {
    const wrapper = mountAttached(ConfirmDialog)
    const dialogEl = wrapper.find('dialog').element
    // Polyfill showModal/close if happy-dom version lacks full top-layer dialog API
    if (typeof dialogEl.showModal !== 'function') {
      dialogEl.showModal = () => {
        dialogEl.setAttribute('open', '')
      }
    }
    if (typeof dialogEl.close !== 'function') {
      dialogEl.close = () => {
        dialogEl.removeAttribute('open')
      }
    }

    const pConfirm = confirmDialog({ title: 'Delete item', message: 'Cannot be undone', danger: true })
    await nextTick()
    await nextTick()
    expect(wrapper.find('#ge-confirm-title').text()).toBe('Delete item')
    expect(wrapper.find('#ge-confirm-desc').text()).toBe('Cannot be undone')
    const confirmBtn = wrapper.find('.ge-confirm-foot .ge-btn.danger')
    expect(confirmBtn.exists()).toBe(true)
    await confirmBtn.trigger('click')
    expect(await pConfirm).toBe(true)

    const pPrompt = promptDialog({ title: 'Reason', required: true, placeholder: 'Enter reason' })
    await nextTick()
    await nextTick()
    const submitBtn = wrapper.find('.ge-confirm-foot .ge-btn.filled')
    expect(submitBtn.attributes('disabled')).toBeDefined()

    const input = wrapper.find('.ge-confirm-input')
    await input.setValue('Fixed typo')
    expect(submitBtn.attributes('disabled')).toBeUndefined()
    await submitBtn.trigger('click')
    expect(await pPrompt).toBe('Fixed typo')
  })

  it('ConfirmDialog settles pending confirm promise to false when unmounted while open', async () => {
    const wrapper = mountAttached(ConfirmDialog)
    const dialogEl = wrapper.find('dialog').element
    if (typeof dialogEl.showModal !== 'function') {
      dialogEl.showModal = () => dialogEl.setAttribute('open', '')
    }
    if (typeof dialogEl.close !== 'function') {
      dialogEl.close = () => dialogEl.removeAttribute('open')
    }

    const pending = confirmDialog({ title: 'Pending', message: 'Unmount while open' })
    await nextTick()
    expect(confirmState.open).toBe(true)

    wrapper.unmount()
    expect(await pending).toBe(false)
    expect(confirmState.open).toBe(false)
  })

  it('NotificationMenu registers with floatingPopover and closes via closeActivePopover or unmount', async () => {
    const wrapper = mountAttached(NotificationMenu, {
      props: { items: [], unread: 0 },
    })
    expect(hasActivePopover()).toBe(false)

    await wrapper.find('.ge-notif-trigger').trigger('click')
    await nextTick()
    expect(hasActivePopover()).toBe(true)
    expect(document.body.querySelector('.ge-notif-panel')).not.toBeNull()

    closeActivePopover()
    await nextTick()
    expect(hasActivePopover()).toBe(false)
    expect(document.body.querySelector('.ge-notif-panel')).toBeNull()
    expect(wrapper.emitted('open-change')).toEqual([[true], [false]])

    await wrapper.find('.ge-notif-trigger').trigger('click')
    await nextTick()
    expect(hasActivePopover()).toBe(true)
    wrapper.unmount()
    expect(hasActivePopover()).toBe(false)
  })

  it('ToastStack renders warning toast styling and triggers & dismisses action button', async () => {
    const wrapper = mountAttached(ToastStack)
    const onUndo = vi.fn()

    toast('注意', 'warning', 0)
    toast('已归档', { type: 'info', duration: 0, action: { label: '撤销', run: onUndo } })
    await nextTick()

    const items = wrapper.findAll('.ge-toast-item')
    expect(items).toHaveLength(2)
    expect(items[0].classes()).toContain('warning')
    expect(items[0].find('.ge-toast-icon').text()).toBe('warning')
    expect(items[0].find('.ge-toast-msg').text()).toBe('注意')

    const actBtn = items[1].find('.ge-toast-act')
    expect(actBtn.text()).toBe('撤销')
    await actBtn.trigger('click')
    await nextTick()

    expect(onUndo).toHaveBeenCalledTimes(1)
    expect(toasts).toHaveLength(1)
  })
})

describe('Popover, Tooltip, DropdownMenu', () => {
  it('Popover opens on click trigger (including slot toggle without double-toggling) and closes on Escape', async () => {
    const wrapper = mountAttached(Popover, {
      slots: {
        trigger: ({ toggle }) => h('button', { type: 'button', class: 'pop-btn', onClick: toggle }, 'Open Popover'),
        default: () => h('div', { class: 'pop-body' }, 'Popover Content'),
      },
    })

    expect(document.body.querySelector('.ge-pop-panel')).toBeNull()
    await wrapper.find('.pop-btn').trigger('click')
    await nextTick()

    const panel = document.body.querySelector('.ge-pop-panel')
    expect(panel).not.toBeNull()
    expect(panel.textContent).toContain('Popover Content')
    expect(wrapper.emitted('update:open')?.[0]).toEqual([true])
    expect(wrapper.emitted('open')).toHaveLength(1)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('.ge-pop-panel')).toBeNull()
    expect(wrapper.emitted('update:open')?.[1]).toEqual([false])
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('Tooltip shows on hover/focus with aria-describedby and hides on mouseleave / Escape', async () => {
    vi.useFakeTimers()
    const wrapper = mountAttached(Tooltip, {
      props: { content: 'Helpful tip', delay: 100 },
      slots: { default: '<button type="button" class="tt-btn">Info</button>' },
    })

    const trigger = wrapper.find('.ge-tt-trigger')
    await trigger.trigger('mouseenter')
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull()

    vi.advanceTimersByTime(100)
    await nextTick()
    const tip = document.body.querySelector('[role="tooltip"]')
    expect(tip).not.toBeNull()
    expect(tip.textContent).toBe('Helpful tip')
    expect(trigger.attributes('aria-describedby')).toBe(tip.id)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull()

    // Focus shows immediately without waiting for hover delay
    await trigger.trigger('focusin')
    await nextTick()
    expect(document.body.querySelector('[role="tooltip"]')).not.toBeNull()
    await trigger.trigger('mouseleave')
    await nextTick()
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull()
  })

  it('DropdownMenu opens on click, navigates ArrowDown skipping divider/disabled, triggers @select on Enter, and closes on Escape', async () => {
    const items = [
      { key: 'edit', label: 'Edit' },
      { divider: true },
      { key: 'locked', label: 'Locked', disabled: true },
      { key: 'delete', label: 'Delete', danger: true },
    ]
    const wrapper = mountAttached(DropdownMenu, {
      props: { items },
      slots: {
        trigger: () => h('button', { type: 'button', class: 'dd-btn' }, 'Menu'),
      },
    })

    await wrapper.find('.dd-btn').trigger('click')
    await nextTick()
    const menu = document.body.querySelector('[role="menu"]')
    expect(menu).not.toBeNull()
    expect(menu.querySelector('[role="separator"]')).not.toBeNull()

    // Initial active is index 0 ('edit'); ArrowDown skips divider (idx 1) and disabled (idx 2) -> lands on idx 3 ('delete')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    await nextTick()
    const activeItem = menu.querySelector('.ge-dd-item.active')
    expect(activeItem?.textContent).toContain('Delete')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('select')?.[0]).toEqual([items[3]])
    expect(document.body.querySelector('[role="menu"]')).toBeNull()

    // Re-open and press Escape closes without emitting another select
    await wrapper.find('.dd-btn').trigger('click')
    await nextTick()
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('[role="menu"]')).toBeNull()
    expect(wrapper.emitted('select')).toHaveLength(1)
  })
})

describe('Pagination', () => {
  it('renders ellipsis from buildPageNumbers, disables boundary arrows, and emits page updates', async () => {
    const wrapper = mount(Pagination, {
      props: { page: 1, total: 240, pageSize: 20 },
    })

    const prevBtn = () => wrapper.find('button[aria-label="上一页"]')
    const nextBtn = () => wrapper.find('button[aria-label="下一页"]')
    expect(prevBtn().attributes('disabled')).toBeDefined()
    expect(nextBtn().attributes('disabled')).toBeUndefined()
    expect(wrapper.findAll('.ge-pg-ellipsis')).toHaveLength(1)

    await nextBtn().trigger('click')
    expect(wrapper.emitted('update:page')?.[0]).toEqual([2])
    expect(wrapper.emitted('change')?.[0]).toEqual([{ page: 2, pageSize: 20 }])

    // Middle page renders both left and right ellipses: 1 … 5 6 7 … 12
    await wrapper.setProps({ page: 6 })
    expect(wrapper.findAll('.ge-pg-ellipsis')).toHaveLength(2)
    expect(prevBtn().attributes('disabled')).toBeUndefined()
    expect(nextBtn().attributes('disabled')).toBeUndefined()

    // Last page disables next button
    await wrapper.setProps({ page: 12 })
    expect(nextBtn().attributes('disabled')).toBeDefined()
    expect(wrapper.find('.ge-pg-summary').text()).toBe('第 221–240 条，共 240 条')

    // Page size changer clamps current page cleanly (240 items @ 50/page -> 5 pages)
    await wrapper.setProps({ showSizeChanger: true, pageSizeOptions: [20, 50] })
    const size50Btn = wrapper.findAll('.ge-pg-size-btn').find((b) => b.text().includes('50'))
    await size50Btn.trigger('click')
    expect(wrapper.emitted('update:pageSize')?.[0]).toEqual([50])
    expect(wrapper.emitted('update:page')?.[1]).toEqual([5])
    expect(wrapper.emitted('change')?.[1]).toEqual([{ page: 5, pageSize: 50 }])
  })
})

describe('DataTable & MemberTable', () => {
  it('DataTable renders rows, supports pagination slicing, multi-select + select-all, and empty state', async () => {
    const rows = [
      { id: 'r1', name: 'Alpha', role: 'Admin' },
      { id: 'r2', name: 'Beta', role: 'Member' },
      { id: 'r3', name: 'Gamma', role: 'Guest' },
    ]
    const columns = [
      { key: 'name', label: 'Name' },
      { key: 'role', label: 'Role' },
    ]

    const wrapper = mount(DataTable, {
      props: {
        items: rows,
        columns,
        pageSize: 2,
        pageSizeOptions: [2, 5],
        selectable: true,
        selectedKeys: [],
      },
    })

    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
    expect(wrapper.find('tbody').text()).toContain('Alpha')
    expect(wrapper.find('tbody').text()).not.toContain('Gamma')

    // Select first row checkbox
    const rowCheckboxes = wrapper.findAll('tbody input[type="checkbox"]')
    await rowCheckboxes[0].setValue(true)
    expect(wrapper.emitted('update:selectedKeys')?.[0]).toEqual([['r1']])

    // Select all on current page
    const headerCheckbox = wrapper.find('thead input[type="checkbox"]')
    await headerCheckbox.setValue(true)
    expect(wrapper.emitted('update:selectedKeys')?.[1]).toEqual([['r1', 'r2']])

    // Navigate to page 2
    const page2Btn = wrapper.findAll('.ge-pg-btn').find((b) => b.text().trim() === '2')
    await page2Btn.trigger('click')
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.find('tbody').text()).toContain('Gamma')

    // Empty state
    await wrapper.setProps({ items: [], emptyTitle: 'No rows here' })
    expect(wrapper.find('.ge-empty-title').text()).toBe('No rows here')
  })

  it('MemberTable filters by search (resetting to page 1), emits update:selectedKeys, shows bulk bar, and renders empty state', async () => {
    const members = Array.from({ length: 12 }, (_, idx) => ({
      id: `m-${idx + 1}`,
      name: idx < 4 ? `Alice ${idx + 1}` : `Bob ${idx + 1}`,
      role: idx % 2 === 0 ? 'Lead' : 'Dev',
    }))

    const wrapper = mount(MemberTable, {
      props: {
        items: members,
        columns: [{ key: 'role', label: 'Role' }],
        pageSize: 3,
        pageSizeOptions: [3, 10],
        selectable: true,
        selectedKeys: [],
        rowClickable: true,
        rowSelectable: (item) => item.id !== 'm-2',
      },
    })

    expect(wrapper.findAll('tbody tr')).toHaveLength(3)

    // Clicking a row forwards both (item, index)
    await wrapper.find('tbody tr').trigger('click')
    expect(wrapper.emitted('row-click')?.[0]).toEqual([members[0], 0])

    // Go to page 2 first
    const page2Btn = wrapper.findAll('.ge-pg-btn').find((b) => b.text().trim() === '2')
    await page2Btn.trigger('click')
    expect(wrapper.find('tbody').text()).toContain('Alice 4')

    // Search 'Alice' (matches 4 items = 2 pages) -> must reset back to page 1 showing Alice 1..3
    const searchInput = wrapper.find('.ge-search-in')
    await searchInput.setValue('Alice')
    await nextTick()
    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
    expect(wrapper.find('tbody').text()).toContain('Alice 1')
    expect(wrapper.find('tbody').text()).not.toContain('Alice 4')

    // Select all on current filtered page skips rowSelectable=false (m-2) -> emits ['m-1', 'm-3']
    await wrapper.find('thead input[type="checkbox"]').setValue(true)
    expect(wrapper.emitted('update:selectedKeys')?.[0]).toEqual([['m-1', 'm-3']])

    // Updating selectedKeys reveals bulk actions bar
    await wrapper.setProps({ selectedKeys: ['m-1', 'm-3'] })
    expect(wrapper.find('.ge-mt-bulk-cnt').text()).toContain('2')

    // Non-matching query displays filtered empty state
    await searchInput.setValue('NoSuchMember')
    await nextTick()
    expect(wrapper.find('.ge-empty-title').text()).toBe('没有匹配的记录')
  })
})

describe('StageRail & DetailHero (0-based indexing)', () => {
  it('StageRail uses 0-based currentStep/activeStep and emits { item, index, key } on click', async () => {
    const items = [
      { key: 'plan', label: 'Plan', selectable: true },
      { key: 'build', label: 'Build', selectable: true },
      { key: 'launch', label: 'Launch', selectable: false },
    ]
    const wrapper = mount(StageRail, {
      props: { items, currentStep: 1, activeStep: 1 },
    })

    const steps = wrapper.findAll('.ge-sr-step')
    expect(steps).toHaveLength(3)
    expect(steps[0].classes()).toContain('is-done')
    expect(steps[0].find('.ge-sr-num').text()).toBe('1')
    expect(steps[1].classes()).toContain('is-current')
    expect(steps[1].attributes('aria-current')).toBe('step')
    expect(steps[1].find('.ge-sr-num').text()).toBe('2')
    expect(steps[2].classes()).toContain('is-future')
    expect(steps[2].element.tagName).toBe('SPAN')

    await steps[0].trigger('click')
    expect(wrapper.emitted('select')?.[0]).toEqual([{ item: items[0], index: 0, key: 'plan' }])

    // Read-only string items still preserve 0-based is-done / is-current / is-future classes & aria-current
    const readonlyRail = mount(StageRail, {
      props: { items: ['Plan', 'Build', 'Launch'], currentStep: 1 },
    })
    const roSteps = readonlyRail.findAll('.ge-sr-step')
    expect(roSteps[0].classes()).toContain('is-done')
    expect(roSteps[1].classes()).toContain('is-current')
    expect(roSteps[1].attributes('aria-current')).toBe('step')
    expect(roSteps[2].classes()).toContain('is-future')
  })

  it('DetailHero emits 0-based @select-step in both flat and card variants and respects interactiveSteps=false', async () => {
    const readonlyFlatHero = mount(DetailHero, {
      props: {
        title: 'Project Readonly',
        variant: 'flat',
        steps: ['Init', 'Dev', 'Release'],
        currentStep: 1,
        activeStep: 1,
      },
    })
    expect(readonlyFlatHero.findAll('button.ge-sr-step')).toHaveLength(0)

    const flatHero = mount(DetailHero, {
      props: {
        title: 'Project Alpha',
        variant: 'flat',
        steps: ['Init', 'Dev', 'Release'],
        currentStep: 1,
        activeStep: 1,
        interactiveSteps: true,
      },
    })

    const flatBtns = flatHero.findAll('button.ge-sr-step')
    expect(flatBtns).toHaveLength(2) // steps 0 and 1 are selectable; step 2 is future non-selectable
    await flatBtns[0].trigger('click')
    expect(flatHero.emitted('select-step')?.[0]).toEqual([0])

    const cardHero = mount(DetailHero, {
      props: {
        title: 'Project Beta',
        variant: 'card',
        steps: ['Init', 'Dev', 'Release'],
        currentStep: 1,
        activeStep: 1,
        interactiveSteps: true,
      },
    })

    const cardSteps = cardHero.findAll('button.ge-dh-step')
    expect(cardSteps).toHaveLength(3)
    expect(cardSteps[1].classes()).toContain('current')
    expect(cardSteps[1].attributes('aria-current')).toBe('step')
    expect(cardSteps[2].attributes('disabled')).toBeDefined()

    await cardSteps[0].trigger('click')
    expect(cardHero.emitted('select-step')?.[0]).toEqual([0])
    await cardSteps[2].trigger('click')
    expect(cardHero.emitted('select-step')).toHaveLength(1)
  })
})

describe('ConflictResolver', () => {
  it('emits @resolve(key, "server" | "local") when user chooses server or draft value', async () => {
    const wrapper = mount(ConflictResolver, {
      props: {
        items: [
          { key: 'title', label: 'Title', serverValue: 'Server V2', draftValue: 'Local Draft' },
        ],
      },
    })

    const btns = wrapper.findAll('.ge-conflict-acts button')
    expect(btns).toHaveLength(2)
    await btns[0].trigger('click')
    await btns[1].trigger('click')

    expect(wrapper.emitted('resolve')).toEqual([
      ['title', 'server'],
      ['title', 'local'],
    ])
  })
})

describe('DigestCard & DigestPanel', () => {
  const makeReport = (version = 1) => ({
    id: 'rep-1',
    title: 'Core Engine',
    reportDate: '2026-12-17',
    currentVersion: version,
    versionCount: version,
    updatedAt: `2026-12-17T08:0${version}:00Z`,
    latest: {
      version,
      source: version === 1 ? 'auto' : 'revision',
      headline: `Digest v${version}`,
      summary: 'Summary body',
      sourceStats: { git_commits: 4, tickets: 2 },
      items: [
        { id: 'i1', title: 'Core Engine: Build cache', status: 'done', detail: 'Cut build time in half' },
      ],
    },
    rawItems: [
      { id: 'raw-1', source: 'git_commits', title: 'feat: cache', actorName: 'Alice', time: '2026-12-17T07:30:00Z' },
    ],
  })

  it('DigestCard injects business vocabulary strictly via sourceLabels / sourcesSummary props with zero internal defaults', async () => {
    // Without sourceLabels: falls back strictly to raw keys, zero internal domain words
    const plain = mount(DigestCard, {
      props: { report: makeReport(1) },
    })
    expect(plain.find('.ge-dg-sources').text()).toBe('git_commits 4 · tickets 2')
    expect(plain.text()).not.toMatch(/Studio Hub|QQ|飞书|oaboard|rdboard/i)

    // With custom sourceLabels prop
    const labeled = mount(DigestCard, {
      props: {
        report: makeReport(1),
        sourceLabels: { git_commits: 'Commits', tickets: 'Issues' },
      },
    })
    expect(labeled.find('.ge-dg-sources').text()).toBe('Commits 4 · Issues 2')

    // Raw items toggle uses injected sourceLabels
    await labeled.find('.ge-dg-raw-toggle').trigger('click')
    expect(labeled.find('.ge-dg-raw-src').text()).toBe('Commits')

    // With explicit sourcesSummary prop (function form)
    const customSummary = mount(DigestCard, {
      props: {
        report: makeReport(1),
        sourcesSummary: (ver) => [{ key: 'custom', label: 'Total Sources', value: ver.sourceStats.git_commits + ver.sourceStats.tickets }],
      },
    })
    expect(customSummary.find('.ge-dg-sources').text()).toBe('Total Sources 6')

    // Version history loading switches displayed version cleanly
    const v2Report = makeReport(2)
    const loadVersions = vi.fn(async () => [
      { version: 2, source: 'revision', headline: 'Digest v2', summary: 'Updated' },
      { version: 1, source: 'auto', headline: 'Digest v1', summary: 'Original' },
    ])
    const withHistory = mountAttached(DigestCard, {
      props: { report: v2Report, loadVersions },
    })
    const histBtn = withHistory.findAll('button').find((b) => b.text().includes('历史版本'))
    expect(histBtn).toBeDefined()
    await histBtn.trigger('click')
    await nextTick()
    await nextTick()
    expect(loadVersions).toHaveBeenCalledWith('rep-1')
    expect(withHistory.find('.ge-select-trigger').exists()).toBe(true)
  })

  it('[P2-2] DigestPanel preserves revision draft across failed submits and closes dialog only after currentVersion increments', async () => {
    const wrapper = mountAttached(DigestPanel, {
      props: {
        reports: [makeReport(1)],
        canEdit: true,
        ready: true,
        busy: false,
      },
    })

    // 1. Click Revise button on card -> revision dialog opens
    const reviseBtn = wrapper.findAll('button').find((b) => b.text().includes('修订'))
    expect(reviseBtn).toBeDefined()
    await reviseBtn.trigger('click')
    await nextTick()

    const dialog = () => document.body.querySelector('[role="dialog"]')
    expect(dialog()).not.toBeNull()

    // 2. Enter revision feedback and submit
    const textarea = dialog().querySelector('textarea')
    textarea.value = 'Add benchmark metrics'
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    const form = dialog().querySelector('form')
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await nextTick()

    expect(wrapper.emitted('revise')?.[0]).toEqual([
      { report: makeReport(1), feedback: 'Add benchmark metrics' },
    ])
    // Dialog must remain open while async revision runs
    expect(dialog()).not.toBeNull()

    // 3. Simulate async failure: busy true -> false without bumping currentVersion
    await wrapper.setProps({ busy: true })
    await nextTick()
    await wrapper.setProps({ busy: false })
    await nextTick()

    // Dialog stays open AND draft text is preserved for instant retry
    expect(dialog()).not.toBeNull()
    expect(dialog().querySelector('textarea').value).toBe('Add benchmark metrics')

    // 4. Close dialog manually and re-open -> draft is restored from revDrafts
    dialog().querySelector('.ge-dlg-close').click()
    await nextTick()
    expect(dialog()).toBeNull()

    await reviseBtn.trigger('click')
    await nextTick()
    expect(dialog()).not.toBeNull()
    expect(dialog().querySelector('textarea').value).toBe('Add benchmark metrics')

    // 5. Retry submit -> busy true -> server succeeds and reports updates with currentVersion=2
    dialog().querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await nextTick()
    expect(wrapper.emitted('revise')).toHaveLength(2)

    await wrapper.setProps({ busy: true })
    await nextTick()
    await wrapper.setProps({ reports: [makeReport(2)], busy: false })
    await nextTick()

    // Dialog automatically closes once currentVersion increments
    expect(dialog()).toBeNull()
  })
})
