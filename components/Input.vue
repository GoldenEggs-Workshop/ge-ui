<script setup>
import { computed, ref, useAttrs } from 'vue'
import { useLocale } from '../utils/locale.js'

defineOptions({ inheritAttrs: false })

const ALLOWED_TYPES = new Set(['text', 'email', 'password', 'number', 'search', 'url', 'tel'])

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  size: { type: String, default: 'md' }, // 'sm' | 'md' | 'lg'
  placeholder: { type: String, default: '' },
  clearable: { type: Boolean, default: false },
  prefixIcon: { type: String, default: '' },
  suffixIcon: { type: String, default: '' },
  invalid: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  maxlength: { type: Number, default: undefined },
  id: { type: String, default: '' },
  name: { type: String, default: '' },
  autocomplete: { type: String, default: '' },
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'input', 'change', 'clear', 'focus', 'blur'])

const attrs = useAttrs()
const locale = useLocale()
const inputEl = ref(null)

const safeType = computed(() => (ALLOWED_TYPES.has(props.type) ? props.type : 'text'))

const inputAttrs = computed(() => {
  const { class: _c, style: _s, ...rest } = attrs
  return rest
})

const hasValue = computed(
  () => props.modelValue !== '' && props.modelValue !== null && props.modelValue !== undefined,
)

const showClear = computed(
  () => props.clearable && !props.disabled && !props.readonly && hasValue.value,
)

function onInput(e) {
  const val = e.target.value
  emit('update:modelValue', val)
  emit('input', val, e)
}

function onChange(e) {
  emit('change', e.target.value, e)
}

function onFocus(e) {
  emit('focus', e)
}

function onBlur(e) {
  emit('blur', e)
}

function clear() {
  if (props.disabled || props.readonly) return
  emit('update:modelValue', '')
  emit('clear')
  inputEl.value?.focus?.()
}

function focus() {
  inputEl.value?.focus?.()
}

function blur() {
  inputEl.value?.blur?.()
}

defineExpose({ focus, blur, inputEl })
</script>

<template>
  <div
    class="ge-inp-wrap"
    :class="[
      attrs.class,
      `sz-${size}`,
      {
        'is-invalid': invalid,
        'is-disabled': disabled,
        'is-readonly': readonly,
      },
    ]"
    :style="attrs.style"
  >
    <span v-if="$slots.prefix || prefixIcon" class="ge-inp-affix ge-inp-prefix">
      <slot name="prefix">
        <span class="ms sm ge-inp-ico" aria-hidden="true">{{ prefixIcon }}</span>
      </slot>
    </span>

    <input
      v-bind="inputAttrs"
      :id="id || undefined"
      ref="inputEl"
      :name="name || undefined"
      :type="safeType"
      class="ge-inp-ctrl"
      :value="modelValue"
      :placeholder="placeholder || undefined"
      :disabled="disabled"
      :readonly="readonly"
      :maxlength="maxlength"
      :autocomplete="autocomplete || undefined"
      :aria-label="ariaLabel || undefined"
      :aria-invalid="invalid ? 'true' : undefined"
      @input="onInput"
      @change="onChange"
      @focus="onFocus"
      @blur="onBlur"
    />

    <button
      v-if="showClear"
      type="button"
      class="ge-inp-clear"
      :aria-label="locale.common.clear"
      @mousedown.prevent
      @click="clear"
    >
      <span class="ms sm" aria-hidden="true">close</span>
    </button>

    <span v-if="$slots.suffix || suffixIcon" class="ge-inp-affix ge-inp-suffix">
      <slot name="suffix">
        <span class="ms sm ge-inp-ico" aria-hidden="true">{{ suffixIcon }}</span>
      </slot>
    </span>
  </div>
</template>

<style scoped>
.ge-inp-wrap {
  width: 100%;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border-strong);
  background: var(--ge-bg);
  color: var(--ge-fg);
  box-sizing: border-box;
  transition: border-color 0.16s var(--ge-ease), box-shadow 0.16s var(--ge-ease),
    background-color 0.16s var(--ge-ease);
}

.ge-inp-wrap.sz-sm {
  height: 32px;
  padding: 0 10px;
  font-size: 13px;
  background: var(--ge-surface-lowest);
}

.ge-inp-wrap.sz-md {
  height: 36px;
  padding: 0 12px;
  font-size: 13.5px;
}

.ge-inp-wrap.sz-lg {
  height: 40px;
  padding: 0 14px;
  font-size: 14px;
}

.ge-inp-wrap:focus-within:not(.is-disabled) {
  border-color: var(--ge-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ge-primary) 12%, transparent);
}

.ge-inp-wrap.is-invalid {
  border-color: var(--ge-error);
}

.ge-inp-wrap.is-invalid:focus-within:not(.is-disabled) {
  border-color: var(--ge-error);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ge-error) 16%, transparent);
}

.ge-inp-wrap.is-disabled {
  opacity: 0.55;
  cursor: not-allowed;
  background: var(--ge-surface-low);
}

.ge-inp-wrap.is-readonly {
  background: var(--ge-surface-low);
}

.ge-inp-ctrl {
  flex: 1;
  min-width: 0;
  width: 100%;
  height: 100%;
  padding: 0;
  margin: 0;
  border: 0;
  outline: 0;
  box-shadow: none;
  background: transparent;
  color: inherit;
  font: inherit;
}

.ge-inp-ctrl:focus,
.ge-inp-ctrl:focus-visible {
  border: 0;
  outline: 0;
  box-shadow: none;
}

.ge-inp-ctrl:disabled {
  cursor: not-allowed;
}

.ge-inp-ctrl::placeholder {
  color: var(--ge-fg-faint);
}

.ge-inp-ctrl::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}

.ge-inp-affix {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  color: var(--ge-fg-faint);
}

.ge-inp-ico {
  color: inherit;
}

.ge-inp-clear {
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--ge-fg-faint);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
  transition: background-color 0.14s var(--ge-ease), color 0.14s var(--ge-ease);
}

.ge-inp-clear:hover {
  background: var(--ge-hover);
  color: var(--ge-fg);
}

.ge-inp-clear:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: 1px;
}
</style>
