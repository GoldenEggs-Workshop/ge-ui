<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import StatusBadge from './StatusBadge.vue'
import StageRail from './StageRail.vue'

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  icon: { type: String, default: '' },
  kicker: { type: String, default: '' },
  variant: { type: String, default: 'card' }, // 'flat' | 'card'
  badgeLabel: { type: String, default: '' },
  badgeTone: { type: String, default: 'success' },
  badgeDot: { type: Boolean, default: true },
  statusLabel: { type: String, default: '' },
  statusTone: { type: String, default: 'neutral' },
  statusDot: { type: Boolean, default: true },
  steps: { type: Array, default: () => [] },
  currentStep: { type: Number, default: -1 },
  activeStep: { type: Number, default: -1 },
  interactiveSteps: { type: Boolean, default: false },
  progress: { type: Number, default: null },
  ariaLabel: { type: String, default: '详情概览' },
})

const emit = defineEmits(['select-step'])
const stepperEl = ref(null)

const isFlat = computed(() => props.variant === 'flat')

const normalizedSteps = computed(() =>
  (props.steps || []).map((s, idx) => {
    const obj =
      typeof s === 'string'
        ? { key: `${idx}-${s}`, label: s, title: '' }
        : {
            key: s.key || `${idx}-${s.label}`,
            step: s.step,
            label: s.label || '',
            title: s.title || '',
            state: s.state,
            selectable: s.selectable,
          }
    const defaultSelectable = props.currentStep >= 0 && idx <= props.currentStep
    return {
      key: obj.key,
      step: obj.step || idx + 1,
      label: obj.label,
      title: obj.title,
      state: obj.state,
      selectable: typeof obj.selectable === 'boolean' ? obj.selectable : defaultSelectable,
    }
  }),
)

const clampedProgress = computed(() => {
  if (typeof props.progress !== 'number' || Number.isNaN(props.progress)) return null
  return Math.max(0, Math.min(100, props.progress))
})

function isStepClickable(step, idx) {
  return Boolean(props.interactiveSteps && step.selectable && idx >= 0)
}

function onStepClick(step, idx) {
  if (!isStepClickable(step, idx)) return
  emit('select-step', idx)
}

async function scrollStepIntoView() {
  await nextTick()
  const targetIdx = props.activeStep >= 0 ? props.activeStep : props.currentStep
  if (targetIdx < 0 || !stepperEl.value) return
  const el = stepperEl.value.children?.[targetIdx]
  el?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' })
}

onMounted(scrollStepIntoView)
watch(() => [props.activeStep, props.currentStep], scrollStepIntoView)
</script>

<template>
  <header v-if="isFlat" class="ge-dh-flat" :aria-label="ariaLabel">
    <div class="ge-dh-flat-row">
      <h1 class="ge-dh-flat-title">{{ title }}</h1>
      <span v-if="icon || kicker || $slots.kicker" class="ge-dh-flat-kicker">
        <span v-if="icon" class="ms sm" aria-hidden="true">{{ icon }}</span>
        <span v-if="kicker">{{ kicker }}</span>
        <slot name="kicker" />
      </span>
      <span v-if="subtitle" class="ge-dh-flat-sep" aria-hidden="true" />
      <p v-if="subtitle" class="ge-dh-flat-sub" :title="subtitle">{{ subtitle }}</p>
      <slot name="badges" />
      <StatusBadge v-if="badgeLabel" :tone="badgeTone" :dot="badgeDot" size="sm">
        {{ badgeLabel }}
      </StatusBadge>
      <StatusBadge v-if="statusLabel" :tone="statusTone" :dot="statusDot" size="sm">
        {{ statusLabel }}
      </StatusBadge>
      <slot name="actions" />
    </div>

    <slot name="alert" />

    <slot name="rail">
      <StageRail
        v-if="normalizedSteps.length"
        :items="normalizedSteps"
        :current-step="currentStep >= 0 ? currentStep + 1 : 0"
        :active-step="activeStep >= 0 ? activeStep + 1 : 0"
        @select="(_item, idx) => emit('select-step', idx)"
      />
    </slot>
  </header>

  <section v-else class="m3-card ge-dh" :aria-label="ariaLabel">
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

      <div v-if="badgeLabel || statusLabel || $slots.badges || $slots.actions" class="ge-dh-acts">
        <slot name="badges" />
        <StatusBadge v-if="badgeLabel" :tone="badgeTone" :dot="badgeDot">
          {{ badgeLabel }}
        </StatusBadge>
        <StatusBadge v-if="statusLabel" :tone="statusTone" :dot="statusDot">
          {{ statusLabel }}
        </StatusBadge>
        <slot name="actions" />
      </div>
    </div>

    <slot name="alert" />

    <div v-if="$slots.meta" class="ge-dh-meta">
      <slot name="meta" />
    </div>

    <div v-if="normalizedSteps.length" ref="stepperEl" class="ge-dh-stepper" role="list" aria-label="阶段进度">
      <component
        :is="interactiveSteps ? 'button' : 'div'"
        v-for="(s, idx) in normalizedSteps"
        :key="s.key"
        :type="interactiveSteps ? 'button' : undefined"
        :disabled="interactiveSteps ? !isStepClickable(s, idx) : undefined"
        :title="s.title || undefined"
        :aria-current="currentStep >= 0 && idx === currentStep ? 'step' : undefined"
        :aria-pressed="interactiveSteps ? (activeStep >= 0 ? idx === activeStep : idx === currentStep) : undefined"
        class="ge-dh-step"
        :class="{
          done: currentStep >= 0 && idx < currentStep,
          current: currentStep >= 0 && idx === currentStep,
          future: currentStep >= 0 && idx > currentStep,
          viewing: activeStep >= 0 && idx === activeStep,
          clickable: isStepClickable(s, idx),
        }"
        :role="interactiveSteps ? undefined : 'listitem'"
        @click="onStepClick(s, idx)"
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
.ge-dh-flat {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  max-width: 100%;
}
.ge-dh-flat-row {
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
  min-width: 0;
}
.ge-dh-flat-title {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.24;
  color: var(--md-sys-color-on-surface);
  overflow-wrap: anywhere;
  word-break: break-word;
}
.ge-dh-flat-kicker {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13.5px;
  color: var(--md-sys-color-on-surface-variant);
  white-space: nowrap;
}
.ge-dh-flat-sep {
  width: 1px;
  height: 13px;
  background: var(--ss-line-strong);
  align-self: center;
  flex: none;
}
.ge-dh-flat-sub {
  margin: 0;
  font-size: 13.5px;
  color: var(--md-sys-color-on-surface-variant);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media (max-width: 640px) {
  .ge-dh-flat-title {
    font-size: 22px;
  }
  .ge-dh-flat-sep {
    display: none;
  }
  .ge-dh-flat-sub {
    flex-basis: 100%;
    white-space: normal;
  }
}

.ge-dh {
  padding: 20px 22px;
  min-width: 0;
  max-width: 100%;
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
.ge-dh-kicker :deep(button:focus-visible),
.ge-dh-kicker :deep(a:focus-visible) {
  outline: 2px solid var(--md-sys-color-primary);
  outline-offset: 2px;
  border-radius: 4px;
}
.ge-dh-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.25;
  color: var(--md-sys-color-on-surface);
  overflow-wrap: anywhere;
  word-break: break-word;
}
.ge-dh-sub {
  margin: 0;
  font-size: 13.5px;
  color: var(--md-sys-color-on-surface-variant);
  line-height: 1.55;
  overflow-wrap: anywhere;
  word-break: break-word;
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
  max-width: 100%;
  overflow-wrap: anywhere;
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
.ge-dh-meta :deep(.ge-meta-toggle) {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 29px;
  padding: 4px 10px;
  border-radius: var(--ss-radius-md);
  border: 1px dashed var(--ss-line-strong);
  background: transparent;
  font-size: 12px;
  line-height: 1.35;
  color: var(--md-sys-color-on-surface-variant);
  cursor: pointer;
}
.ge-dh-meta :deep(.ge-meta-toggle:hover) {
  background: var(--md-sys-color-surface-container-low);
  color: var(--md-sys-color-on-surface);
}
.ge-dh-meta :deep(.ge-meta-toggle:focus-visible) {
  outline: 2px solid var(--md-sys-color-primary);
  outline-offset: 2px;
}
.ge-dh-stepper {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
  max-width: 100%;
  padding-top: 4px;
}
@media (max-width: 720px) {
  .ge-dh {
    padding: 16px;
  }
  .ge-dh-title {
    font-size: 19px;
  }
  .ge-dh-stepper {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
  }
  .ge-dh-stepper::-webkit-scrollbar {
    display: none;
  }
}
.ge-dh-step {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-faint);
  padding: 3px 7px;
  border: 1px solid transparent;
  background: transparent;
  border-radius: var(--ss-radius-sm);
  cursor: default;
  flex: none;
  white-space: nowrap;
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
.ge-dh-step.future.clickable {
  color: var(--md-sys-color-on-surface-variant);
}
.ge-dh-step.clickable:hover .ge-dh-step-name {
  text-decoration: underline;
}
.ge-dh-step.clickable:focus-visible {
  outline: 2px solid var(--md-sys-color-primary);
  outline-offset: 1px;
}
.ge-dh-step.viewing {
  color: var(--md-sys-color-on-surface);
  background: var(--md-sys-color-surface-container);
  border-color: var(--ss-line-strong);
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
