<script setup>
defineProps({
  label: { type: String, default: '' },
  tone: { type: String, default: 'neutral' }, // 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'accent'
  dot: { type: Boolean, default: false },
  size: { type: String, default: 'md' }, // 'sm' | 'md'
})
</script>

<template>
  <span class="ge-badge" :class="[`tone-${tone}`, `size-${size}`]">
    <span v-if="dot" class="ge-badge-dot" aria-hidden="true" />
    <slot>{{ label }}</slot>
  </span>
</template>

<style scoped>
.ge-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 8px;
  border-radius: var(--ss-radius-pill);
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface-variant);
}
.ge-badge.size-sm {
  height: 19px;
  padding: 0 7px;
  font-size: 11px;
}
.ge-badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}
.ge-badge.tone-success {
  background: var(--md-sys-color-success-soft);
  color: var(--md-sys-color-success);
}
.ge-badge.tone-warning {
  background: var(--md-sys-color-warning-soft);
  color: var(--md-sys-color-warning);
}
.ge-badge.tone-error {
  background: var(--md-sys-color-error-soft);
  color: var(--md-sys-color-error);
}
.ge-badge.tone-accent {
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
}
.ge-badge.tone-info {
  background: color-mix(in srgb, #6366f1 14%, transparent);
  color: #4f46e5;
}
:global([data-theme='dark']) .ge-badge.tone-info {
  color: #a5b4fc;
}
</style>
