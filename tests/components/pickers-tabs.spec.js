import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import {
  DatePicker,
  FilterChips,
  SearchInput,
  SegmentedTabs,
  Select,
  SettingsLayout,
  TimePicker,
  UnderlineTabs,
  closeActivePopover,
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
  closeActivePopover()
  document.body.innerHTML = ''
})

describe('Select', () => {
  it('opens listbox, shows search input for >10 options, filters options, and navigates/selects with keyboard skipping disabled items', async () => {
    const options = Array.from({ length: 12 }, (_, idx) => ({
      value: `opt-${idx + 1}`,
      label: `Option ${idx + 1}`,
      disabled: idx === 1, // Option 2 is disabled
    }))

    const wrapper = mountAttached(Select, {
      props: { modelValue: 'opt-1', options },
    })

    const trigger = wrapper.find('.ge-select-trigger')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.text()).toContain('Option 1')

    await trigger.trigger('click')
    await nextTick()
    expect(trigger.attributes('aria-expanded')).toBe('true')

    const listbox = document.body.querySelector('[role="listbox"]')
    expect(listbox).not.toBeNull()

    // >10 options automatically enables search input
    const searchInput = listbox.querySelector('.ge-select-search-input')
    expect(searchInput).not.toBeNull()
    expect(listbox.querySelectorAll('[role="option"]')).toHaveLength(12)

    // ArrowDown from opt-1 (idx 0) must skip disabled opt-2 (idx 1) and land on opt-3 (idx 2)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    await nextTick()
    const activeOpt = listbox.querySelector('.ge-select-opt.active')
    expect(activeOpt?.textContent).toContain('Option 3')

    // Enter selects opt-3 and closes popover
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['opt-3'])
    expect(wrapper.emitted('change')?.[0]).toEqual(['opt-3'])
    expect(document.body.querySelector('[role="listbox"]')).toBeNull()

    // Re-open, type query to filter list, and press Escape to close
    await trigger.trigger('click')
    await nextTick()
    const search2 = document.body.querySelector('.ge-select-search-input')
    search2.value = 'Option 12'
    search2.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    const filteredOpts = document.body.querySelectorAll('[role="option"]')
    expect(filteredOpts).toHaveLength(1)
    expect(filteredOpts[0].textContent).toContain('Option 12')

    // Non-matching query displays empty message
    search2.value = 'no-match-xyz'
    search2.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    expect(document.body.querySelectorAll('[role="option"]')).toHaveLength(0)
    expect(document.body.querySelector('.ge-select-empty')?.textContent).toBe('无匹配选项')

    // Escape closes without emitting another selection
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('[role="listbox"]')).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })
})

describe('DatePicker', () => {
  it('enforces min/max bounds and month stepping', async () => {
    const wrapper = mountAttached(DatePicker, {
      props: { modelValue: '2026-06-15', min: '2026-06-10', max: '2026-06-20' },
    })

    await wrapper.find('.ge-date-trigger').trigger('click')
    await nextTick()

    const beforeMin = document.body.querySelector('.ge-date-day[data-ymd="2026-06-05"]')
    const afterMax = document.body.querySelector('.ge-date-day[data-ymd="2026-06-25"]')
    expect(beforeMin?.disabled).toBe(true)
    expect(afterMax?.disabled).toBe(true)

    beforeMin.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    // Step to next month (2026-07)
    const nextMonthBtn = document.body.querySelector('button[aria-label="下个月"]')
    nextMonthBtn.click()
    await nextTick()
    expect(document.body.querySelector('.ge-date-head strong')?.textContent).toContain('2026年 7月')
  })

  it('picks a day, supports Today / Clear buttons, and navigates calendar grid with keyboard arrows + Enter', async () => {
    const wrapper = mountAttached(DatePicker, {
      props: { modelValue: '2026-06-10', clearable: true },
    })

    const trigger = wrapper.find('.ge-date-trigger')
    expect(trigger.text()).toContain('2026-06-10')

    // Open and click a specific day cell
    await trigger.trigger('click')
    await nextTick()
    const day15 = document.body.querySelector('.ge-date-day[data-ymd="2026-06-15"]')
    expect(day15).not.toBeNull()
    day15.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['2026-06-15'])
    expect(wrapper.emitted('change')?.[0]).toEqual(['2026-06-15'])
    expect(document.body.querySelector('.ge-date-pop')).toBeNull()

    // Re-open and click Clear
    await trigger.trigger('click')
    await nextTick()
    const clearBtn = [...document.body.querySelectorAll('.ge-date-foot button')].find((b) =>
      b.textContent.includes('清除'),
    )
    expect(clearBtn).toBeDefined()
    clearBtn.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([''])
    expect(wrapper.emitted('change')?.[1]).toEqual([''])

    // Re-open and click Today
    await trigger.trigger('click')
    await nextTick()
    const todayBtn = [...document.body.querySelectorAll('.ge-date-foot button')].find((b) =>
      b.textContent.includes('今天'),
    )
    expect(todayBtn).toBeDefined()
    todayBtn.click()
    await nextTick()
    const pickedToday = wrapper.emitted('update:modelValue')?.[2]?.[0]
    expect(pickedToday).toMatch(/^\d{4}-\d{2}-\d{2}$/)

    // Keyboard navigation: start from 2026-06-10, ArrowRight -> 2026-06-11, ArrowDown -> 2026-06-18, Enter -> select
    await wrapper.setProps({ modelValue: '2026-06-10' })
    await trigger.trigger('click')
    await nextTick()

    const grid = document.body.querySelector('.ge-date-grid')
    expect(grid).not.toBeNull()
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await nextTick()
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    await nextTick()

    const focusedCell = document.body.querySelector('.ge-date-day[data-ymd="2026-06-18"]')
    expect(focusedCell?.getAttribute('tabindex')).toBe('0')
    focusedCell.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()

    expect(wrapper.emitted('update:modelValue')?.[3]).toEqual(['2026-06-18'])
    expect(wrapper.emitted('change')?.[3]).toEqual(['2026-06-18'])
    expect(document.body.querySelector('.ge-date-pop')).toBeNull()
  })
})

describe('TimePicker', () => {
  it('selects preset time and custom hour/minute cleanly', async () => {
    const wrapper = mountAttached(TimePicker, {
      props: { modelValue: '09:00' },
    })

    const trigger = wrapper.find('.ge-time-trigger')
    await trigger.trigger('click')
    await nextTick()

    const presetBtn = [...document.body.querySelectorAll('.ge-time-chip')].find(
      (b) => b.textContent.trim() === '14:00',
    )
    expect(presetBtn).toBeDefined()
    presetBtn.click()
    await nextTick()

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['14:00'])
    expect(wrapper.emitted('change')?.[0]).toEqual(['14:00'])
    expect(document.body.querySelector('.ge-time-pop')).toBeNull()

    // Re-open and pick hour 10 then minute 30
    await wrapper.setProps({ modelValue: '14:00' })
    await trigger.trigger('click')
    await nextTick()

    const cols = document.body.querySelectorAll('.ge-time-col')
    const hour10 = [...cols[0].querySelectorAll('.ge-time-cell')].find((b) => b.textContent.trim() === '10')
    hour10.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['10:00'])
    // Panel stays open after picking hour so user can pick minute
    expect(document.body.querySelector('.ge-time-pop')).not.toBeNull()

    await wrapper.setProps({ modelValue: '10:00' })
    const min30 = [...cols[1].querySelectorAll('.ge-time-cell')].find((b) => b.textContent.trim() === '30')
    min30.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[2]).toEqual(['10:30'])
    expect(document.body.querySelector('.ge-time-pop')).toBeNull()
  })
})

describe('SegmentedTabs & UnderlineTabs Roving Tabindex and keyboard A11y', () => {
  const TAB_ITEMS = [
    { value: 'overview', label: 'Overview', icon: 'dashboard' },
    { value: 'locked', label: 'Locked', icon: 'lock', disabled: true },
    { value: 'tasks', label: 'Tasks', icon: 'check_circle', count: 4 },
    { value: 'files', label: 'Files', icon: 'folder' },
  ]

  it('SegmentedTabs maintains roving tabindex and skips disabled tabs on ArrowRight/ArrowLeft/Home/End', async () => {
    const Host = defineComponent({
      setup() {
        const active = ref('overview')
        return () =>
          h(SegmentedTabs, {
            modelValue: active.value,
            items: TAB_ITEMS,
            'onUpdate:modelValue': (v) => {
              active.value = v
            },
          })
      },
    })

    const wrapper = mountAttached(Host)
    const tablist = wrapper.find('[role="tablist"]')
    expect(tablist.exists()).toBe(true)

    const tabs = () => wrapper.findAll('[role="tab"]')
    expect(tabs()).toHaveLength(4)
    expect(tabs()[0].attributes('aria-selected')).toBe('true')
    expect(tabs()[0].attributes('tabindex')).toBe('0')
    expect(tabs()[1].attributes('tabindex')).toBe('-1')
    expect(tabs()[2].attributes('tabindex')).toBe('-1')
    expect(tabs()[3].attributes('tabindex')).toBe('-1')

    // ArrowRight from index 0 skips disabled index 1 -> index 2 ('tasks')
    await tabs()[0].trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    expect(tabs()[2].attributes('aria-selected')).toBe('true')
    expect(tabs()[2].attributes('tabindex')).toBe('0')
    expect(tabs()[0].attributes('tabindex')).toBe('-1')

    // End jumps to last enabled tab ('files')
    await tabs()[2].trigger('keydown', { key: 'End' })
    await nextTick()
    expect(tabs()[3].attributes('aria-selected')).toBe('true')
    expect(tabs()[3].attributes('tabindex')).toBe('0')

    // ArrowRight wraps to first enabled ('overview')
    await tabs()[3].trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    expect(tabs()[0].attributes('aria-selected')).toBe('true')

    // ArrowLeft wraps back to last enabled ('files')
    await tabs()[0].trigger('keydown', { key: 'ArrowLeft' })
    await nextTick()
    expect(tabs()[3].attributes('aria-selected')).toBe('true')

    // Home returns to first enabled ('overview')
    await tabs()[3].trigger('keydown', { key: 'Home' })
    await nextTick()
    expect(tabs()[0].attributes('aria-selected')).toBe('true')
  })

  it('UnderlineTabs enforces roving tabindex, keyboard navigation skipping disabled, hideIcons, and #actions slot', async () => {
    const Host = defineComponent({
      setup() {
        const active = ref('overview')
        return () =>
          h(
            UnderlineTabs,
            {
              modelValue: active.value,
              items: TAB_ITEMS,
              hideIcons: true,
              variant: 'prominent',
              'onUpdate:modelValue': (v) => {
                active.value = v
              },
            },
            {
              actions: () => h('button', { type: 'button', class: 'custom-act' }, 'Export'),
            },
          )
      },
    })

    const wrapper = mountAttached(Host)
    expect(wrapper.find('.ge-utabs-bar').classes()).toContain('is-prominent')
    expect(wrapper.find('.custom-act').text()).toBe('Export')
    expect(wrapper.find('.ge-utab .ms').exists()).toBe(false)

    const tabs = () => wrapper.findAll('[role="tab"]')
    expect(tabs()[0].attributes('aria-selected')).toBe('true')
    expect(tabs()[0].attributes('tabindex')).toBe('0')
    expect(tabs()[2].attributes('tabindex')).toBe('-1')

    // ArrowRight skips disabled tab 1 -> tab 2
    await tabs()[0].trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    expect(tabs()[2].attributes('aria-selected')).toBe('true')
    expect(tabs()[2].attributes('tabindex')).toBe('0')
    expect(tabs()[0].attributes('tabindex')).toBe('-1')

    // ArrowLeft skips disabled tab 1 -> tab 0
    await tabs()[2].trigger('keydown', { key: 'ArrowLeft' })
    await nextTick()
    expect(tabs()[0].attributes('aria-selected')).toBe('true')

    // End -> tab 3, Home -> tab 0
    await tabs()[0].trigger('keydown', { key: 'End' })
    await nextTick()
    expect(tabs()[3].attributes('aria-selected')).toBe('true')
    await tabs()[3].trigger('keydown', { key: 'Home' })
    await nextTick()
    expect(tabs()[0].attributes('aria-selected')).toBe('true')
  })
})

describe('FilterChips & SearchInput', () => {
  it('FilterChips handles single select, multi select, and disabled items', async () => {
    const items = [
      { value: 'all', label: 'All' },
      { value: 'active', label: 'Active' },
      { value: 'archived', label: 'Archived', disabled: true },
    ]

    const single = mount(FilterChips, { props: { modelValue: 'all', items } })
    const singleBtns = single.findAll('.ge-chip')
    expect(singleBtns[0].attributes('aria-pressed')).toBe('true')
    await singleBtns[2].trigger('click')
    expect(single.emitted('update:modelValue')).toBeUndefined()
    await singleBtns[1].trigger('click')
    expect(single.emitted('update:modelValue')?.[0]).toEqual(['active'])

    const multi = mount(FilterChips, { props: { modelValue: ['all'], items, multiple: true } })
    const multiBtns = multi.findAll('.ge-chip')
    await multiBtns[1].trigger('click')
    expect(multi.emitted('update:modelValue')?.[0]).toEqual([['all', 'active']])

    await multi.setProps({ modelValue: ['all', 'active'] })
    await multiBtns[0].trigger('click')
    expect(multi.emitted('update:modelValue')?.[1]).toEqual([['active']])
  })

  it('SearchInput updates modelValue and clears via button or Escape key', async () => {
    const wrapper = mount(SearchInput, { props: { modelValue: '' } })
    expect(wrapper.find('.ge-search-clear').exists()).toBe(false)

    await wrapper.find('.ge-search-in').setValue('alpha')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['alpha'])

    await wrapper.setProps({ modelValue: 'alpha' })
    const clearBtn = wrapper.find('.ge-search-clear')
    expect(clearBtn.exists()).toBe(true)
    await clearBtn.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([''])
    expect(wrapper.emitted('clear')).toHaveLength(1)

    await wrapper.setProps({ modelValue: 'beta' })
    await wrapper.find('.ge-search-in').trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('update:modelValue')?.[2]).toEqual([''])
    expect(wrapper.emitted('clear')).toHaveLength(2)
  })
})

describe('SettingsLayout', () => {
  it('renders optional group headers, count/tag badges, and semantic dots while preserving flat compatibility', async () => {
    const flat = mount(SettingsLayout, {
      props: {
        modelValue: 'general',
        sections: [
          { id: 'general', label: 'General', dirty: true },
          { id: 'danger', label: 'Danger', danger: true, conflict: true },
        ],
      },
    })
    expect(flat.findAll('.ge-st-nav-group-label')).toHaveLength(0)
    expect(flat.find('.ge-st-dot.is-dirty').exists()).toBe(true)
    expect(flat.find('.ge-st-dot.is-conflict').exists()).toBe(true)

    const grouped = mount(SettingsLayout, {
      props: {
        modelValue: 'overview',
        sections: [
          { id: 'overview', label: 'Overview', group: 'Runtime', count: 2, badgeTone: 'info' },
          { id: 'rules', label: 'Rules', group: 'Governance', tag: 'Draft', badgeTone: 'warning' },
          { id: 'alerts', label: 'Alerts', group: 'Governance', dotTone: 'error', statusTitle: 'Attention needed' },
        ],
      },
    })
    const groupLabels = grouped.findAll('.ge-st-nav-group-label').map((el) => el.text())
    expect(groupLabels).toEqual(['Runtime', 'Governance'])
    expect(grouped.findAll('.ge-st-mobile-group-label').map((el) => el.text())).toEqual(['Runtime', 'Governance'])
    expect(grouped.find('.ge-st-count.is-info').text()).toBe('2')
    expect(grouped.find('.ge-st-tag.is-warning').text()).toBe('Draft')
    expect(grouped.find('.ge-st-dot.is-error').exists()).toBe(true)

    await grouped.findAll('.ge-st-nav-item')[1].trigger('click')
    expect(grouped.emitted('update:modelValue')?.[0]).toEqual(['rules'])
    expect(grouped.emitted('select')?.[0]).toEqual(['rules'])
  })
})
