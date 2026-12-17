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
  disabled: { type: Boolean, default: false },
  size: { type: String, default: 'xs' }, // 'xs' | 'sm' | 'md'
  placeholder: { type: String, default: '' },
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const locale = useLocale()

const resolvedPlaceholder = computed(() => props.placeholder || locale.value.timePicker.placeholder)
const resolvedAriaLabel = computed(() => props.ariaLabel || locale.value.timePicker.placeholder)

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'))
const PRESETS = ['09:00', '10:00', '14:00', '18:30', '22:00']

const triggerRef = ref(null)
const panelRef = ref(null)
const open = ref(false)
const portalTarget = ref('body')
const panelStyle = ref({})

const parsed = computed(() => {
  const m = typeof props.modelValue === 'string' && props.modelValue.match(/^(\d{2}):(\d{2})$/)
  return m ? { hh: m[1], mm: m[2] } : { hh: '09', mm: '00' }
})

function updatePosition() {
  if (!open.value || !triggerRef.value || !panelRef.value) return
  panelStyle.value = computePopoverStyle(triggerRef.value, panelRef.value, {
    matchTriggerWidth: false,
    minWidth: 212,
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
  portalTarget.value = resolvePortalTarget(triggerRef.value)
  registerActivePopover(close, () => panelRef.value)
  open.value = true
  attachListeners()
  nextTick(() => {
    openTopLayer(panelRef.value)
    updatePosition()
    panelRef.value?.querySelector('[data-active-hour="true"]')?.scrollIntoView?.({ block: 'center' })
    panelRef.value?.querySelector('[data-active-min="true"]')?.scrollIntoView?.({ block: 'center' })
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

function emitValue(val, closeAfter = false) {
  const changed = val !== props.modelValue
  emit('update:modelValue', val)
  if (changed) emit('change', val)
  if (closeAfter) {
    close()
    triggerRef.value?.focus()
  }
}

function pickHour(hh) {
  emitValue(`${hh}:${parsed.value.mm}`, false)
}

function pickMinute(mm) {
  emitValue(`${parsed.value.hh}:${mm}`, true)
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
    class="ge-time-trigger"
    :class="[`sz-${size}`, { open, empty: !modelValue }]"
    :disabled="disabled"
    :aria-label="resolvedAriaLabel"
    aria-haspopup="dialog"
    :aria-expanded="open"
    @click="toggle"
  >
    <span class="ge-time-val">{{ modelValue || resolvedPlaceholder }}</span>
    <span class="ms ge-time-ico" aria-hidden="true">unfold_more</span>
  </button>

  <Teleport v-if="open" :to="portalTarget">
    <div
      ref="panelRef"
      popover="manual"
      class="ge-popover ge-time-pop"
      :style="panelStyle"
      role="dialog"
      :aria-label="resolvedAriaLabel"
    >
      <div class="ge-time-presets">
        <button
          v-for="p in PRESETS"
          :key="p"
          type="button"
          class="ge-time-chip"
          :class="{ active: modelValue === p }"
          @click="emitValue(p, true)"
        >
          {{ p }}
        </button>
      </div>
      <div class="ge-time-cols">
        <div class="ge-time-col">
          <div class="ge-time-col-hd">{{ locale.timePicker.hour }}</div>
          <div class="ge-time-list">
            <button
              v-for="hh in HOURS"
              :key="hh"
              type="button"
              class="ge-time-cell"
              :data-active-hour="parsed.hh === hh"
              :class="{ active: parsed.hh === hh }"
              @click="pickHour(hh)"
            >
              {{ hh }}
            </button>
          </div>
        </div>
        <div class="ge-time-col">
          <div class="ge-time-col-hd">{{ locale.timePicker.minute }}</div>
          <div class="ge-time-list">
            <button
              v-for="mm in MINUTES"
              :key="mm"
              type="button"
              class="ge-time-cell"
              :data-active-min="parsed.mm === mm"
              :class="{ active: parsed.mm === mm }"
              @click="pickMinute(mm)"
            >
              {{ mm }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ge-time-trigger {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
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
.ge-time-trigger.sz-md {
  min-height: 38px;
  padding: 7px 10px 7px 12px;
  font-size: 13.5px;
  width: 100%;
}
.ge-time-trigger.sz-sm {
  height: 32px;
  min-height: 32px;
  padding: 0 8px 0 10px;
  font-size: 13px;
  background: var(--ge-surface-lowest);
}
.ge-time-trigger.sz-xs {
  height: 28px;
  min-height: 28px;
  padding: 0 6px 0 9px;
  font-size: 12.5px;
  border-radius: 8px;
  min-width: 78px;
}
.ge-time-trigger:hover:not(:disabled) {
  background: var(--ge-surface-low);
}
.ge-time-trigger.open,
.ge-time-trigger:focus-visible {
  border-color: var(--ge-primary);
}
.ge-time-trigger:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.ge-time-trigger.empty .ge-time-val {
  color: var(--ge-fg-muted);
}
.ge-time-ico {
  font-size: 15px;
  color: var(--ge-fg-muted);
  flex: none;
}
.ge-time-pop {
  width: 224px;
  padding: 10px;
}
.ge-time-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  padding-bottom: 8px;
  margin-bottom: 8px;
  border-bottom: 1px solid var(--ge-border);
}
.ge-time-chip {
  border: 1px solid var(--ge-border);
  background: transparent;
  color: var(--ge-fg-muted);
  border-radius: var(--ge-radius-pill);
  padding: 2px 8px;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}
.ge-time-chip:hover:not(.active) {
  background: var(--ge-surface-high);
  color: var(--ge-fg);
}
.ge-time-chip.active {
  background: var(--ge-primary);
  color: var(--ge-on-primary);
  border-color: transparent;
}
.ge-time-chip.active:hover {
  background: var(--ge-primary-hover);
  color: var(--ge-on-primary);
}
.ge-time-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.ge-time-col-hd {
  text-align: center;
  font-size: 11.5px;
  color: var(--ge-fg-muted);
  margin-bottom: 4px;
}
.ge-time-list {
  max-height: 184px;
  overflow-y: auto;
  display: grid;
  gap: 2px;
}
.ge-time-cell {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 5px 0;
  border-radius: 8px;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}
.ge-time-cell:hover:not(.active) {
  background: var(--ge-surface-high);
}
.ge-time-cell.active,
.ge-time-cell.active:hover {
  background: var(--ge-surface-high);
  color: var(--ge-primary);
  font-weight: 600;
}
</style>
