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

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: String, default: '' },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  placeholder: { type: String, default: '选择日期' },
  todayText: { type: String, default: '今天' },
  clearText: { type: String, default: '清除' },
  clearable: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  inline: { type: Boolean, default: false },
  size: { type: String, default: 'md' }, // 'md' | 'sm'
  ariaLabel: { type: String, default: '选择日期' },
})

const emit = defineEmits(['update:modelValue', 'change'])

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

const triggerRef = ref(null)
const panelRef = ref(null)
const open = ref(false)
const portalTarget = ref('body')
const panelStyle = ref({})
const viewYear = ref(2026)
const viewMonth = ref(0) // 0..11

function beijingToday() {
  return new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10)
}

function pad2(n) {
  return String(n).padStart(2, '0')
}

function formatYmd(y, m0, d) {
  return `${y}-${pad2(m0 + 1)}-${pad2(d)}`
}

function parseYmd(str) {
  const m = typeof str === 'string' && str.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  return { y: Number(m[1]), m0: Number(m[2]) - 1, d: Number(m[3]) }
}

const todayYmd = computed(() => beijingToday())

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

function stepMonth(delta) {
  let m = viewMonth.value + delta
  let y = viewYear.value
  if (m < 0) { m = 11; y-- }
  else if (m > 11) { m = 0; y++ }
  viewYear.value = y
  viewMonth.value = m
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

function openPicker() {
  if (props.disabled || open.value) return
  const base = parseYmd(props.modelValue) || parseYmd(todayYmd.value)
  if (base) {
    viewYear.value = base.y
    viewMonth.value = base.m0
  }
  portalTarget.value = resolvePortalTarget(triggerRef.value)
  registerActivePopover(close, () => panelRef.value)
  open.value = true
  attachListeners()
  nextTick(() => {
    openTopLayer(panelRef.value)
    updatePosition()
  })
}

function close() {
  if (!open.value) return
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
  if (!props.modelValue) { close(); return }
  emit('update:modelValue', '')
  emit('change', '')
  close()
  triggerRef.value?.focus()
}

watch(() => props.disabled, (d) => {
  if (d) close()
})

onBeforeUnmount(() => {
  detachListeners()
  unregisterActivePopover(close)
})
</script>

<template>
  <button
    v-bind="$attrs"
    ref="triggerRef"
    type="button"
    class="m3d-trigger"
    :class="[`sz-${size}`, { inline, open, empty: !modelValue }]"
    :disabled="disabled"
    :aria-label="ariaLabel"
    aria-haspopup="dialog"
    :aria-expanded="open"
    @click="toggle"
  >
    <span class="ms m3d-ico" aria-hidden="true">calendar_month</span>
    <span class="m3d-val">{{ modelValue || placeholder }}</span>
  </button>

  <Teleport v-if="open" :to="portalTarget">
    <div
      ref="panelRef"
      popover="manual"
      class="m3-popover m3d-pop"
      :style="panelStyle"
      role="dialog"
      :aria-label="ariaLabel"
    >
      <div class="m3d-head">
        <button type="button" class="m3-icon-btn sm" aria-label="上个月" @click="stepMonth(-1)">
          <span class="ms">chevron_left</span>
        </button>
        <strong>{{ viewYear }} 年 {{ viewMonth + 1 }} 月</strong>
        <button type="button" class="m3-icon-btn sm" aria-label="下个月" @click="stepMonth(1)">
          <span class="ms">chevron_right</span>
        </button>
      </div>

      <div class="m3d-wds" aria-hidden="true">
        <span v-for="w in WEEKDAYS" :key="w">{{ w }}</span>
      </div>

      <div class="m3d-grid">
        <button
          v-for="c in cells"
          :key="c.ymd"
          type="button"
          class="m3d-day"
          :class="{
            other: c.other,
            today: c.ymd === todayYmd,
            selected: c.ymd === modelValue,
          }"
          :disabled="c.disabled"
          :aria-pressed="c.ymd === modelValue"
          @click="pick(c.ymd)"
        >
          {{ c.day }}
        </button>
      </div>

      <div class="m3d-foot">
        <button v-if="clearable && modelValue" type="button" class="m3-btn text xs" @click="clearValue">{{ clearText }}</button>
        <span v-else />
        <button type="button" class="m3-btn tonal xs" :disabled="!canPickToday" @click="pick(todayYmd)">{{ todayText }}</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.m3d-trigger {
  width: 100%;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line-strong);
  background: var(--md-sys-color-surface);
  color: var(--md-sys-color-on-surface);
  font-family: inherit;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  outline: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.m3d-trigger.inline { width: auto; }
.m3d-trigger.sz-md { min-height: 38px; padding: 7px 12px; font-size: 13.5px; }
.m3d-trigger.sz-sm { height: 32px; min-height: 32px; padding: 0 11px; font-size: 13px; background: var(--md-sys-color-surface-container-lowest); }
.m3d-trigger:hover:not(:disabled) { background: var(--md-sys-color-surface-container-low); }
.m3d-trigger.open,
.m3d-trigger:focus-visible { border-color: var(--md-sys-color-primary); }
.m3d-trigger:disabled { opacity: 0.55; cursor: not-allowed; }
.m3d-trigger.empty .m3d-val { color: var(--md-sys-color-on-surface-variant); }
.m3d-ico { font-size: 17px; color: var(--md-sys-color-on-surface-variant); flex: none; }
.m3d-pop { width: 280px; padding: 12px; }
.m3d-head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 8px; font-variant-numeric: tabular-nums;
}
.m3d-head strong { font-size: 13.5px; }
.m3d-wds, .m3d-grid {
  display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; text-align: center;
}
.m3d-wds { margin-bottom: 4px; font-size: 11.5px; color: var(--md-sys-color-on-surface-variant); }
.m3d-day {
  height: 32px; border: 0; border-radius: 50%; background: transparent; color: inherit;
  font-family: inherit; font-size: 12.5px; font-variant-numeric: tabular-nums; cursor: pointer;
  display: grid; place-items: center;
}
.m3d-day.other { color: var(--md-sys-color-on-surface-variant); opacity: 0.55; }
.m3d-day:hover:not(:disabled):not(.selected) { background: var(--md-sys-color-surface-container-high); }
.m3d-day.today { box-shadow: inset 0 0 0 1px var(--md-sys-color-primary); color: var(--md-sys-color-primary); font-weight: 600; }
.m3d-day.selected,
.m3d-day.selected:hover:not(:disabled) {
  background: var(--md-sys-color-primary); color: var(--md-sys-color-on-primary);
  box-shadow: none; font-weight: 600; opacity: 1;
}
.m3d-day:disabled { opacity: 0.28; cursor: not-allowed; }
.m3d-foot {
  display: flex; align-items: center; justify-content: space-between;
  margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--ss-line);
}
.m3-btn.xs { height: 28px; padding: 0 10px; font-size: 12px; border-radius: 8px; }
</style>
