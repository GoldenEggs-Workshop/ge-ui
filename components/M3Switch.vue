<script setup>
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  label: { type: String, default: '' },
  description: { type: String, default: '' },
  stateText: { type: Boolean, default: false },
  onText: { type: String, default: '已开启' },
  offText: { type: String, default: '已关闭' },
  size: { type: String, default: 'md' }, // 'md' | 'sm'
  ariaLabel: { type: String, default: '' },
  ariaLabelledby: { type: String, default: '' },
  ariaDescribedby: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])

function toggle() {
  if (props.disabled) return
  const next = !props.modelValue
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<template>
  <button
    type="button"
    role="switch"
    class="ge-sw"
    :class="[`size-${size}`, { 'is-on': modelValue, 'has-copy': Boolean(label || description) }]"
    :aria-checked="modelValue"
    :aria-label="ariaLabel || (!ariaLabelledby && label ? label : undefined)"
    :aria-labelledby="ariaLabelledby || undefined"
    :aria-describedby="ariaDescribedby || undefined"
    :disabled="disabled"
    @click="toggle"
  >
    <span v-if="label || description" class="ge-sw-copy">
      <span v-if="label" class="ge-sw-lbl">{{ label }}</span>
      <span v-if="description" class="ge-sw-desc">{{ description }}</span>
    </span>
    <span class="ge-sw-ctrl">
      <span v-if="stateText" class="ge-sw-state">{{ modelValue ? onText : offText }}</span>
      <span class="ge-sw-track" aria-hidden="true">
        <span class="ge-sw-thumb" />
      </span>
    </span>
  </button>
</template>

<style scoped>
.ge-sw {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--md-sys-color-on-surface);
  font: inherit;
  text-align: left;
  cursor: pointer;
  user-select: none;
}
.ge-sw.has-copy {
  width: 100%;
}
.ge-sw:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ge-sw-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.ge-sw-lbl {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--md-sys-color-on-surface);
  line-height: 1.35;
}
.ge-sw-desc {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-variant);
  line-height: 1.45;
}
.ge-sw-ctrl {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
}
.ge-sw-state {
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
  white-space: nowrap;
}
.ge-sw-track {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 42px;
  height: 24px;
  padding: 3px;
  border-radius: 999px;
  background: var(--md-sys-color-surface-container-highest);
  border: 1px solid var(--ss-line-strong);
  transition: background-color 0.18s cubic-bezier(0.2, 0, 0, 1), border-color 0.18s cubic-bezier(0.2, 0, 0, 1);
  flex: none;
}
.ge-sw-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--md-sys-color-on-surface-variant);
  transform: translateX(0);
  transition: transform 0.18s cubic-bezier(0.2, 0, 0, 1), background-color 0.18s cubic-bezier(0.2, 0, 0, 1);
}
.ge-sw.is-on .ge-sw-track {
  background: var(--md-sys-color-primary);
  border-color: var(--md-sys-color-primary);
}
.ge-sw.is-on .ge-sw-thumb {
  background: var(--md-sys-color-on-primary);
  transform: translateX(18px);
}
.ge-sw.size-sm .ge-sw-track {
  width: 36px;
  height: 20px;
  padding: 2px;
}
.ge-sw.size-sm .ge-sw-thumb {
  width: 14px;
  height: 14px;
}
.ge-sw.size-sm.is-on .ge-sw-thumb {
  transform: translateX(16px);
}
.ge-sw:focus-visible .ge-sw-track {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--md-sys-color-primary) 22%, transparent);
}
</style>
