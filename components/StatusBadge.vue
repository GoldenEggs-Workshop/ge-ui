<script setup>
defineProps({
  label: { type: String, default: '' },
  tone: { type: String, default: 'neutral' }, // 'neutral' | 'info' | 'success' | 'warning' | 'error' | 'accent'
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
  border-radius: var(--ge-radius-pill);
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  background: var(--ge-surface-high);
  color: var(--ge-fg-muted);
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
  background: var(--ge-success-soft);
  color: var(--ge-success);
}
.ge-badge.tone-warning {
  background: var(--ge-warning-soft);
  color: var(--ge-warning);
}
.ge-badge.tone-error {
  background: var(--ge-error-soft);
  color: var(--ge-error);
}
.ge-badge.tone-info {
  background: var(--ge-info-soft);
  color: var(--ge-info);
}
.ge-badge.tone-accent {
  background: var(--ge-primary);
  color: var(--ge-on-primary);
}
</style>
