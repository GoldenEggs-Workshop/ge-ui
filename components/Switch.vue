<script setup>
import { computed } from 'vue'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  label: { type: String, default: '' },
  description: { type: String, default: '' },
  stateText: { type: Boolean, default: false },
  onText: { type: String, default: '' },
  offText: { type: String, default: '' },
  size: { type: String, default: 'md' }, // 'md' | 'sm'
  ariaLabel: { type: String, default: '' },
  ariaLabelledby: { type: String, default: '' },
  ariaDescribedby: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const locale = useLocale()

const resolvedOnText = computed(() => props.onText || locale.value.switch.on)
const resolvedOffText = computed(() => props.offText || locale.value.switch.off)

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
    class="ge-switch"
    :class="[`size-${size}`, { 'is-on': modelValue, 'has-copy': Boolean(label || description) }]"
    :aria-checked="modelValue"
    :aria-label="ariaLabel || (!ariaLabelledby && label ? label : undefined)"
    :aria-labelledby="ariaLabelledby || undefined"
    :aria-describedby="ariaDescribedby || undefined"
    :disabled="disabled"
    @click="toggle"
  >
    <span v-if="label || description" class="ge-switch-copy">
      <span v-if="label" class="ge-switch-lbl">{{ label }}</span>
      <span v-if="description" class="ge-switch-desc">{{ description }}</span>
    </span>
    <span class="ge-switch-ctrl">
      <span v-if="stateText" class="ge-switch-state">{{ modelValue ? resolvedOnText : resolvedOffText }}</span>
      <span class="ge-switch-track" aria-hidden="true">
        <span class="ge-switch-thumb" />
      </span>
    </span>
  </button>
</template>

<style scoped>
.ge-switch {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--ge-fg);
  font: inherit;
  text-align: left;
  cursor: pointer;
  user-select: none;
}
.ge-switch.has-copy {
  width: 100%;
}
.ge-switch:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ge-switch-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.ge-switch-lbl {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ge-fg);
  line-height: 1.35;
}
.ge-switch-desc {
  font-size: 12px;
  color: var(--ge-fg-muted);
  line-height: 1.45;
}
.ge-switch-ctrl {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
}
.ge-switch-state {
  font-size: 12.5px;
  color: var(--ge-fg-muted);
  white-space: nowrap;
}
.ge-switch-track {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 42px;
  height: 24px;
  padding: 3px;
  border-radius: var(--ge-radius-pill);
  background: var(--ge-surface-highest);
  border: 1px solid var(--ge-border-strong);
  transition: background-color 0.18s var(--ge-ease), border-color 0.18s var(--ge-ease);
  flex: none;
}
.ge-switch-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--ge-fg-muted);
  transform: translateX(0);
  transition: transform 0.18s var(--ge-ease), background-color 0.18s var(--ge-ease);
}
.ge-switch.is-on .ge-switch-track {
  background: var(--ge-primary);
  border-color: var(--ge-primary);
}
.ge-switch.is-on .ge-switch-thumb {
  background: var(--ge-on-primary);
  transform: translateX(18px);
}
.ge-switch.size-sm .ge-switch-track {
  width: 36px;
  height: 20px;
  padding: 2px;
}
.ge-switch.size-sm .ge-switch-thumb {
  width: 14px;
  height: 14px;
}
.ge-switch.size-sm.is-on .ge-switch-thumb {
  transform: translateX(16px);
}
.ge-switch:focus-visible .ge-switch-track {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ge-primary) 22%, transparent);
}
</style>
