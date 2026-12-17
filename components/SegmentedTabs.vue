<script setup>
const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  items: { type: Array, default: () => [] },
  label: { type: String, default: '' },
  size: { type: String, default: 'md' }, // 'md' | 'sm'
  scrollable: { type: Boolean, default: false },
  ariaLabel: { type: String, default: '分组导航' },
})

const emit = defineEmits(['update:modelValue', 'change'])

function select(item, event) {
  if (!item || item.disabled) {
    event?.preventDefault?.()
    return
  }
  if (item.value === props.modelValue) return
  emit('update:modelValue', item.value)
  emit('change', item.value)
}
</script>

<template>
  <nav class="ge-seg" :class="[`size-${size}`, { 'is-scroll': scrollable }]" :aria-label="ariaLabel">
    <span v-if="label" class="ge-seg-label">{{ label }}</span>
    <component
      :is="item.href ? 'a' : 'button'"
      v-for="item in items"
      :key="String(item.value)"
      :href="item.href || undefined"
      :type="item.href ? undefined : 'button'"
      class="ge-seg-btn"
      :class="{ active: item.value === modelValue, disabled: Boolean(item.disabled) }"
      :disabled="!item.href && Boolean(item.disabled)"
      :title="item.title || undefined"
      :aria-current="item.value === modelValue ? 'page' : undefined"
      @click="select(item, $event)"
    >
      <span v-if="item.icon" class="ms ge-seg-ico" aria-hidden="true">{{ item.icon }}</span>
      <span>{{ item.label }}</span>
      <span v-if="item.tag" class="ge-seg-tag">{{ item.tag }}</span>
      <span v-if="item.count !== undefined && item.count !== null" class="ge-seg-cnt mono-num">{{ item.count }}</span>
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
  border-radius: var(--ss-radius-lg);
  background: var(--md-sys-color-surface-container);
  max-width: 100%;
}
.ge-seg.size-sm {
  padding: 2px;
  border-radius: var(--ss-radius-md);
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
  color: var(--md-sys-color-on-surface-faint);
  padding: 0 8px 0 9px;
  margin-right: 2px;
  white-space: nowrap;
  flex: none;
  user-select: none;
  border-right: 1px solid var(--ss-line);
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
  border-radius: var(--ss-radius-md);
  color: var(--md-sys-color-on-surface-variant);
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
  border-radius: calc(var(--ss-radius-md) - 2px);
  font-size: 12.5px;
}
.ge-seg-btn:hover:not(:disabled):not(.disabled):not(.active):not([aria-current='page']) {
  color: var(--md-sys-color-on-surface);
  background: var(--ss-hover);
}
.ge-seg-btn:disabled,
.ge-seg-btn.disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.ge-seg-btn.active,
.ge-seg-btn[aria-current='page'],
.ge-seg-btn.active:hover,
.ge-seg-btn[aria-current='page']:hover {
  color: var(--md-sys-color-on-surface);
  background: var(--ss-raised);
  font-weight: 600;
  box-shadow: var(--ss-shadow-card);
}
.ge-seg-ico {
  font-size: 16px;
}
.ge-seg-tag {
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-highest);
  color: var(--md-sys-color-on-surface-variant);
  line-height: 1.25;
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
