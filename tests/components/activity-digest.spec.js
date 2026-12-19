import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import {
  ActivityHeatmap,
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
