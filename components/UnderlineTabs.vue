<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  items: { type: Array, default: () => [] },
  ariaLabel: { type: String, default: '模块切换' },
  hideIcons: { type: Boolean, default: false },
  variant: { type: String, default: 'default' }, // 'default' | 'prominent'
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
  <div class="ge-utabs-bar" :class="{ 'is-prominent': variant === 'prominent' }">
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
        <span v-if="item.icon && !hideIcons" class="ms sm" aria-hidden="true">{{ item.icon }}</span>
        <span>{{ item.label }}</span>
        <span
          v-if="item.count !== undefined && item.count !== null && item.count !== 0"
          class="ge-utab-cnt mono-num"
        >
          {{ item.count }}
        </span>
      </button>
    </nav>
    <div v-if="$slots.actions" class="ge-utabs-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.ge-utabs-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
  max-width: 100%;
  border-bottom: 1px solid var(--ss-line);
}
.ge-utabs {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
}
.ge-utabs::-webkit-scrollbar {
  display: none;
}
.ge-utabs-bar.is-prominent .ge-utabs {
  gap: 8px;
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
.ge-utabs-bar.is-prominent .ge-utab {
  height: 44px;
  padding: 0 12px;
  font-size: 15.5px;
  border-bottom-width: 3px;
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
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 6px;
  background: var(--md-sys-color-surface-container-high);
  font-size: 12px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ge-utabs-actions {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 4px;
}
@media (max-width: 768px) {
  .ge-utabs-bar {
    flex-wrap: wrap;
    row-gap: 4px;
  }
  .ge-utabs-bar.is-prominent .ge-utab {
    height: 40px;
    padding: 0 10px;
    font-size: 14.5px;
  }
}
</style>
