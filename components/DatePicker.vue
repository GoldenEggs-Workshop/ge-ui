<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import {
  closeTopLayer,
  computePopoverStyle,
  openTopLayer,
  registerActivePopover,
  resolvePortalTarget,
  unregisterActivePopover,
} from '../utils/floatingPopover.js'
import { useLocale } from '../utils/locale.js'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: String, default: '' },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  todayText: { type: String, default: '' },
  clearText: { type: String, default: '' },
  clearable: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  inline: { type: Boolean, default: false },
  size: { type: String, default: 'md' }, // 'md' | 'sm'
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const locale = useLocale()

const resolvedPlaceholder = computed(() => props.placeholder || locale.value.datePicker.placeholder)
const resolvedTodayText = computed(() => props.todayText || locale.value.datePicker.today)
const resolvedClearText = computed(() => props.clearText || locale.value.datePicker.clear)
const resolvedAriaLabel = computed(() => props.ariaLabel || locale.value.datePicker.placeholder)
const weekdays = computed(() => locale.value.datePicker.weekdays)
const monthTitle = computed(() => locale.value.datePicker.monthTitle(viewYear.value, viewMonth.value + 1))

const triggerRef = ref(null)
const panelRef = ref(null)
const gridRef = ref(null)
const open = ref(false)
const portalTarget = ref('body')
const panelStyle = ref({})
const viewYear = ref(2026)
const viewMonth = ref(0) // 0..11
const focusedYmd = ref('')

function pad2(n) {
  return String(n).padStart(2, '0')
}

function formatYmd(y, m0, d) {
  return `${y}-${pad2(m0 + 1)}-${pad2(d)}`
}

function localToday() {
  const now = new Date()
  return formatYmd(now.getFullYear(), now.getMonth(), now.getDate())
}

function parseYmd(str) {
  const m = typeof str === 'string' && str.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  return { y: Number(m[1]), m0: Number(m[2]) - 1, d: Number(m[3]) }
}

function addDaysYmd(ymd, delta) {
  const p = parseYmd(ymd)
  if (!p) return ''
  const dt = new Date(Date.UTC(p.y, p.m0, p.d + delta))
  return formatYmd(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate())
}

const todayYmd = ref(localToday())
let midnightTimer = null

function refreshToday() {
  const next = localToday()
  if (todayYmd.value !== next) todayYmd.value = next
}

function clearMidnightTimer() {
  if (midnightTimer) {
    clearTimeout(midnightTimer)
    midnightTimer = null
  }
}

function scheduleMidnightRefresh() {
  clearMidnightTimer()
  const now = new Date()
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1)
  const delay = Math.max(1000, nextMidnight.getTime() - now.getTime())
  midnightTimer = setTimeout(() => {
    refreshToday()
    if (open.value) scheduleMidnightRefresh()
  }, delay)
}

function isDisabledDay(ymd) {
  if (props.min && ymd < props.min) return true
  if (props.max && ymd > props.max) return true
  return false
}

const canPickToday = computed(() => !isDisabledDay(todayYmd.value))

const cells = computed(() => {
  const y = viewYear.value
  const m0 = viewMonth.value
  const firstDay = new Date(Date.UTC(y, m0, 1))
  const startDow = (firstDay.getUTCDay() + 6) % 7 // Mon=0..Sun=6
  const daysInMonth = new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate()
  const prevDays = new Date(Date.UTC(y, m0, 0)).getUTCDate()

  const list = []
  for (let i = startDow - 1; i >= 0; i--) {
    const py = m0 === 0 ? y - 1 : y
    const pm = m0 === 0 ? 11 : m0 - 1
    const d = prevDays - i
    const ymd = formatYmd(py, pm, d)
    list.push({ ymd, day: d, other: true, disabled: isDisabledDay(ymd) })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const ymd = formatYmd(y, m0, d)
    list.push({ ymd, day: d, other: false, disabled: isDisabledDay(ymd) })
  }
  const remain = (7 - (list.length % 7)) % 7
  for (let d = 1; d <= remain; d++) {
    const ny = m0 === 11 ? y + 1 : y
    const nm = m0 === 11 ? 0 : m0 + 1
    const ymd = formatYmd(ny, nm, d)
    list.push({ ymd, day: d, other: true, disabled: isDisabledDay(ymd) })
  }
  return list
})

const activeTabYmd = computed(() => {
  const list = cells.value
  const cur = list.find((c) => c.ymd === focusedYmd.value && !c.disabled)
  if (cur) return cur.ymd
  const firstCurrent = list.find((c) => !c.other && !c.disabled)
  if (firstCurrent) return firstCurrent.ymd
  const firstAny = list.find((c) => !c.disabled)
  return firstAny ? firstAny.ymd : ''
})

function focusDayCell(ymd) {
  if (!ymd || !panelRef.value) return
  const btn = panelRef.value.querySelector(`.ge-date-day[data-ymd="${ymd}"]`)
  if (btn && !btn.disabled) btn.focus({ preventScroll: true })
}

function stepMonth(delta) {
  let m = viewMonth.value + delta
  let y = viewYear.value
  if (m < 0) {
    m = 11
    y--
  } else if (m > 11) {
    m = 0
    y++
  }
  viewYear.value = y
  viewMonth.value = m
  const cur = parseYmd(focusedYmd.value)
  const maxDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
  const targetDay = Math.min(cur ? cur.d : 1, maxDay)
  let candidate = formatYmd(y, m, targetDay)
  if (props.min && candidate < props.min) candidate = props.min
  if (props.max && candidate > props.max) candidate = props.max
  if (!isDisabledDay(candidate)) focusedYmd.value = candidate
  nextTick(updatePosition)
}

function moveFocusDays(delta) {
  const base = focusedYmd.value || activeTabYmd.value || props.modelValue || todayYmd.value
  let candidate = addDaysYmd(base, delta)
  if (!candidate) return
  if (props.min && candidate < props.min) candidate = props.min
  if (props.max && candidate > props.max) candidate = props.max
  if (isDisabledDay(candidate)) return

  const parsed = parseYmd(candidate)
  if (parsed && (parsed.y !== viewYear.value || parsed.m0 !== viewMonth.value)) {
    viewYear.value = parsed.y
    viewMonth.value = parsed.m0
  }
  focusedYmd.value = candidate
  nextTick(() => {
    updatePosition()
    focusDayCell(candidate)
  })
}

function onGridKeyDown(e) {
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    moveFocusDays(-1)
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    moveFocusDays(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    moveFocusDays(-7)
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    moveFocusDays(7)
  } else if (e.key === 'Enter' || e.key === ' ') {
    const targetYmd = e.target?.getAttribute?.('data-ymd') || focusedYmd.value
    if (targetYmd && !isDisabledDay(targetYmd)) {
      e.preventDefault()
      pick(targetYmd)
    }
  }
}

function updatePosition() {
  if (!open.value || !triggerRef.value || !panelRef.value) return
  panelStyle.value = computePopoverStyle(triggerRef.value, panelRef.value, {
    matchTriggerWidth: false,
    minWidth: 276,
  })
}

function onDocPointerDown(e) {
  if (triggerRef.value?.contains(e.target) || panelRef.value?.contains(e.target)) return
  close()
}

function onKeyDown(e) {
  if (!open.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    close()
    triggerRef.value?.focus()
    return
  }
  const active = document.activeElement
  if (
    (active === triggerRef.value || active === panelRef.value) &&
    (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')
  ) {
    onGridKeyDown(e)
  }
}

function onScrollOrResize(e) {
  if (!open.value) return
  if (e?.type === 'scroll' && panelRef.value?.contains(e.target)) return
  updatePosition()
}

function attachListeners() {
  document.addEventListener('pointerdown', onDocPointerDown, true)
  window.addEventListener('keydown', onKeyDown, true)
  window.addEventListener('resize', onScrollOrResize)
  window.addEventListener('scroll', onScrollOrResize, true)
}

function detachListeners() {
  document.removeEventListener('pointerdown', onDocPointerDown, true)
  window.removeEventListener('keydown', onKeyDown, true)
  window.removeEventListener('resize', onScrollOrResize)
  window.removeEventListener('scroll', onScrollOrResize, true)
}

function resolveInitialYmd() {
  if (props.modelValue && parseYmd(props.modelValue) && !isDisabledDay(props.modelValue)) {
    return props.modelValue
  }
  if (!isDisabledDay(todayYmd.value)) return todayYmd.value
  if (props.min && parseYmd(props.min) && !isDisabledDay(props.min)) return props.min
  if (props.max && parseYmd(props.max) && !isDisabledDay(props.max)) return props.max
  return props.modelValue || todayYmd.value
}

function openPicker() {
  if (props.disabled || open.value) return
  refreshToday()
  scheduleMidnightRefresh()
  const initialYmd = resolveInitialYmd()
  const base = parseYmd(initialYmd) || parseYmd(todayYmd.value)
  if (base) {
    viewYear.value = base.y
    viewMonth.value = base.m0
  }
  focusedYmd.value = isDisabledDay(initialYmd) ? '' : initialYmd
  portalTarget.value = resolvePortalTarget(triggerRef.value)
  registerActivePopover(close, () => panelRef.value)
  open.value = true
  attachListeners()
  nextTick(() => {
    openTopLayer(panelRef.value)
    updatePosition()
    focusDayCell(activeTabYmd.value)
  })
}

function close() {
  if (!open.value) return
  clearMidnightTimer()
  closeTopLayer(panelRef.value)
  open.value = false
  detachListeners()
  unregisterActivePopover(close)
}

function toggle() {
  if (open.value) close()
  else openPicker()
}

function pick(ymd) {
  if (isDisabledDay(ymd)) return
  const changed = ymd !== props.modelValue
  emit('update:modelValue', ymd)
  if (changed) emit('change', ymd)
  close()
  triggerRef.value?.focus()
}

function clearValue() {
  if (!props.modelValue) {
    close()
    return
  }
  emit('update:modelValue', '')
  emit('change', '')
  close()
  triggerRef.value?.focus()
}

function onTriggerKeyDown(e) {
  if (props.disabled) return
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !open.value) {
    e.preventDefault()
    openPicker()
  }
}

watch(() => props.disabled, (d) => {
  if (d) close()
})

onBeforeUnmount(() => {
  clearMidnightTimer()
  detachListeners()
  unregisterActivePopover(close)
})
</script>

<template>
  <button
    v-bind="$attrs"
    ref="triggerRef"
    type="button"
    class="ge-date-trigger"
    :class="[`sz-${size}`, { inline, open, empty: !modelValue }]"
    :disabled="disabled"
    :aria-label="resolvedAriaLabel"
    aria-haspopup="dialog"
    :aria-expanded="open"
    @click="toggle"
    @keydown="onTriggerKeyDown"
  >
    <span class="ms ge-date-ico" aria-hidden="true">calendar_month</span>
    <span class="ge-date-val">{{ modelValue || resolvedPlaceholder }}</span>
  </button>

  <Teleport v-if="open" :to="portalTarget">
    <div
      ref="panelRef"
      popover="manual"
      class="ge-popover ge-date-pop"
      :style="panelStyle"
      role="dialog"
      :aria-label="resolvedAriaLabel"
    >
      <div class="ge-date-head">
        <button
          type="button"
          class="ge-icon-btn sm"
          :aria-label="locale.datePicker.prevMonth"
          @click="stepMonth(-1)"
        >
          <span class="ms" aria-hidden="true">chevron_left</span>
        </button>
        <strong>{{ monthTitle }}</strong>
        <button
          type="button"
          class="ge-icon-btn sm"
          :aria-label="locale.datePicker.nextMonth"
          @click="stepMonth(1)"
        >
          <span class="ms" aria-hidden="true">chevron_right</span>
        </button>
      </div>

      <div class="ge-date-wds" aria-hidden="true">
        <span v-for="w in weekdays" :key="w">{{ w }}</span>
      </div>

      <div ref="gridRef" class="ge-date-grid" role="grid" @keydown="onGridKeyDown">
        <button
          v-for="c in cells"
          :key="c.ymd"
          type="button"
          class="ge-date-day"
          :data-ymd="c.ymd"
          :tabindex="c.ymd === activeTabYmd && !c.disabled ? 0 : -1"
          :class="{
            other: c.other,
            today: c.ymd === todayYmd,
            selected: c.ymd === modelValue,
          }"
          :disabled="c.disabled"
          :aria-pressed="c.ymd === modelValue"
          @focus="!c.disabled && (focusedYmd = c.ymd)"
          @click="pick(c.ymd)"
        >
          {{ c.day }}
        </button>
      </div>

      <div class="ge-date-foot">
        <button v-if="clearable && modelValue" type="button" class="ge-btn text xs" @click="clearValue">
          {{ resolvedClearText }}
        </button>
        <span v-else />
        <button type="button" class="ge-btn tonal xs" :disabled="!canPickToday" @click="pick(todayYmd)">
          {{ resolvedTodayText }}
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ge-date-trigger {
  box-sizing: border-box;
  width: 100%;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border-strong);
  background: var(--ge-bg);
  color: var(--ge-fg);
  font-family: inherit;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  outline: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.ge-date-trigger.inline {
  width: auto;
}
.ge-date-trigger.sz-md {
  min-height: 38px;
  padding: 7px 12px;
  font-size: 13.5px;
}
.ge-date-trigger.sz-sm {
  height: 32px;
  min-height: 32px;
  padding: 0 11px;
  font-size: 13px;
  background: var(--ge-surface-lowest);
}
.ge-date-trigger:hover:not(:disabled) {
  background: var(--ge-surface-low);
}
.ge-date-trigger.open,
.ge-date-trigger:focus-visible {
  border-color: var(--ge-primary);
}
.ge-date-trigger:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.ge-date-trigger.empty .ge-date-val {
  color: var(--ge-fg-muted);
}
.ge-date-ico {
  font-size: 17px;
  color: var(--ge-fg-muted);
  flex: none;
}
.ge-date-pop {
  width: 280px;
  padding: 12px;
}
.ge-date-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-variant-numeric: tabular-nums;
}
.ge-date-head strong {
  font-size: 13.5px;
}
.ge-date-wds,
.ge-date-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  text-align: center;
}
.ge-date-wds {
  margin-bottom: 4px;
  font-size: 11.5px;
  color: var(--ge-fg-muted);
}
.ge-date-day {
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  font-family: inherit;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.ge-date-day:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: -2px;
}
.ge-date-day.other {
  color: var(--ge-fg-muted);
  opacity: 0.55;
}
.ge-date-day:hover:not(:disabled):not(.selected) {
  background: var(--ge-surface-high);
}
.ge-date-day.today {
  box-shadow: inset 0 0 0 1px var(--ge-primary);
  color: var(--ge-primary);
  font-weight: 600;
}
.ge-date-day.selected,
.ge-date-day.selected:hover:not(:disabled) {
  background: var(--ge-primary);
  color: var(--ge-on-primary);
  box-shadow: none;
  font-weight: 600;
  opacity: 1;
}
.ge-date-day:disabled {
  opacity: 0.28;
  cursor: not-allowed;
}
.ge-date-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--ge-border);
}
</style>
