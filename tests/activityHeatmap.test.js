import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { buildActivityHeatmapGrid } from '../utils/activityHeatmap.js'

describe('buildActivityHeatmapGrid month label spacing', () => {
  it('never places two month labels closer than 3 columns apart across a full year', () => {
    const startMs = Date.parse('2026-01-01T00:00:00Z')
    for (const weeks of [8, 12, 14, 16, 20, 26, 52]) {
      for (let dayOffset = 0; dayOffset < 365; dayOffset++) {
        const endDate = new Date(startMs + dayOffset * 86_400_000).toISOString().slice(0, 10)
        const grid = buildActivityHeatmapGrid({ endDate, weeks })
        const labeledIndices = grid.columns
          .filter((col) => Boolean(col.monthLabel))
          .map((col) => col.weekIndex)

        for (let i = 1; i < labeledIndices.length; i++) {
          const gap = labeledIndices[i] - labeledIndices[i - 1]
          assert.ok(
            gap >= 3,
            `overlap risk for endDate=${endDate} weeks=${weeks}: labels at col ${labeledIndices[i - 1]} and ${labeledIndices[i]} (gap=${gap})`,
          )
        }
      }
    }
  })

  it('drops leading partial month label when next month starts 2 columns later', () => {
    // 2026-12-20 with weeks=14 starts on Mon 2026-09-14 (col 0) and Oct 1 falls on col 2.
    const grid = buildActivityHeatmapGrid({ endDate: '2026-12-20', weeks: 14 })
    assert.equal(grid.columns[0].monthLabel, '')
    assert.equal(grid.columns[2].monthLabel, '10月')
  })
})
