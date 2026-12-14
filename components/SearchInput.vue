<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '搜索…' },
  size: { type: String, default: 'sm' }, // 'sm' | 'md'
  width: { type: String, default: '' },
  ariaLabel: { type: String, default: '搜索' },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'clear'])
const inputRef = ref(null)

function onInput(e) {
  emit('update:modelValue', e.target.value)
}

function clear() {
  emit('update:modelValue', '')
  emit('clear')
  inputRef.value?.focus?.()
}

function onKeydown(e) {
  if (e.key === 'Escape' && props.modelValue) {
    e.stopPropagation()
    clear()
  }
}

defineExpose({ focus: () => inputRef.value?.focus?.() })
</script>

<template>
  <div class="ge-search" :class="[`size-${size}`, { disabled }]" :style="width ? { width } : undefined">
    <span class="ms ge-search-ico" aria-hidden="true">search</span>
    <input
      ref="inputRef"
      type="text"
      class="ge-search-in"
      :value="modelValue"
      :placeholder="placeholder"
      :aria-label="ariaLabel"
      :disabled="disabled"
      @input="onInput"
      @keydown="onKeydown"
    />
    <button
      v-if="modelValue && !disabled"
      type="button"
      class="ge-search-clear"
      aria-label="清空搜索"
      @click="clear"
    >
      <span class="ms" aria-hidden="true">close</span>
    </button>
  </div>
</template>

<style scoped>
.ge-search {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  min-width: 180px;
  padding: 0 8px 0 10px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-lowest);
  color: var(--md-sys-color-on-surface);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.ge-search.size-md {
  height: 36px;
  padding: 0 10px 0 12px;
}
.ge-search:focus-within {
  border-color: var(--md-sys-color-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--md-sys-color-primary) 12%, transparent);
}
.ge-search.disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.ge-search-ico {
  font-size: 16px;
  color: var(--md-sys-color-on-surface-faint);
  flex: none;
}
.ge-search-in {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  box-shadow: none;
  background: transparent;
  color: inherit;
  font-size: 13px;
  padding: 0;
}
.ge-search-in:focus,
.ge-search-in:focus-visible {
  border: none;
  outline: none;
  box-shadow: none;
}
.ge-search-in::placeholder {
  color: var(--md-sys-color-on-surface-faint);
}
.ge-search-clear {
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--md-sys-color-on-surface-faint);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
  transition: background-color 0.14s ease, color 0.14s ease;
}
.ge-search-clear:hover {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
.ge-search-clear .ms {
  font-size: 14px;
}
</style>
