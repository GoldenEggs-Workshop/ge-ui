<script setup>
import { computed, ref, useSlots } from 'vue'

const props = defineProps({
  modelValue: { type: [Boolean, Array], default: false },
  value: { default: undefined },
  indeterminate: { type: Boolean, default: false },
  label: { type: String, default: '' },
  description: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  size: { type: String, default: 'md' }, // 'sm' | 'md'
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])

const slots = useSlots()
const inputEl = ref(null)

const isArrayMode = computed(() => Array.isArray(props.modelValue))

const isChecked = computed(() => {
  if (isArrayMode.value) {
    return props.modelValue.includes(props.value)
  }
  return Boolean(props.modelValue)
})

const hasCopy = computed(() => Boolean(props.label || props.description || slots.default))

function onChange(e) {
  if (props.disabled) return
  const checked = Boolean(e.target.checked)
  if (isArrayMode.value) {
    const next = [...props.modelValue]
    const idx = next.indexOf(props.value)
    if (checked && idx === -1) next.push(props.value)
    else if (!checked && idx !== -1) next.splice(idx, 1)
    emit('update:modelValue', next)
    emit('change', next, e)
  } else {
    emit('update:modelValue', checked)
    emit('change', checked, e)
  }
}

defineExpose({
  focus: () => inputEl.value?.focus?.(),
  inputEl,
})
</script>

<template>
  <label
    class="ge-chk"
    :class="[
      `sz-${size}`,
      {
        'is-checked': isChecked,
        'is-indeterminate': indeterminate,
        'is-disabled': disabled,
        'has-copy': hasCopy,
      },
    ]"
  >
    <span class="ge-chk-ctrl">
      <input
        ref="inputEl"
        type="checkbox"
        class="ge-chk-native"
        :checked="isChecked"
        :indeterminate.prop="indeterminate"
        :disabled="disabled"
        :aria-label="ariaLabel || (!hasCopy && label ? label : undefined)"
        @change="onChange"
      />
      <span class="ge-chk-box" aria-hidden="true">
        <span v-if="indeterminate" class="ms xs ge-chk-ico">remove</span>
        <span v-else-if="isChecked" class="ms xs ge-chk-ico">check</span>
      </span>
    </span>
    <span v-if="hasCopy" class="ge-chk-copy">
      <span v-if="label || $slots.default" class="ge-chk-lbl">
        <slot>{{ label }}</slot>
      </span>
      <span v-if="description" class="ge-chk-desc">{{ description }}</span>
    </span>
  </label>
</template>

<style scoped>
.ge-chk {
  display: inline-flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  color: var(--ge-fg);
  vertical-align: middle;
}

.ge-chk:not(.has-copy) {
  align-items: center;
  justify-content: center;
}

.ge-chk.is-disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.ge-chk-ctrl {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.ge-chk.has-copy .ge-chk-ctrl {
  margin-top: 1px;
}

.ge-chk-native {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  opacity: 0;
  cursor: inherit;
}

.ge-chk-box {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 1.5px solid var(--ge-border-strong);
  background: var(--ge-surface-lowest);
  color: var(--ge-on-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.14s var(--ge-ease), border-color 0.14s var(--ge-ease),
    box-shadow 0.14s var(--ge-ease);
}

.ge-chk.sz-sm .ge-chk-box {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.ge-chk:hover:not(.is-disabled) .ge-chk-box {
  border-color: var(--ge-primary);
  background: var(--ge-hover);
}

.ge-chk.is-checked .ge-chk-box,
.ge-chk.is-indeterminate .ge-chk-box,
.ge-chk.is-checked:hover:not(.is-disabled) .ge-chk-box,
.ge-chk.is-indeterminate:hover:not(.is-disabled) .ge-chk-box {
  border-color: var(--ge-primary);
  background: var(--ge-primary);
  color: var(--ge-on-primary);
}

.ge-chk-native:focus-visible + .ge-chk-box {
  border-color: var(--ge-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ge-primary) 18%, transparent);
}

.ge-chk-ico {
  font-size: 14px;
  font-variation-settings: 'FILL' 0, 'wght' 600, 'GRAD' 0, 'opsz' 20;
}

.ge-chk.sz-sm .ge-chk-ico {
  font-size: 12px;
}

.ge-chk-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ge-chk-lbl {
  font-size: 13.5px;
  line-height: 1.4;
  color: var(--ge-fg);
}

.ge-chk.sz-sm .ge-chk-lbl {
  font-size: 13px;
}

.ge-chk-desc {
  font-size: 12px;
  line-height: 1.45;
  color: var(--ge-fg-muted);
}
</style>
