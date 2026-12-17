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
  modelValue: { type: [String, Number, Boolean], default: '' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '' },
  searchPlaceholder: { type: String, default: '' },
  emptyText: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  size: { type: String, default: 'md' }, // 'xs' | 'sm' | 'md' | 'lg'
  inline: { type: Boolean, default: false },
  ariaLabel: { type: String, default: '' },
  searchable: { type: Boolean, default: null },
  id: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const locale = useLocale()

const resolvedPlaceholder = computed(() => props.placeholder || locale.value.select.placeholder)
const resolvedSearchPlaceholder = computed(() => props.searchPlaceholder || locale.value.select.searchPlaceholder)
const resolvedEmptyText = computed(() => props.emptyText || locale.value.select.empty)

const triggerRef = ref(null)
const panelRef = ref(null)
const searchRef = ref(null)
const open = ref(false)
const portalTarget = ref('body')
const panelStyle = ref({})
const query = ref('')
const activeIdx = ref(-1)

const normalized = computed(() =>
  (props.options || []).map((opt) => {
    if (opt && typeof opt === 'object') {
      return {
        value: opt.value,
        label: String(opt.label ?? opt.value ?? ''),
        sub: opt.sub ? String(opt.sub) : '',
        disabled: Boolean(opt.disabled),
      }
    }
    return { value: opt, label: String(opt ?? ''), sub: '', disabled: false }
  }),
)

const showSearch = computed(() => {
  if (props.searchable === true) return true
  if (props.searchable === false) return false
  return normalized.value.length > 10
})

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return normalized.value
  return normalized.value.filter(
    (o) => o.label.toLowerCase().includes(q) || o.sub.toLowerCase().includes(q),
  )
})

const selectedOption = computed(() =>
  normalized.value.find((o) => o.value === props.modelValue) || null,
)

function updatePosition() {
  if (!open.value || !triggerRef.value || !panelRef.value) return
  panelStyle.value = computePopoverStyle(triggerRef.value, panelRef.value, {
    matchTriggerWidth: true,
    minWidth: props.size === 'xs' ? 116 : 150,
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
  const list = filtered.value
  if (!list.length) return
  const inSearch = Boolean(searchRef.value && document.activeElement === searchRef.value)
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    moveActive(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    moveActive(-1)
  } else if (e.key === 'Home' && !inSearch) {
    e.preventDefault()
    const first = list.findIndex((o) => !o.disabled)
    if (first >= 0) {
      activeIdx.value = first
      scrollActiveIntoView()
    }
  } else if (e.key === 'End' && !inSearch) {
    e.preventDefault()
    for (let i = list.length - 1; i >= 0; i--) {
      if (!list[i].disabled) {
        activeIdx.value = i
        scrollActiveIntoView()
        break
      }
    }
  } else if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && activeIdx.value >= 0 && list[activeIdx.value]) {
    e.preventDefault()
    select(list[activeIdx.value])
  }
}

function moveActive(delta) {
  const list = filtered.value
  if (!list.length) return
  let idx = activeIdx.value
  for (let step = 0; step < list.length; step++) {
    idx = (idx + delta + list.length) % list.length
    if (!list[idx].disabled) {
      activeIdx.value = idx
      scrollActiveIntoView()
      return
    }
  }
}

function scrollActiveIntoView() {
  nextTick(() => {
    const el = panelRef.value?.querySelector(`[data-opt-idx="${activeIdx.value}"]`)
    el?.scrollIntoView?.({ block: 'nearest' })
  })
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

function openMenu() {
  if (props.disabled || open.value) return
  portalTarget.value = resolvePortalTarget(triggerRef.value)
  query.value = ''
  registerActivePopover(close, () => panelRef.value)
  open.value = true
  const selIdx = filtered.value.findIndex((o) => o.value === props.modelValue && !o.disabled)
  activeIdx.value = selIdx >= 0 ? selIdx : filtered.value.findIndex((o) => !o.disabled)
  attachListeners()
  nextTick(() => {
    openTopLayer(panelRef.value)
    updatePosition()
    scrollActiveIntoView()
    if (showSearch.value) searchRef.value?.focus()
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
  else openMenu()
}

function select(opt) {
  if (!opt || opt.disabled) return
  const changed = opt.value !== props.modelValue
  emit('update:modelValue', opt.value)
  if (changed) emit('change', opt.value)
  close()
  triggerRef.value?.focus()
}

function onTriggerKeyDown(e) {
  if (props.disabled) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
    if (!open.value) {
      e.preventDefault()
      openMenu()
    }
  }
}

watch(query, () => {
  if (!open.value) return
  activeIdx.value = filtered.value.findIndex((o) => !o.disabled)
  nextTick(updatePosition)
})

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
    :id="id || undefined"
    ref="triggerRef"
    type="button"
    class="ge-select-trigger"
    :class="[`sz-${size}`, { inline, open, empty: !selectedOption }]"
    :disabled="disabled"
    :aria-label="ariaLabel || undefined"
    aria-haspopup="listbox"
    :aria-expanded="open"
    @click="toggle"
    @keydown="onTriggerKeyDown"
  >
    <span class="ge-select-val">{{ selectedOption ? selectedOption.label : resolvedPlaceholder }}</span>
    <span class="ms ge-select-ico" aria-hidden="true">unfold_more</span>
  </button>

  <Teleport v-if="open" :to="portalTarget">
    <div
      ref="panelRef"
      popover="manual"
      class="ge-popover ge-select-menu"
      :style="panelStyle"
      role="listbox"
      :aria-label="ariaLabel || resolvedPlaceholder"
    >
      <div v-if="showSearch" class="ge-select-search">
        <span class="ms" aria-hidden="true">search</span>
        <input
          ref="searchRef"
          v-model="query"
          type="text"
          class="ge-select-search-input"
          :placeholder="resolvedSearchPlaceholder"
        />
      </div>
      <div class="ge-select-list">
        <button
          v-for="(opt, idx) in filtered"
          :key="String(opt.value) + '-' + idx"
          type="button"
          role="option"
          :data-opt-idx="idx"
          :aria-selected="opt.value === modelValue"
          :disabled="opt.disabled"
          class="ge-select-opt"
          :class="{ selected: opt.value === modelValue, active: idx === activeIdx }"
          @mouseenter="!opt.disabled && (activeIdx = idx)"
          @click="select(opt)"
        >
          <span class="ge-select-opt-text">
            <span class="ge-select-opt-lbl">{{ opt.label }}</span>
            <small v-if="opt.sub" class="ge-select-opt-sub">{{ opt.sub }}</small>
          </span>
          <span v-if="opt.value === modelValue" class="ms ge-select-chk" aria-hidden="true">check</span>
        </button>
        <div v-if="!filtered.length" class="ge-select-empty">{{ resolvedEmptyText }}</div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ge-select-trigger {
  box-sizing: border-box;
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border-strong);
  background: var(--ge-bg);
  color: var(--ge-fg);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  outline: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.ge-select-trigger.inline {
  width: auto;
}
.ge-select-trigger.sz-lg {
  min-height: 42px;
  padding: 9px 12px 9px 14px;
  font-size: 14px;
}
.ge-select-trigger.sz-md {
  min-height: 38px;
  padding: 7px 10px 7px 12px;
  font-size: 13.5px;
}
.ge-select-trigger.sz-sm {
  height: 32px;
  min-height: 32px;
  padding: 0 8px 0 11px;
  font-size: 13px;
  background: var(--ge-surface-lowest);
}
.ge-select-trigger.sz-xs {
  height: 28px;
  min-height: 28px;
  padding: 0 6px 0 9px;
  font-size: 12.5px;
  border-radius: 8px;
  gap: 4px;
}
.ge-select-trigger:hover:not(:disabled) {
  background: var(--ge-surface-low);
}
.ge-select-trigger.open,
.ge-select-trigger:focus-visible {
  border-color: var(--ge-primary);
}
.ge-select-trigger:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.ge-select-trigger.empty .ge-select-val {
  color: var(--ge-fg-muted);
}
.ge-select-val {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.ge-select-ico {
  font-size: 18px;
  color: var(--ge-fg-muted);
  flex: none;
}
.ge-select-trigger.sz-xs .ge-select-ico {
  font-size: 16px;
}
.ge-select-menu {
  width: max-content;
}
.ge-select-search {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px 8px;
  border-bottom: 1px solid var(--ge-border);
  margin-bottom: 4px;
}
.ge-select-search .ms {
  font-size: 16px;
  color: var(--ge-fg-muted);
}
.ge-select-search-input {
  width: 100%;
  border: 0;
  outline: 0;
  box-shadow: none;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 13px;
}
.ge-select-search-input:focus,
.ge-select-search-input:focus-visible {
  border: 0;
  outline: 0;
  box-shadow: none;
}
.ge-select-list {
  max-height: 268px;
  overflow-y: auto;
  display: grid;
  gap: 2px;
}
.ge-select-opt {
  width: 100%;
  border: 0;
  background: transparent;
  color: inherit;
  font-family: inherit;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: var(--ge-radius-md);
  cursor: pointer;
  text-align: left;
  font-size: 13px;
}
.ge-select-opt:hover:not(:disabled):not(.selected),
.ge-select-opt.active:not(:disabled):not(.selected) {
  background: var(--ge-surface-high);
}
.ge-select-opt.selected,
.ge-select-opt.selected:hover:not(:disabled) {
  background: var(--ge-surface-high);
  color: var(--ge-primary);
  font-weight: 600;
}
.ge-select-opt:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.ge-select-opt-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.ge-select-opt-lbl {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ge-select-opt-sub {
  font-size: 11.5px;
  font-weight: 400;
  color: var(--ge-fg-muted);
}
.ge-select-chk {
  font-size: 17px;
  flex: none;
}
.ge-select-empty {
  padding: 14px 10px;
  text-align: center;
  font-size: 12.5px;
  color: var(--ge-fg-muted);
}
</style>
