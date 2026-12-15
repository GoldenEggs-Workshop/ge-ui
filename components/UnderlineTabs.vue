<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  items: { type: Array, default: () => [] },
  ariaLabel: { type: String, default: '模块切换' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const navEl = ref(null)

function select(item) {
  if (!item || item.disabled) return
  if (item.value === props.modelValue) return
  emit('update:modelValue', item.value)
  emit('change', item.value)
}

async function scrollActiveIntoView() {
  await nextTick()
  const active = navEl.value?.querySelector?.('.ge-utab.active')
  active?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' })
}

function onKeyDown(e) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
  const enabled = (props.items || [])
    .map((item, idx) => ({ item, idx }))
    .filter((entry) => entry.item && !entry.item.disabled)
  if (enabled.length < 2) return
  const curPos = Math.max(
    0,
    enabled.findIndex((entry) => entry.item.value === props.modelValue),
  )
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
    const btn = navEl.value?.children?.[target.idx]
    btn?.focus?.()
    btn?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' })
  })
}

onMounted(scrollActiveIntoView)
watch(() => props.modelValue, scrollActiveIntoView)
</script>

<template>
  <nav ref="navEl" class="ge-utabs" role="tablist" :aria-label="ariaLabel" @keydown="onKeyDown">
    <button
      v-for="item in items"
      :key="String(item.value)"
      type="button"
      role="tab"
      class="ge-utab"
      :class="{ active: item.value === modelValue }"
      :aria-selected="item.value === modelValue"
      :disabled="Boolean(item.disabled)"
      @click="select(item)"
    >
      <span v-if="item.icon" class="ms sm" aria-hidden="true">{{ item.icon }}</span>
      <span>{{ item.label }}</span>
      <span
        v-if="item.count !== undefined && item.count !== null && item.count !== 0"
        class="ge-utab-cnt mono-num"
      >
        {{ item.count }}
      </span>
    </button>
  </nav>
</template>

<style scoped>
.ge-utabs {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  max-width: 100%;
  overflow-x: auto;
  border-bottom: 1px solid var(--ss-line);
  padding-bottom: 1px;
  scrollbar-width: none;
}
.ge-utabs::-webkit-scrollbar {
  display: none;
}
.ge-utab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 14px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  flex: none;
  transition: color 0.14s var(--ss-ease), border-color 0.14s var(--ss-ease);
}
.ge-utab:hover:not(:disabled) {
  color: var(--md-sys-color-on-surface);
}
.ge-utab:focus-visible {
  outline: 2px solid var(--md-sys-color-primary);
  outline-offset: -2px;
  border-radius: var(--ss-radius-sm) var(--ss-radius-sm) 0 0;
}
.ge-utab:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.ge-utab.active {
  color: var(--md-sys-color-on-surface);
  font-weight: 600;
  border-bottom-color: var(--md-sys-color-primary);
}
.ge-utab-cnt {
  padding: 1px 6px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container);
  font-size: 11px;
  color: var(--md-sys-color-on-surface-variant);
}
</style>
