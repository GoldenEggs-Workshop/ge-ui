<script setup>
const props = defineProps({
  modelValue: { type: [String, Number, Array], default: '' },
  items: { type: Array, default: () => [] },
  multiple: { type: Boolean, default: false },
  scrollable: { type: Boolean, default: false },
  size: { type: String, default: 'md' }, // 'md' | 'sm'
  ariaLabel: { type: String, default: '筛选' },
})

const emit = defineEmits(['update:modelValue', 'change'])

function isSelected(item) {
  if (props.multiple) {
    return Array.isArray(props.modelValue) && props.modelValue.includes(item.value)
  }
  return props.modelValue === item.value
}

function toggle(item) {
  if (!item || item.disabled) return
  if (props.multiple) {
    const cur = Array.isArray(props.modelValue) ? props.modelValue.slice() : []
    const idx = cur.indexOf(item.value)
    if (idx >= 0) cur.splice(idx, 1)
    else cur.push(item.value)
    emit('update:modelValue', cur)
    emit('change', cur)
    return
  }
  if (props.modelValue === item.value) return
  emit('update:modelValue', item.value)
  emit('change', item.value)
}
</script>

<template>
  <div class="ge-chips" :class="[`size-${size}`, { 'is-scroll': scrollable }]" role="group" :aria-label="ariaLabel">
    <button
      v-for="item in items"
      :key="String(item.value)"
      type="button"
      class="ge-chip"
      :class="{ active: isSelected(item) }"
      :disabled="Boolean(item.disabled)"
      :title="item.title || undefined"
      :aria-pressed="isSelected(item)"
      @click="toggle(item)"
    >
      <span v-if="item.dot" class="ge-chip-dot" :style="{ background: item.dot }" aria-hidden="true" />
      <span v-else-if="item.icon" class="ms ge-chip-ico" aria-hidden="true">{{ item.icon }}</span>
      <span>{{ item.label }}</span>
      <span v-if="item.tag" class="ge-chip-tag">{{ item.tag }}</span>
      <span v-if="item.count !== undefined && item.count !== null" class="ge-chip-cnt mono-num">{{ item.count }}</span>
    </button>
  </div>
</template>

<style scoped>
.ge-chips {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  max-width: 100%;
}
.ge-chips.is-scroll {
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.ge-chips.is-scroll::-webkit-scrollbar {
  display: none;
}
.ge-chip {
  box-sizing: border-box;
  height: 32px;
  padding: 0 12px;
  border-radius: var(--ss-radius-pill);
  border: 1px solid var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-lowest);
  color: var(--md-sys-color-on-surface-variant);
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  flex: none;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.ge-chips.size-sm .ge-chip {
  height: 28px;
  padding: 0 10px;
  font-size: 12.5px;
}
.ge-chip:hover:not(:disabled):not(.active) {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
.ge-chip:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.ge-chip.active {
  background: var(--md-sys-color-primary);
  border-color: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  font-weight: 600;
}
.ge-chip.active:hover:not(:disabled) {
  background: var(--md-sys-color-primary-hover);
  border-color: var(--md-sys-color-primary-hover);
  color: var(--md-sys-color-on-primary);
}
.ge-chip-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
}
.ge-chip-ico {
  font-size: 15px;
}
.ge-chip-tag {
  font-size: 10.5px;
  padding: 1px 5px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface-variant);
}
.ge-chip.active .ge-chip-tag {
  background: color-mix(in srgb, var(--md-sys-color-on-primary) 18%, transparent);
  color: var(--md-sys-color-on-primary);
}
.ge-chip-cnt {
  font-size: 11px;
  color: var(--md-sys-color-on-surface-faint);
}
.ge-chip.active .ge-chip-cnt {
  color: color-mix(in srgb, var(--md-sys-color-on-primary) 78%, transparent);
}
</style>
