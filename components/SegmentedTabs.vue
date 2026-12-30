<script setup>
import { computed, nextTick, ref } from 'vue'
import { useLocale } from '../utils/locale.js'
import { sanitizeHref } from '../utils/url.js'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  items: { type: Array, default: () => [] },
  label: { type: String, default: '' },
  size: { type: String, default: 'md' }, // 'md' | 'sm'
  scrollable: { type: Boolean, default: false },
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const locale = useLocale()
const listEl = ref(null)

const resolvedAriaLabel = computed(
  () => props.ariaLabel || (locale.value.code.startsWith('en') ? 'Tabs' : '分组导航'),
)

const activeTabValue = computed(() => {
  const list = props.items || []
  const matched = list.find((item) => item && !item.disabled && item.value === props.modelValue)
  if (matched) return matched.value
  const firstEnabled = list.find((item) => item && !item.disabled)
  return firstEnabled ? firstEnabled.value : null
})

function select(item, event) {
  if (!item || item.disabled) {
    event?.preventDefault?.()
    return
  }
  if (item.value === props.modelValue) return
  emit('update:modelValue', item.value)
  emit('change', item.value)
}

function onKeyDown(e) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
  const enabled = (props.items || [])
    .map((item, idx) => ({ item, idx }))
    .filter((entry) => entry.item && !entry.item.disabled)
  if (enabled.length < 2) return
  const focusedAttr = e.target?.closest?.('[data-tab-idx]')?.getAttribute?.('data-tab-idx')
  const focusedIdx = focusedAttr != null ? Number(focusedAttr) : -1
  let curPos = enabled.findIndex((entry) => entry.idx === focusedIdx)
  if (curPos < 0) {
    curPos = Math.max(0, enabled.findIndex((entry) => entry.item.value === props.modelValue))
  }
  let nextPos = curPos
  if (e.key === 'ArrowRight') nextPos = (curPos + 1) % enabled.length
  else if (e.key === 'ArrowLeft') nextPos = (curPos - 1 + enabled.length) % enabled.length
  else if (e.key === 'Home') nextPos = 0
  else if (e.key === 'End') nextPos = enabled.length - 1
  const target = enabled[nextPos]
  if (!target) return
  e.preventDefault()
  select(target.item)
  nextTick(() => {
    const el = listEl.value?.querySelector?.(`[data-tab-idx="${target.idx}"]`)
    el?.focus?.()
    el?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' })
  })
}
</script>

<template>
  <nav
    ref="listEl"
    class="ge-seg"
    :class="[`size-${size}`, { 'is-scroll': scrollable }]"
    role="tablist"
    :aria-label="resolvedAriaLabel"
    @keydown="onKeyDown"
  >
    <span v-if="label" class="ge-seg-label">{{ label }}</span>
    <component
      :is="sanitizeHref(item.href) ? 'a' : 'button'"
      v-for="(item, idx) in items"
      :key="String(item.value)"
      :href="sanitizeHref(item.href) || undefined"
      :type="sanitizeHref(item.href) ? undefined : 'button'"
      role="tab"
      class="ge-seg-btn"
      :class="{ active: item.value === modelValue, disabled: Boolean(item.disabled) }"
      :data-tab-idx="idx"
      :disabled="!sanitizeHref(item.href) && Boolean(item.disabled)"
      :aria-disabled="item.disabled ? 'true' : undefined"
      :aria-selected="item.value === modelValue"
      :tabindex="!item.disabled && item.value === activeTabValue ? 0 : -1"
      :title="item.title || undefined"
      @click="select(item, $event)"
    >
      <span v-if="item.icon" class="ms ge-seg-ico" aria-hidden="true">{{ item.icon }}</span>
      <span>{{ item.label }}</span>
      <span v-if="item.tag" class="ge-seg-tag">{{ item.tag }}</span>
      <span v-if="item.count !== undefined && item.count !== null" class="ge-seg-cnt ge-mono-num">{{ item.count }}</span>
    </component>
  </nav>
</template>

<style scoped>
.ge-seg {
  display: inline-flex;
  align-self: flex-start;
  width: fit-content;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
  padding: 3px;
  border-radius: var(--ge-radius-lg);
  background: var(--ge-surface);
  max-width: 100%;
}
.ge-seg.size-sm {
  padding: 2px;
  border-radius: var(--ge-radius-md);
}
.ge-seg.is-scroll {
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.ge-seg.is-scroll::-webkit-scrollbar {
  display: none;
}
.ge-seg-label {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--ge-fg-faint);
  padding: 0 8px 0 9px;
  margin-right: 2px;
  white-space: nowrap;
  flex: none;
  user-select: none;
  border-right: 1px solid var(--ge-border);
  line-height: 1.4;
}
.ge-seg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 0;
  background: transparent;
  padding: 6px 12px;
  border-radius: var(--ge-radius-md);
  color: var(--ge-fg-muted);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  white-space: nowrap;
  flex: none;
  text-decoration: none;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}
.ge-seg.size-sm .ge-seg-btn {
  height: 28px;
  padding: 0 10px;
  border-radius: calc(var(--ge-radius-md) - 2px);
  font-size: 12.5px;
}
.ge-seg-btn:hover:not(:disabled):not(.disabled):not(.active):not([aria-selected='true']) {
  color: var(--ge-fg);
  background: var(--ge-hover);
}
.ge-seg-btn:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: -2px;
}
.ge-seg-btn:disabled,
.ge-seg-btn.disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.ge-seg-btn.active,
.ge-seg-btn[aria-selected='true'],
.ge-seg-btn.active:hover,
.ge-seg-btn[aria-selected='true']:hover {
  color: var(--ge-fg);
  background: var(--ge-surface-raised);
  font-weight: 600;
  box-shadow: var(--ge-shadow-card);
}
.ge-seg-ico {
  font-size: 16px;
}
.ge-seg-tag {
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: var(--ge-radius-pill);
  background: var(--ge-surface-highest);
  color: var(--ge-fg-muted);
  line-height: 1.25;
}
.ge-seg-cnt {
  font-size: 11px;
  padding: 0 5px;
  min-width: 18px;
  height: 17px;
  border-radius: var(--ge-radius-pill);
  background: var(--ge-surface-high);
  color: var(--ge-fg-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
