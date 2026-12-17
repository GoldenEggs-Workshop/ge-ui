<script setup>
import { computed, nextTick, onMounted, ref, useAttrs, watch } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: String, default: '' },
  rows: { type: Number, default: 3 },
  autosize: { type: Boolean, default: false },
  placeholder: { type: String, default: '' },
  maxlength: { type: Number, default: undefined },
  showCount: { type: Boolean, default: false },
  invalid: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  id: { type: String, default: '' },
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'input', 'change', 'focus', 'blur'])

const attrs = useAttrs()
const textareaEl = ref(null)

const textareaAttrs = computed(() => {
  const { class: _c, style: _s, ...rest } = attrs
  return rest
})

const charCount = computed(() => String(props.modelValue ?? '').length)
const countText = computed(() =>
  props.maxlength !== undefined && props.maxlength !== null
    ? `${charCount.value} / ${props.maxlength}`
    : String(charCount.value),
)
const isOverLimit = computed(
  () => props.maxlength !== undefined && props.maxlength !== null && charCount.value > props.maxlength,
)

function syncHeight() {
  const el = textareaEl.value
  if (!el) return
  if (!props.autosize) {
    el.style.height = ''
    return
  }
  el.style.height = 'auto'
  const scrollH = el.scrollHeight
  if (scrollH > 0) {
    const cs = typeof window !== 'undefined' ? window.getComputedStyle(el) : null
    const borderY = cs
      ? (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0)
      : 2
    el.style.height = `${Math.ceil(scrollH + borderY)}px`
  }
}

function onInput(e) {
  const val = e.target.value
  emit('update:modelValue', val)
  emit('input', val, e)
  if (props.autosize) nextTick(syncHeight)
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

function focus() {
  textareaEl.value?.focus?.()
}

function blur() {
  textareaEl.value?.blur?.()
}

onMounted(() => {
  if (props.autosize) nextTick(syncHeight)
})

watch(
  () => [props.modelValue, props.autosize, props.rows],
  () => {
    nextTick(syncHeight)
  },
)

defineExpose({ focus, blur, textareaEl })
</script>

<template>
  <div class="ge-ta-wrap" :class="attrs.class" :style="attrs.style">
    <textarea
      v-bind="textareaAttrs"
      :id="id || undefined"
      ref="textareaEl"
      class="ge-textarea ge-ta-ctrl"
      :class="{
        'is-invalid': invalid,
        'is-autosize': autosize,
        'is-readonly': readonly,
      }"
      :value="modelValue"
      :rows="rows"
      :placeholder="placeholder || undefined"
      :maxlength="maxlength"
      :disabled="disabled"
      :readonly="readonly"
      :aria-label="ariaLabel || undefined"
      :aria-invalid="invalid ? 'true' : undefined"
      @input="onInput"
      @change="onChange"
      @focus="onFocus"
      @blur="onBlur"
    />
    <div v-if="showCount" class="ge-ta-count ge-mono" :class="{ 'is-over': isOverLimit || invalid }">
      {{ countText }}
    </div>
  </div>
</template>

<style scoped>
.ge-ta-wrap {
  width: 100%;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.ge-ta-ctrl {
  font-size: 13.5px;
}

.ge-ta-ctrl::placeholder {
  color: var(--ge-fg-faint);
}

.ge-ta-ctrl.is-autosize {
  resize: none;
  overflow-y: hidden;
}

.ge-ta-ctrl.is-readonly {
  background: var(--ge-surface-low);
}

.ge-ta-count {
  margin-top: 4px;
  text-align: right;
  font-size: 11.5px;
  line-height: 1.2;
  color: var(--ge-fg-faint);
}

.ge-ta-count.is-over {
  color: var(--ge-error);
}
</style>
