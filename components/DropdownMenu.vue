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
import { sanitizeHref } from '../utils/url.js'

const props = defineProps({
  items: { type: Array, default: () => [] },
  placement: { type: String, default: 'bottom' }, // 'bottom' | 'top'
  align: { type: String, default: 'end' }, // 'start' | 'end'
  minWidth: { type: Number, default: 180 },
  disabled: { type: Boolean, default: false },
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['select'])

const locale = useLocale()
const triggerRef = ref(null)
const panelRef = ref(null)
const open = ref(false)
const portalTarget = ref('body')
const panelStyle = ref({})
const activeIdx = ref(-1)

let handledBySlot = false

const normalizedItems = computed(() =>
  (props.items || []).map((raw, idx) => ({
    raw,
    key: raw?.key ?? `item-${idx}`,
    label: String(raw?.label ?? ''),
    icon: raw?.icon ? String(raw.icon) : '',
    shortcut: raw?.shortcut ? String(raw.shortcut) : '',
    danger: Boolean(raw?.danger),
    disabled: Boolean(raw?.disabled),
    divider: Boolean(raw?.divider),
    href: raw?.href ? sanitizeHref(String(raw.href)) : '',
    external: Boolean(raw?.external),
  })),
)

function isSelectable(item) {
  return Boolean(item) && !item.divider && !item.disabled
}

function findFirstIndex() {
  return normalizedItems.value.findIndex(isSelectable)
}

function findLastIndex() {
  const list = normalizedItems.value
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (isSelectable(list[i])) return i
  }
  return -1
}

function moveActive(delta) {
  const list = normalizedItems.value
  if (!list.length) return
  let idx = activeIdx.value
  if (idx < 0) {
    activeIdx.value = delta > 0 ? findFirstIndex() : findLastIndex()
    scrollActiveIntoView()
    return
  }
  for (let step = 0; step < list.length; step += 1) {
    idx = (idx + delta + list.length) % list.length
    if (isSelectable(list[idx])) {
      activeIdx.value = idx
      scrollActiveIntoView()
      return
    }
  }
}

function scrollActiveIntoView() {
  nextTick(() => {
    const el = panelRef.value?.querySelector(`[data-dd-idx="${activeIdx.value}"]`)
    el?.scrollIntoView?.({ block: 'nearest' })
  })
}

function focusTrigger() {
  const focusable = triggerRef.value?.querySelector?.(
    'button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
  )
  ;(focusable || triggerRef.value)?.focus?.()
}

function updatePosition() {
  if (!open.value || !triggerRef.value || !panelRef.value) return
  panelStyle.value = computePopoverStyle(triggerRef.value, panelRef.value, {
    matchTriggerWidth: false,
    minWidth: props.minWidth,
    gap: 6,
    placement: props.placement,
    align: props.align,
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
    focusTrigger()
    return
  }
  if (e.key === 'Tab') {
    close()
    return
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    moveActive(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    moveActive(-1)
  } else if (e.key === 'Home') {
    e.preventDefault()
    activeIdx.value = findFirstIndex()
    scrollActiveIntoView()
  } else if (e.key === 'End') {
    e.preventDefault()
    activeIdx.value = findLastIndex()
    scrollActiveIntoView()
  } else if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
    const item = normalizedItems.value[activeIdx.value]
    if (isSelectable(item)) {
      e.preventDefault()
      if (item.href) {
        const el = panelRef.value?.querySelector(`[data-dd-idx="${activeIdx.value}"]`)
        el?.click?.()
      } else {
        selectItem(item)
      }
    }
  }
}

function onScrollOrResize(e) {
  if (!open.value) return
  if (e?.type === 'scroll' && panelRef.value?.contains(e.target)) return
  updatePosition()
}

function attachListeners() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  document.addEventListener('pointerdown', onDocPointerDown, true)
  window.addEventListener('keydown', onKeyDown, true)
  window.addEventListener('resize', onScrollOrResize)
  window.addEventListener('scroll', onScrollOrResize, true)
}

function detachListeners() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  document.removeEventListener('pointerdown', onDocPointerDown, true)
  window.removeEventListener('keydown', onKeyDown, true)
  window.removeEventListener('resize', onScrollOrResize)
  window.removeEventListener('scroll', onScrollOrResize, true)
}

function openMenu(initialDirection = 1) {
  if (props.disabled || open.value) return
  portalTarget.value = resolvePortalTarget(triggerRef.value)
  registerActivePopover(close, () => panelRef.value)
  open.value = true
  activeIdx.value = initialDirection < 0 ? findLastIndex() : findFirstIndex()
  attachListeners()
  nextTick(() => {
    openTopLayer(panelRef.value)
    updatePosition()
    scrollActiveIntoView()
  })
}

function close() {
  if (!open.value) return
  closeTopLayer(panelRef.value)
  open.value = false
  activeIdx.value = -1
  detachListeners()
  unregisterActivePopover(close)
}

function toggle() {
  if (props.disabled) return
  handledBySlot = true
  Promise.resolve().then(() => {
    handledBySlot = false
  })
  if (open.value) close()
  else openMenu(1)
}

function onTriggerWrapClick() {
  if (props.disabled) return
  if (handledBySlot) {
    handledBySlot = false
    return
  }
  if (open.value) close()
  else openMenu(1)
}

function onTriggerKeyDown(e) {
  if (props.disabled || open.value) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    openMenu(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    openMenu(-1)
  }
}

function selectItem(item) {
  if (!isSelectable(item)) return
  emit('select', item.raw)
  close()
  if (!item.href) focusTrigger()
}

watch(
  () => props.disabled,
  (d) => {
    if (d) close()
  },
)

onBeforeUnmount(() => {
  closeTopLayer(panelRef.value)
  detachListeners()
  unregisterActivePopover(close)
})

defineExpose({ open: openMenu, close, toggle })
</script>

<template>
  <span
    ref="triggerRef"
    class="ge-dd-trigger"
    @click="onTriggerWrapClick"
    @keydown="onTriggerKeyDown"
  >
    <slot name="trigger" :open="open" :toggle="toggle" />
  </span>

  <Teleport v-if="open" :to="portalTarget">
    <div
      ref="panelRef"
      popover="manual"
      class="ge-popover ge-dd-menu"
      :style="panelStyle"
      role="menu"
      :aria-label="ariaLabel || locale.common.more"
    >
      <div v-if="$slots.header" class="ge-dd-head">
        <slot name="header" :close="close" />
      </div>

      <div class="ge-dd-list">
        <template v-for="(item, idx) in normalizedItems" :key="item.key">
          <div v-if="item.divider" class="ge-dd-div" role="separator" />
          <a
            v-else-if="item.href && !item.disabled"
            role="menuitem"
            :data-dd-idx="idx"
            :href="item.href"
            :target="item.external ? '_blank' : undefined"
            :rel="item.external ? 'noopener noreferrer' : undefined"
            class="ge-dd-item"
            :class="{ danger: item.danger, active: idx === activeIdx }"
            @mouseenter="activeIdx = idx"
            @click="selectItem(item)"
          >
            <span v-if="item.icon" class="ms sm ge-dd-ico" aria-hidden="true">{{ item.icon }}</span>
            <span class="ge-dd-lbl">{{ item.label }}</span>
            <kbd v-if="item.shortcut" class="ge-dd-kbd ge-mono">{{ item.shortcut }}</kbd>
            <span v-else-if="item.external" class="ms xs ge-dd-ext" aria-hidden="true">open_in_new</span>
          </a>
          <button
            v-else
            type="button"
            role="menuitem"
            :data-dd-idx="idx"
            :disabled="item.disabled"
            class="ge-dd-item"
            :class="{ danger: item.danger, active: idx === activeIdx }"
            @mouseenter="!item.disabled && (activeIdx = idx)"
            @click="selectItem(item)"
          >
            <span v-if="item.icon" class="ms sm ge-dd-ico" aria-hidden="true">{{ item.icon }}</span>
            <span class="ge-dd-lbl">{{ item.label }}</span>
            <kbd v-if="item.shortcut" class="ge-dd-kbd ge-mono">{{ item.shortcut }}</kbd>
          </button>
        </template>
      </div>

      <div v-if="$slots.footer" class="ge-dd-foot">
        <slot name="footer" :close="close" />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ge-dd-trigger {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
}

.ge-dd-menu {
  width: max-content;
  display: flex;
  flex-direction: column;
}

.ge-dd-head {
  padding: 6px 10px 8px;
  border-bottom: 1px solid var(--ge-border);
  margin-bottom: 4px;
}

.ge-dd-foot {
  padding: 8px 10px 4px;
  border-top: 1px solid var(--ge-border);
  margin-top: 4px;
}

.ge-dd-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 320px;
  overflow-y: auto;
}

.ge-dd-div {
  height: 1px;
  background: var(--ge-border);
  margin: 4px 6px;
}

.ge-dd-item {
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--ge-fg);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.35;
  text-align: left;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--ge-radius-md);
  cursor: pointer;
  transition: background-color 0.12s var(--ge-ease), color 0.12s var(--ge-ease);
}

.ge-dd-item:hover:not(:disabled),
.ge-dd-item.active:not(:disabled) {
  background: var(--ge-surface-high);
  color: var(--ge-fg);
}

.ge-dd-item:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: -2px;
}

.ge-dd-item:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.ge-dd-item.danger {
  color: var(--ge-error);
}

.ge-dd-item.danger:hover:not(:disabled),
.ge-dd-item.danger.active:not(:disabled) {
  background: var(--ge-error-soft);
  color: var(--ge-error);
}

.ge-dd-ico {
  color: var(--ge-fg-muted);
  flex: none;
}

.ge-dd-item.danger .ge-dd-ico {
  color: var(--ge-error);
}

.ge-dd-lbl {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ge-dd-kbd {
  font-size: 11px;
  color: var(--ge-fg-faint);
  margin-left: 10px;
  flex: none;
}

.ge-dd-ext {
  color: var(--ge-fg-faint);
  margin-left: 4px;
  flex: none;
}
</style>
