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
  modelValue: { type: [String, Number, Boolean], default: '' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '请选择' },
  searchPlaceholder: { type: String, default: '搜索选项…' },
  emptyText: { type: String, default: '无匹配项' },
  disabled: { type: Boolean, default: false },
  size: { type: String, default: 'md' }, // 'md' | 'sm' | 'xs'
  inline: { type: Boolean, default: false },
  ariaLabel: { type: String, default: '' },
  searchable: { type: Boolean, default: null },
  id: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])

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
    activeIdx.value = list.findIndex((o) => !o.disabled)
  } else if (e.key === 'End' && !inSearch) {
    e.preventDefault()
    for (let i = list.length - 1; i >= 0; i--) {
      if (!list[i].disabled) {
        activeIdx.value = i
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
  activeIdx.value = Math.max(0, filtered.value.findIndex((o) => o.value === props.modelValue))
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
    class="m3s-trigger"
    :class="[`sz-${size}`, { inline, open, empty: !selectedOption }]"
    :disabled="disabled"
    :aria-label="ariaLabel || undefined"
    aria-haspopup="listbox"
    :aria-expanded="open"
    @click="toggle"
    @keydown="onTriggerKeyDown"
  >
    <span class="m3s-val">{{ selectedOption ? selectedOption.label : placeholder }}</span>
    <span class="ms m3s-ico" aria-hidden="true">unfold_more</span>
  </button>

  <Teleport v-if="open" :to="portalTarget">
    <div
      ref="panelRef"
      popover="manual"
      class="m3-popover m3s-menu"
      :style="panelStyle"
      role="listbox"
      :aria-label="ariaLabel || placeholder"
    >
      <div v-if="showSearch" class="m3s-search">
        <span class="ms" aria-hidden="true">search</span>
        <input
          ref="searchRef"
          v-model="query"
          type="text"
          class="m3s-search-input"
          :placeholder="searchPlaceholder"
        />
      </div>
      <div class="m3s-list">
        <button
          v-for="(opt, idx) in filtered"
          :key="String(opt.value) + '-' + idx"
          type="button"
          role="option"
          :data-opt-idx="idx"
          :aria-selected="opt.value === modelValue"
          :disabled="opt.disabled"
          class="m3s-opt"
          :class="{ selected: opt.value === modelValue, active: idx === activeIdx }"
          @mouseenter="activeIdx = idx"
          @click="select(opt)"
        >
          <span class="m3s-opt-text">
            <span class="m3s-opt-lbl">{{ opt.label }}</span>
            <small v-if="opt.sub" class="m3s-opt-sub">{{ opt.sub }}</small>
          </span>
          <span v-if="opt.value === modelValue" class="ms m3s-chk" aria-hidden="true">check</span>
        </button>
        <div v-if="!filtered.length" class="m3s-empty">{{ emptyText }}</div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.m3s-trigger {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line-strong);
  background: var(--md-sys-color-surface);
  color: var(--md-sys-color-on-surface);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  outline: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.m3s-trigger.inline { width: auto; }
.m3s-trigger.sz-md { min-height: 38px; padding: 7px 10px 7px 12px; font-size: 13.5px; }
.m3s-trigger.sz-sm { height: 32px; min-height: 32px; padding: 0 8px 0 11px; font-size: 13px; background: var(--md-sys-color-surface-container-lowest); }
.m3s-trigger.sz-xs { height: 28px; min-height: 28px; padding: 0 6px 0 9px; font-size: 12.5px; border-radius: 8px; gap: 4px; }
.m3s-trigger:hover:not(:disabled) { background: var(--md-sys-color-surface-container-low); }
.m3s-trigger.open,
.m3s-trigger:focus-visible { border-color: var(--md-sys-color-primary); }
.m3s-trigger:disabled { opacity: 0.55; cursor: not-allowed; }
.m3s-trigger.empty .m3s-val { color: var(--md-sys-color-on-surface-variant); }
.m3s-val { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.m3s-ico { font-size: 18px; color: var(--md-sys-color-on-surface-variant); flex: none; }
.m3s-trigger.sz-xs .m3s-ico { font-size: 16px; }
.m3s-menu { width: max-content; }
.m3s-search {
  display: flex; align-items: center; gap: 6px; padding: 4px 8px 8px;
  border-bottom: 1px solid var(--ss-line); margin-bottom: 4px;
}
.m3s-search .ms { font-size: 16px; color: var(--md-sys-color-on-surface-variant); }
.m3s-search-input {
  width: 100%; border: 0; outline: 0; box-shadow: none; background: transparent;
  color: inherit; font: inherit; font-size: 13px;
}
.m3s-search-input:focus,
.m3s-search-input:focus-visible {
  border: 0; outline: 0; box-shadow: none;
}
.m3s-list { max-height: 268px; overflow-y: auto; display: grid; gap: 2px; }
.m3s-opt {
  width: 100%; border: 0; background: transparent; color: inherit; font-family: inherit;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 8px 10px; border-radius: 10px; cursor: pointer; text-align: left; font-size: 13px;
}
.m3s-opt:hover:not(:disabled):not(.selected),
.m3s-opt.active:not(:disabled):not(.selected) { background: var(--md-sys-color-surface-container-high); }
.m3s-opt.selected,
.m3s-opt.selected:hover:not(:disabled) {
  background: var(--md-sys-color-primary-container, var(--md-sys-color-surface-container-high));
  color: var(--md-sys-color-on-primary-container, var(--md-sys-color-primary));
  font-weight: 600;
}
.m3s-opt:disabled { opacity: 0.45; cursor: not-allowed; }
.m3s-opt-text { display: flex; flex-direction: column; min-width: 0; }
.m3s-opt-lbl { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.m3s-opt-sub { font-size: 11.5px; font-weight: 400; color: var(--md-sys-color-on-surface-variant); }
.m3s-chk { font-size: 17px; flex: none; }
.m3s-empty { padding: 14px 10px; text-align: center; font-size: 12.5px; color: var(--md-sys-color-on-surface-variant); }
</style>
