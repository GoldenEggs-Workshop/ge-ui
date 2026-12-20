// Pure date-grid helpers for binary daily activity calendars (UTC-safe, zero timezone drift).

const YMD_RE = /^\d{4}-\d{2}-\d{2}$/
const DAY_MS = 86_400_000

export function isValidYmd(value) {
  if (typeof value !== 'string' || !YMD_RE.test(value)) return false
  const ms = Date.parse(`${value}T00:00:00Z`)
  return Number.isFinite(ms) && new Date(ms).toISOString().startsWith(value)
}

export function formatLocalYmd(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function utcMsFromYmd(ymd) {
  return Date.parse(`${ymd}T00:00:00Z`)
}

function ymdFromUtcMs(ms) {
  return new Date(ms).toISOString().slice(0, 10)
}

/**
 * Build a Monday-aligned week-column binary activity grid ending on `endDate`.
 * Strictly binary (`active: boolean`), never intensity-graded.
 */
export function buildActivityHeatmapGrid({
  activeDates = [],
  endDate = '',
  weeks = 16,
  monthNames = null,
} = {}) {
  const safeWeeks = Math.max(4, Math.min(53, Math.round(Number(weeks) || 16)))
  const resolvedEnd = isValidYmd(endDate) ? endDate : formatLocalYmd()
  const endMs = utcMsFromYmd(resolvedEnd)
  const endDay = new Date(endMs).getUTCDay() // 0=Sun..6=Sat
  const mondayOffset = (endDay + 6) % 7 // 0=Mon..6=Sun
  const currentWeekMondayMs = endMs - mondayOffset * DAY_MS
  const gridStartMs = currentWeekMondayMs - (safeWeeks - 1) * 7 * DAY_MS

  const activeSet = new Set()
  for (const d of Array.isArray(activeDates) ? activeDates : []) {
    if (isValidYmd(d)) activeSet.add(d)
  }

  const MIN_MONTH_LABEL_GAP = 3
  const columns = []
  let activeCount = 0
  let totalDays = 0
  let prevMonthKey = ''
  let lastLabelWeek = -99

  for (let w = 0; w < safeWeeks; w++) {
    const weekStartMs = gridStartMs + w * 7 * DAY_MS
    const days = []
    let monthLabel = ''
    for (let d = 0; d < 7; d++) {
      const ms = weekStartMs + d * DAY_MS
      const ymd = ymdFromUtcMs(ms)
      const isFuture = ms > endMs
      const active = !isFuture && activeSet.has(ymd)
      if (!isFuture) {
        totalDays++
        if (active) activeCount++
      }
      if (!isFuture && !monthLabel) {
        const dt = new Date(ms)
        const monthKey = `${dt.getUTCFullYear()}-${dt.getUTCMonth()}`
        const isFirstWeekOrMonthStart = w === 0 || dt.getUTCDate() === 1
        if (monthKey !== prevMonthKey && (isFirstWeekOrMonthStart || d === 0)) {
          const mIdx = dt.getUTCMonth()
          const candidateLabel = Array.isArray(monthNames) && monthNames[mIdx]
            ? monthNames[mIdx]
            : `${mIdx + 1}月`
          // Suppress month label on the last 2 columns (when >= 6 weeks) so 3-char labels
          // ("10月"/"11月"/"12月"/"Dec", spanning ~2.5 columns in compact/fluid grids) never clip at the right edge.
          const maxLabelCol = safeWeeks >= 6 ? safeWeeks - 2 : safeWeeks - 1
          if (w < maxLabelCol) {
            // Prevent adjacent or near-adjacent month labels from overlapping
            // (3-char labels like "10月"/"11月"/"12月" span ~2.5 columns in compact mode).
            if (w - lastLabelWeek < MIN_MONTH_LABEL_GAP && lastLabelWeek >= 0 && columns[lastLabelWeek]?.monthLabel) {
              columns[lastLabelWeek].monthLabel = ''
            }
            monthLabel = candidateLabel
            lastLabelWeek = w
          }
          prevMonthKey = monthKey
        }
      }
      days.push({
        date: ymd,
        active,
        isFuture,
        weekday: d, // 0=Mon..6=Sun
      })
    }
    columns.push({
      weekIndex: w,
      startDate: days[0].date,
      monthLabel,
      days,
    })
  }

  return {
    columns,
    startDate: ymdFromUtcMs(gridStartMs),
    endDate: resolvedEnd,
    weeks: safeWeeks,
    activeCount,
    totalDays,
  }
}

/**
 * Compute how many week columns fit cleanly across a given container width
 * so the grid stretches flush edge-to-edge without trailing whitespace.
 */
export function computeAutoHeatmapWeeks({
  containerWidth = 0,
  compact = false,
  minWeeks = 12,
  maxWeeks = 52,
  fallbackWeeks = 16,
} = {}) {
  const safeMin = Math.max(4, Math.min(52, Math.round(Number(minWeeks) || 12)))
  const safeMax = Math.max(safeMin, Math.min(53, Math.round(Number(maxWeeks) || 52)))
  const width = Number(containerWidth)
  if (!Number.isFinite(width) || width <= 0) {
    return Math.max(safeMin, Math.min(safeMax, Math.round(Number(fallbackWeeks) || 16)))
  }
  const weekdayTrack = 20
  const gap = compact ? 2.5 : 3
  const pitch = compact ? 13 : 15
  const available = width - weekdayTrack
  if (available <= 0) return safeMin
  const raw = Math.floor((available + gap) / pitch)
  return Math.max(safeMin, Math.min(safeMax, raw))
}

export function formatElapsedDuration(seconds, localeCode = 'zh-CN') {
  const s = Math.max(0, Math.floor(Number(seconds) || 0))
  const isEn = localeCode === 'en-US'
  if (s < 60) return isEn ? `${s}s` : `${s} 秒`
  const m = Math.floor(s / 60)
  const rem = s % 60
  return isEn ? `${m}m ${String(rem).padStart(2, '0')}s` : `${m} 分 ${rem} 秒`
}
