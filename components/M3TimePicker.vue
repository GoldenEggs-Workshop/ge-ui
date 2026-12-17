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
  disabled: { type: Boolean, default: false },
  size: { type: String, default: 'xs' }, // 'md' | 'sm' | 'xs'
  placeholder: { type: String, default: 'HH:MM' },
  ariaLabel: { type: String, default: '选择时间' },
})

const emit = defineEmits(['update:modelValue', 'change'])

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
    class="m3t-trigger"
    :class="[`sz-${size}`, { open, empty: !modelValue }]"
    :disabled="disabled"
    :aria-label="ariaLabel"
    aria-haspopup="dialog"
    :aria-expanded="open"
    @click="toggle"
  >
    <span class="m3t-val">{{ modelValue || placeholder }}</span>
    <span class="ms m3t-ico" aria-hidden="true">unfold_more</span>
  </button>

  <Teleport v-if="open" :to="portalTarget">
    <div
      ref="panelRef"
      popover="manual"
      class="m3-popover m3t-pop"
      :style="panelStyle"
      role="dialog"
      :aria-label="ariaLabel"
    >
      <div class="m3t-presets">
        <button
          v-for="p in PRESETS"
          :key="p"
          type="button"
          class="m3t-chip"
          :class="{ active: modelValue === p }"
          @click="emitValue(p, true)"
        >
          {{ p }}
        </button>
      </div>
      <div class="m3t-cols">
        <div class="m3t-col">
          <div class="m3t-col-hd">时</div>
          <div class="m3t-list">
            <button
              v-for="hh in HOURS"
              :key="hh"
              type="button"
              class="m3t-cell"
              :data-active-hour="parsed.hh === hh"
              :class="{ active: parsed.hh === hh }"
              @click="pickHour(hh)"
            >
              {{ hh }}
            </button>
          </div>
        </div>
        <div class="m3t-col">
          <div class="m3t-col-hd">分</div>
          <div class="m3t-list">
            <button
              v-for="mm in MINUTES"
              :key="mm"
              type="button"
              class="m3t-cell"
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
.m3t-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  border-radius: 8px;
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
.m3t-trigger.sz-md { min-height: 38px; padding: 7px 10px 7px 12px; font-size: 13.5px; width: 100%; border-radius: var(--ss-radius-md); }
.m3t-trigger.sz-sm { min-height: 34px; padding: 5px 8px 5px 10px; font-size: 13px; }
.m3t-trigger.sz-xs { min-height: 30px; padding: 3px 6px 3px 9px; font-size: 12.5px; min-width: 78px; }
.m3t-trigger:hover:not(:disabled) { background: var(--md-sys-color-surface-container-low); }
.m3t-trigger.open,
.m3t-trigger:focus-visible { border-color: var(--md-sys-color-primary); }
.m3t-trigger:disabled { opacity: 0.55; cursor: not-allowed; }
.m3t-trigger.empty .m3t-val { color: var(--md-sys-color-on-surface-variant); }
.m3t-ico { font-size: 15px; color: var(--md-sys-color-on-surface-variant); flex: none; }
.m3t-pop { width: 224px; padding: 10px; }
.m3t-presets {
  display: flex; flex-wrap: wrap; gap: 5px;
  padding-bottom: 8px; margin-bottom: 8px; border-bottom: 1px solid var(--ss-line);
}
.m3t-chip {
  border: 1px solid var(--ss-line); background: transparent; color: var(--md-sys-color-on-surface-variant);
  border-radius: 99px; padding: 2px 8px; font-size: 11.5px; font-variant-numeric: tabular-nums; cursor: pointer;
}
.m3t-chip:hover:not(.active) { background: var(--md-sys-color-surface-container-high); color: var(--md-sys-color-on-surface); }
.m3t-chip.active { background: var(--md-sys-color-primary); color: var(--md-sys-color-on-primary); border-color: transparent; }
.m3t-chip.active:hover { background: var(--md-sys-color-primary-hover); color: var(--md-sys-color-on-primary); }
.m3t-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.m3t-col-hd { text-align: center; font-size: 11.5px; color: var(--md-sys-color-on-surface-variant); margin-bottom: 4px; }
.m3t-list { max-height: 184px; overflow-y: auto; display: grid; gap: 2px; }
.m3t-cell {
  border: 0; background: transparent; color: inherit; cursor: pointer;
  padding: 5px 0; border-radius: 8px; font-size: 12.5px; font-variant-numeric: tabular-nums;
}
.m3t-cell:hover:not(.active) { background: var(--md-sys-color-surface-container-high); }
.m3t-cell.active,
.m3t-cell.active:hover {
  background: var(--md-sys-color-primary-container, var(--md-sys-color-surface-container-high));
  color: var(--md-sys-color-on-primary-container, var(--md-sys-color-primary));
  font-weight: 600;
}
</style>
