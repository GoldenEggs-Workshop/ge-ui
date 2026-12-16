<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  activeStep: { type: Number, default: 0 },
  activeKey: { type: [String, Number], default: '' },
  currentStep: { type: Number, default: 0 },
  dashedFuture: { type: Boolean, default: true },
  ariaLabel: { type: String, default: '阶段进度' },
})

const emit = defineEmits(['select'])

const normalized = computed(() =>
  (props.items || []).map((raw, idx) => {
    const obj = typeof raw === 'string' ? { label: raw } : raw || {}
    const stepNum = Number.isFinite(Number(obj.step)) && Number(obj.step) > 0 ? Number(obj.step) : idx + 1
    let state = obj.state
    if (!state) {
      if (props.currentStep > 0) {
        state = stepNum < props.currentStep ? 'done' : stepNum === props.currentStep ? 'current' : 'future'
      } else {
        state = 'future'
      }
    }
    const key = obj.key !== undefined && obj.key !== null ? obj.key : `${stepNum}-${obj.label || ''}`
    const selectable = Boolean(obj.selectable)
    const isViewing =
      props.activeKey !== '' && props.activeKey !== null && props.activeKey !== undefined
        ? key === props.activeKey || obj.label === props.activeKey
        : props.activeStep > 0
          ? stepNum === props.activeStep
          : state === 'current'
    return {
      raw,
      key,
      step: stepNum,
      label: String(obj.label || ''),
      title: String(obj.title || ''),
      state,
      selectable,
      isViewing,
      lineDone: state === 'done' || state === 'current',
    }
  }),
)

function onClick(item, idx) {
  if (!item.selectable) return
  emit('select', item.raw, idx)
}
</script>

<template>
  <nav v-if="normalized.length" class="ge-sr" :aria-label="ariaLabel">
    <template v-for="(item, idx) in normalized" :key="item.key">
      <span
        v-if="idx > 0"
        class="ge-sr-line"
        :class="{ done: item.lineDone, dashed: dashedFuture && !item.lineDone }"
        aria-hidden="true"
      />
      <button
        v-if="item.selectable"
        type="button"
        class="ge-sr-step"
        :class="[`is-${item.state}`, { 'is-viewing': item.isViewing }]"
        :title="item.title || undefined"
        :aria-current="item.state === 'current' ? 'step' : undefined"
        :aria-pressed="item.isViewing"
        @click="onClick(item, idx)"
      >
        <span class="ge-sr-num mono-num">{{ item.step }}</span>
        <span class="ge-sr-name">{{ item.label }}</span>
      </button>
      <span
        v-else
        class="ge-sr-step is-future is-disabled"
        :title="item.title || undefined"
        aria-disabled="true"
      >
        <span class="ge-sr-num mono-num">{{ item.step }}</span>
        <span class="ge-sr-name">{{ item.label }}</span>
      </span>
    </template>
  </nav>
</template>

<style scoped>
.ge-sr {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
  max-width: 100%;
  padding: 2px 0;
}
.ge-sr-line {
  width: 26px;
  flex: none;
  border-top: 1.5px solid var(--ge-track-line, var(--ss-line-strong));
}
.ge-sr-line.dashed {
  border-top-style: dashed;
}
.ge-sr-line.done {
  border-top: 2px solid var(--ge-done-line, var(--md-sys-color-success));
}
.ge-sr-step {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 3px 7px 3px 3px;
  border-radius: var(--ss-radius-pill);
  border: 1px solid transparent;
  background: transparent;
  font-size: 13.5px;
  color: var(--md-sys-color-on-surface-variant);
  white-space: nowrap;
  flex: none;
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}
button.ge-sr-step {
  cursor: pointer;
}
button.ge-sr-step:hover {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
button.ge-sr-step:focus-visible {
  outline: 2px solid var(--md-sys-color-primary);
  outline-offset: 1px;
}
.ge-sr-step.is-viewing:not(.is-current) {
  background: var(--md-sys-color-surface-container-high);
  border-color: var(--ss-line-strong);
  color: var(--md-sys-color-on-surface);
  font-weight: 600;
}
.ge-sr-step.is-current {
  color: var(--md-sys-color-on-surface);
  font-weight: 700;
}
.ge-sr-step.is-disabled {
  color: var(--md-sys-color-on-surface-faint);
  cursor: default;
}
.ge-sr-num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface-variant);
}
.ge-sr-step.is-done .ge-sr-num {
  background: var(--ge-done-bg, var(--md-sys-color-success-soft));
  color: var(--ge-done-ink, var(--md-sys-color-success));
}
.ge-sr-step.is-current .ge-sr-num {
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
}
@media (max-width: 640px) {
  .ge-sr {
    gap: 6px;
  }
  .ge-sr-line {
    width: 14px;
  }
}
</style>
