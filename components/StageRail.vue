<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  activeStep: { type: Number, default: -1 },
  activeKey: { type: [String, Number], default: '' },
  currentStep: { type: Number, default: 0 },
  dashedFuture: { type: Boolean, default: true },
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['select'])

const normalized = computed(() =>
  (props.items || []).map((raw, idx) => {
    const obj = typeof raw === 'string' ? { label: raw } : raw || {}
    const hasExplicitStep =
      obj.step !== undefined && obj.step !== null && Number.isFinite(Number(obj.step)) && Number(obj.step) >= 0
    const stepIdx = hasExplicitStep ? Number(obj.step) : idx
    let state = obj.state
    if (!state) {
      if (props.currentStep >= 0) {
        state = stepIdx < props.currentStep ? 'done' : stepIdx === props.currentStep ? 'current' : 'future'
      } else {
        state = 'future'
      }
    }
    const key = obj.key !== undefined && obj.key !== null ? obj.key : `${stepIdx}-${obj.label || ''}`
    const selectable = Boolean(obj.selectable)
    const isViewing =
      props.activeKey !== '' && props.activeKey !== null && props.activeKey !== undefined
        ? key === props.activeKey || obj.label === props.activeKey
        : props.activeStep >= 0
          ? stepIdx === props.activeStep
          : state === 'current'
    return {
      raw,
      key,
      index: idx,
      displayNum: stepIdx + 1,
      label: String(obj.label || ''),
      title: String(obj.title || ''),
      state,
      selectable,
      isViewing,
      lineDone: state === 'done' || state === 'current',
    }
  }),
)

function onClick(item) {
  if (!item.selectable) return
  emit('select', { item: item.raw, index: item.index, key: item.key })
}
</script>

<template>
  <nav v-if="normalized.length" class="ge-sr" :aria-label="ariaLabel || undefined">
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
        @click="onClick(item)"
      >
        <span class="ge-sr-num ge-mono-num">{{ item.displayNum }}</span>
        <span class="ge-sr-name">{{ item.label }}</span>
      </button>
      <span
        v-else
        class="ge-sr-step is-disabled"
        :class="`is-${item.state}`"
        :title="item.title || undefined"
        :aria-current="item.state === 'current' ? 'step' : undefined"
        aria-disabled="true"
      >
        <span class="ge-sr-num ge-mono-num">{{ item.displayNum }}</span>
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
  border-top: 1.5px solid var(--ge-track-line);
}
.ge-sr-line.dashed {
  border-top-style: dashed;
}
.ge-sr-line.done {
  border-top: 2px solid var(--ge-done-line);
}
.ge-sr-step {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 3px 7px 3px 3px;
  border-radius: var(--ge-radius-pill);
  border: 1px solid transparent;
  background: transparent;
  font-size: 13.5px;
  color: var(--ge-fg-muted);
  white-space: nowrap;
  flex: none;
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}
button.ge-sr-step {
  cursor: pointer;
}
button.ge-sr-step:hover {
  background: var(--ge-hover);
  color: var(--ge-fg);
}
button.ge-sr-step:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: 1px;
}
.ge-sr-step.is-viewing:not(.is-current) {
  background: var(--ge-surface-high);
  border-color: var(--ge-border-strong);
  color: var(--ge-fg);
  font-weight: 600;
}
.ge-sr-step.is-current {
  color: var(--ge-fg);
  font-weight: 700;
}
.ge-sr-step.is-disabled {
  cursor: default;
}
.ge-sr-step.is-future.is-disabled {
  color: var(--ge-fg-faint);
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
  background: var(--ge-surface-high);
  color: var(--ge-fg-muted);
}
.ge-sr-step.is-done .ge-sr-num {
  background: var(--ge-done-bg);
  color: var(--ge-done-ink);
}
.ge-sr-step.is-current .ge-sr-num {
  background: var(--ge-primary);
  color: var(--ge-on-primary);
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
