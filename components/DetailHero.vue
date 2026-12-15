<script setup>
import { computed } from 'vue'
import StatusBadge from './StatusBadge.vue'

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  icon: { type: String, default: '' },
  kicker: { type: String, default: '' },
  badgeLabel: { type: String, default: '' },
  badgeTone: { type: String, default: 'success' },
  badgeDot: { type: Boolean, default: true },
  steps: { type: Array, default: () => [] },
  currentStep: { type: Number, default: -1 },
  activeStep: { type: Number, default: -1 },
  interactiveSteps: { type: Boolean, default: false },
  progress: { type: Number, default: null },
  ariaLabel: { type: String, default: '详情概览' },
})

const emit = defineEmits(['select-step'])

const normalizedSteps = computed(() =>
  (props.steps || []).map((s, idx) =>
    typeof s === 'string'
      ? { key: `${idx}-${s}`, label: s, title: '' }
      : { key: s.key || `${idx}-${s.label}`, label: s.label || '', title: s.title || '' },
  ),
)

const clampedProgress = computed(() => {
  if (typeof props.progress !== 'number' || Number.isNaN(props.progress)) return null
  return Math.max(0, Math.min(100, props.progress))
})

function onStepClick(idx) {
  if (!props.interactiveSteps) return
  if (props.currentStep < 0 || idx > props.currentStep) return
  emit('select-step', idx)
}
</script>

<template>
  <section class="m3-card ge-dh" :aria-label="ariaLabel">
    <div class="ge-dh-top">
      <div class="ge-dh-title-block">
        <div v-if="icon || kicker || $slots.kicker" class="ge-dh-kicker">
          <span v-if="icon" class="ms sm" aria-hidden="true">{{ icon }}</span>
          <span v-if="kicker">{{ kicker }}</span>
          <slot name="kicker" />
        </div>
        <h1 class="ge-dh-title">{{ title }}</h1>
        <p v-if="subtitle" class="ge-dh-sub">{{ subtitle }}</p>
      </div>

      <div v-if="badgeLabel || $slots.badges || $slots.actions" class="ge-dh-acts">
        <slot name="badges" />
        <StatusBadge v-if="badgeLabel" :tone="badgeTone" :dot="badgeDot">
          {{ badgeLabel }}
        </StatusBadge>
        <slot name="actions" />
      </div>
    </div>

    <slot name="alert" />

    <div v-if="$slots.meta" class="ge-dh-meta">
      <slot name="meta" />
    </div>

    <div v-if="normalizedSteps.length" class="ge-dh-stepper" role="list" aria-label="阶段进度">
      <component
        :is="interactiveSteps ? 'button' : 'div'"
        v-for="(s, idx) in normalizedSteps"
        :key="s.key"
        :type="interactiveSteps ? 'button' : undefined"
        :disabled="interactiveSteps ? (currentStep < 0 || idx > currentStep) : undefined"
        :title="s.title || undefined"
        class="ge-dh-step"
        :class="{
          done: currentStep >= 0 && idx < currentStep,
          current: currentStep >= 0 && idx === currentStep,
          viewing: activeStep >= 0 && idx === activeStep,
          clickable: interactiveSteps && currentStep >= 0 && idx <= currentStep,
        }"
        :role="interactiveSteps ? undefined : 'listitem'"
        @click="onStepClick(idx)"
      >
        <span class="ge-dh-step-dot mono-num">{{ idx + 1 }}</span>
        <span class="ge-dh-step-name">{{ s.label }}</span>
      </component>
    </div>

    <div v-if="clampedProgress !== null" class="ge-dh-bar">
      <span class="ge-dh-bar-fill" :style="{ width: `${clampedProgress}%` }" />
    </div>
  </section>
</template>

<style scoped>
.ge-dh {
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ge-dh-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}
.ge-dh-title-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  flex: 1;
}
.ge-dh-kicker {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-dh-kicker :deep(button),
.ge-dh-kicker :deep(a) {
  border: none;
  background: transparent;
  padding: 0;
  font: inherit;
  color: var(--md-sys-color-on-surface-variant);
  text-decoration: none;
  cursor: pointer;
}
.ge-dh-kicker :deep(button:hover),
.ge-dh-kicker :deep(a:hover) {
  color: var(--md-sys-color-on-surface);
  text-decoration: underline;
}
.ge-dh-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.25;
  color: var(--md-sys-color-on-surface);
}
.ge-dh-sub {
  margin: 0;
  font-size: 13.5px;
  color: var(--md-sys-color-on-surface-variant);
  line-height: 1.55;
}
.ge-dh-acts {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.ge-dh-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.ge-dh-meta :deep(.ge-meta-chip) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 29px;
  padding: 4px 10px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
  font-size: 12.5px;
  line-height: 1.35;
  color: var(--md-sys-color-on-surface);
}
.ge-dh-meta :deep(.ge-meta-chip strong) {
  font-weight: 600;
}
.ge-dh-meta :deep(.ge-meta-chip .mono) {
  font-family: var(--ss-mono);
  font-size: 12px;
}
.ge-dh-meta :deep(.ge-meta-k) {
  color: var(--md-sys-color-on-surface-variant);
}
.ge-dh-meta :deep(.ge-meta-link) {
  color: var(--md-sys-color-on-surface);
  font-weight: 600;
  text-decoration: none;
}
.ge-dh-meta :deep(.ge-meta-link:hover) {
  text-decoration: underline;
}
.ge-dh-stepper {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding-top: 4px;
}
.ge-dh-step {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-faint);
  padding: 2px 4px;
  border: none;
  background: transparent;
  border-radius: var(--ss-radius-sm);
  cursor: default;
}
.ge-dh-step.done {
  color: var(--md-sys-color-on-surface-variant);
}
.ge-dh-step.current {
  color: var(--md-sys-color-on-surface);
  font-weight: 650;
}
.ge-dh-step.clickable {
  cursor: pointer;
}
.ge-dh-step.clickable:hover .ge-dh-step-name {
  text-decoration: underline;
}
.ge-dh-step.viewing {
  color: var(--md-sys-color-on-surface);
  background: var(--md-sys-color-surface-container);
}
.ge-dh-step-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1px solid var(--ss-line);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  flex: none;
}
.ge-dh-step.done .ge-dh-step-dot {
  background: var(--md-sys-color-surface-container-high);
  border-color: transparent;
}
.ge-dh-step.current .ge-dh-step-dot {
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  border-color: transparent;
}
.ge-dh-bar {
  height: 3px;
  border-radius: 2px;
  background: var(--md-sys-color-surface-container-high);
  overflow: hidden;
}
.ge-dh-bar-fill {
  display: block;
  height: 100%;
  background: var(--md-sys-color-primary);
  transition: width 0.25s var(--ss-ease-out);
}
</style>
