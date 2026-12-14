<script setup>
const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  items: { type: Array, default: () => [] },
  size: { type: String, default: 'md' }, // 'md' | 'sm'
  ariaLabel: { type: String, default: '分组导航' },
})

const emit = defineEmits(['update:modelValue', 'change'])

function select(item) {
  if (!item || item.disabled || item.value === props.modelValue) return
  emit('update:modelValue', item.value)
  emit('change', item.value)
}
</script>

<template>
  <nav class="ge-seg" :class="`size-${size}`" :aria-label="ariaLabel">
    <button
      v-for="item in items"
      :key="String(item.value)"
      type="button"
      class="ge-seg-btn"
      :disabled="Boolean(item.disabled)"
      :aria-current="item.value === modelValue ? 'page' : undefined"
      @click="select(item)"
    >
      <span v-if="item.icon" class="ms ge-seg-ico" aria-hidden="true">{{ item.icon }}</span>
      <span>{{ item.label }}</span>
      <span v-if="item.count !== undefined && item.count !== null" class="ge-seg-cnt mono-num">{{ item.count }}</span>
    </button>
  </nav>
</template>

<style scoped>
.ge-seg {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
  padding: 4px;
  border-radius: var(--ss-radius-lg);
  background: var(--md-sys-color-surface-container);
  max-width: 100%;
}
.ge-seg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 0;
  background: transparent;
  padding: 7px 14px;
  border-radius: var(--ss-radius-md);
  color: var(--md-sys-color-on-surface-variant);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.ge-seg.size-sm .ge-seg-btn {
  padding: 5px 11px;
  font-size: 12.5px;
}
.ge-seg-btn:hover:not(:disabled) {
  color: var(--md-sys-color-on-surface);
}
.ge-seg-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.ge-seg-btn[aria-current='page'] {
  color: var(--md-sys-color-on-surface);
  background: var(--ss-raised);
  box-shadow: var(--ss-shadow-card);
}
.ge-seg-ico {
  font-size: 16px;
}
.ge-seg-cnt {
  font-size: 11px;
  padding: 0 5px;
  min-width: 18px;
  height: 17px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface-variant);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
