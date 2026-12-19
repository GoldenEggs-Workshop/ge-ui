import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import {
  ActivityHeatmap,
  ContextNotesCard,
  DigestCard,
  DigestPanel,
  buildActivityHeatmapGrid,
  formatElapsedDuration,
} from '../../index.js'

describe('ActivityHeatmap (strictly binary)', () => {
  it('builds a Monday-aligned grid and counts only active non-future days', () => {
    const grid = buildActivityHeatmapGrid({
      activeDates: ['2026-12-18', '2026-12-17', '2026-12-25', 'invalid-date'],
      endDate: '2026-12-19', // Saturday
      weeks: 8,
    })
    expect(grid.weeks).toBe(8)
    expect(grid.columns.length).toBe(8)
    expect(grid.activeCount).toBe(2)
    // Last column has Sunday 2026-12-20 marked future
    const lastCol = grid.columns[7]
    expect(lastCol.days[5].date).toBe('2026-12-19')
    expect(lastCol.days[5].isFuture).toBe(false)
    expect(lastCol.days[6].date).toBe('2026-12-20')
    expect(lastCol.days[6].isFuture).toBe(true)
  })

  it('renders strictly binary active/empty cells with zero intensity levels and emits select on click', async () => {
    const wrapper = mount(ActivityHeatmap, {
      props: {
        title: '近期活跃记录',
        activeDates: ['2026-12-18', '2026-12-15'],
        endDate: '2026-12-19',
        weeks: 6,
        selectedDate: '2026-12-18',
      },
    })

    const activeBtns = wrapper.findAll('button.ge-hm-cell.is-active')
    const emptyBtns = wrapper.findAll('button.ge-hm-cell.is-empty')
    expect(activeBtns.length).toBe(2)
    expect(emptyBtns.length).toBeGreaterThan(20)
    expect(wrapper.find('button.ge-hm-cell.is-selected').attributes('aria-pressed')).toBe('true')
    expect(wrapper.text()).toContain('2 天有记录')

    await activeBtns[0].trigger('click')
    expect(wrapper.emitted('select')?.[0]).toEqual(['2026-12-15'])
  })
})

describe('DigestCard & DigestPanel activeRun spinner and stage banner', () => {
  it('formats elapsed durations cleanly for zh-CN and en-US', () => {
    expect(formatElapsedDuration(12, 'zh-CN')).toBe('12 秒')
    expect(formatElapsedDuration(75, 'zh-CN')).toBe('1 分 15 秒')
    expect(formatElapsedDuration(65, 'en-US')).toBe('1m 05s')
  })

  it('renders live generating banner with spinner, stage label, and elapsed timer on DigestCard without blocking read', () => {
    const startedAt = new Date(Date.now() - 14_000).toISOString()
    const wrapper = mount(DigestCard, {
      props: {
        date: '2026-12-18',
        canEdit: true,
        ready: true,
        activeRun: {
          id: 'job-1',
          status: 'running',
          stage: 'thinking',
          startedAt,
        },
        fallbackMeta: { title: '测试项目', subtitle: '研发' },
      },
    })

    const banner = wrapper.find('.ge-dg-run-banner')
    expect(banner.exists()).toBe(true)
    expect(banner.find('.ge-dg-spinner').exists()).toBe(true)
    expect(banner.text()).toContain('正在深度整理')
    expect(banner.text()).toContain('已耗时')
    // Generate button disabled while activeRun exists
    expect(wrapper.find('button.ge-btn').attributes('disabled')).toBeDefined()
    wrapper.unmount()
  })

  it('renders queued/running activeRuns banner on DigestPanel and forwards matching run to DigestCard', () => {
    const startedAt = new Date(Date.now() - 8_000).toISOString()
    const wrapper = mount(DigestPanel, {
      props: {
        canEdit: true,
        ready: true,
        today: '2026-12-19',
        reports: [
          {
            id: 'r1',
            reportDate: '2026-12-18',
            currentVersion: 1,
            latest: { version: 1, source: 'auto', headline: '昨日推进', summary: '完成构建', items: [] },
          },
        ],
        activeRuns: [
          { id: 'job-2', status: 'queued', stage: 'queued', date: '2026-12-18', createdAt: startedAt },
        ],
      },
    })

    expect(wrapper.find('.ge-dgp-run-banner.is-queued').exists()).toBe(true)
    expect(wrapper.find('.ge-dgp-run-banner').text()).toContain('2026-12-18')
    expect(wrapper.find('.ge-dgp-run-banner').text()).toContain('排队等待中')
    // Forwarded to matching DigestCard as well
    expect(wrapper.find('.ge-dg-run-banner.is-queued').exists()).toBe(true)
    wrapper.unmount()
  })
})

describe('ContextNotesCard collapsible read-only notes & zero-free-text flag dialog', () => {
  it('starts collapsed by default, toggles open, and emits preset flag without any free-text input', async () => {
    const wrapper = mount(ContextNotesCard, {
      attachTo: document.body,
      props: {
        title: '工作背景',
        items: [
          { id: 'c1', tag: '近期主攻', text: '主攻核心模块重构', pinned: true, meta: '2026-12-19' },
          { id: 'c2', tag: '持续卡点', text: '等待审核通过', flagged: true, meta: '2026-12-18' },
        ],
        flagOptions: [
          { value: 'outdated', label: '已过时' },
          { value: 'wrong_scope', label: '归属有误' },
          { value: 'inaccurate', label: '事实不准' },
        ],
      },
    })

    const headBtn = wrapper.find('button.ge-ctx-head')
    expect(headBtn.attributes('aria-expanded')).toBe('false')
    expect(headBtn.find('.ms.ge-ctx-chev').exists()).toBe(true)
    await headBtn.trigger('click')
    expect(headBtn.attributes('aria-expanded')).toBe('true')
    expect(wrapper.emitted('toggle')?.[0]).toEqual([true])
    expect(wrapper.findAll('li.ge-ctx-row').length).toBe(2)

    const flagBtns = wrapper.findAll('button.ge-ctx-flag-btn')
    expect(flagBtns.length).toBe(2)
    await flagBtns[0].trigger('click')

    // Zero free-text inputs/textareas inside the feedback dialog
    const dialogPanel = document.body.querySelector('.ge-dlg')
    expect(dialogPanel).not.toBeNull()
    expect(dialogPanel.querySelector('input, textarea')).toBeNull()

    const radios = dialogPanel.querySelectorAll('button[role="radio"]')
    expect(radios.length).toBe(3)
    radios[2].click()
    await wrapper.vm.$nextTick()

    const submitBtn = dialogPanel.querySelector('.ge-dlg-foot .ge-btn.filled')
    submitBtn.click()
    await wrapper.vm.$nextTick()

    expect(wrapper.emitted('flag')?.[0]).toEqual([{ id: 'c1', reason: 'inaccurate' }])
    wrapper.unmount()
  })

  it('closes DigestPanel revise dialog cleanly when async worker queues activeRun and avoids overlapping heatmap labels', async () => {
    // 2026-12-19 with 16 weeks starts around Mon 2026-08-31 -> col 0 & col 1 must NOT both carry month labels
    const grid = buildActivityHeatmapGrid({ endDate: '2026-12-19', weeks: 16 })
    for (let i = 1; i < grid.columns.length; i++) {
      if (grid.columns[i].monthLabel) {
        expect(grid.columns[i - 1].monthLabel).toBe('')
      }
    }

    const wrapper = mount(DigestPanel, {
      attachTo: document.body,
      props: {
        canEdit: true,
        ready: true,
        busy: false,
        today: '2026-12-19',
        reports: [
          {
            id: 'rep-async-1',
            reportDate: '2026-12-18',
            currentVersion: 1,
            latest: { version: 1, source: 'auto', headline: '昨日推进', summary: '完成构建', items: [] },
          },
        ],
        activeRuns: [],
      },
    })

    const reviseBtn = wrapper.findAll('button').find((b) => b.text().includes('反馈修订') || b.text().includes('修订'))
    expect(reviseBtn).toBeTruthy()
    await reviseBtn.trigger('click')
    const area = document.body.querySelector('.ge-dgp-dlg-area')
    expect(area).not.toBeNull()
    area.value = '补充联调进度'
    area.dispatchEvent(new Event('input'))
    await wrapper.vm.$nextTick()

    const form = document.body.querySelector('.ge-dgp-dlg-form')
    form.dispatchEvent(new Event('submit', { cancelable: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('revise')?.length).toBe(1)

    // Simulate async 202 worker queue: busy flips true -> false while activeRuns picks up queued run
    await wrapper.setProps({
      busy: true,
      activeRuns: [{ id: 'job-rev-1', status: 'queued', stage: 'queued', date: '2026-12-18' }],
    })
    await wrapper.setProps({ busy: false })
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('.ge-dgp-dlg-area')).toBeNull()
    wrapper.unmount()
  })
})
