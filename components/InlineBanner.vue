<script setup>
import { computed } from 'vue'

const TONE_META = {
  info: { icon: 'info' },
  success: { icon: 'check_circle' },
  warning: { icon: 'warning' },
  error: { icon: 'error' },
}

const props = defineProps({
  tone: { type: String, default: 'info' }, // 'info' | 'success' | 'warning' | 'error'
  icon: { type: String, default: undefined },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  compact: { type: Boolean, default: false },
  role: { type: String, default: '' },
})

const resolvedIcon = computed(() => {
  if (props.icon !== undefined) return props.icon
  return TONE_META[props.tone]?.icon || 'info'
})

const resolvedRole = computed(() => {
  if (props.role) return props.role
  return props.tone === 'error' ? 'alert' : 'status'
})
</script>

<template>
  <div
    class="ge-banner"
    :class="[`tone-${tone}`, { 'is-compact': compact }]"
    :role="resolvedRole"
  >
    <span v-if="resolvedIcon" class="ms sm ge-banner-ico" aria-hidden="true">{{ resolvedIcon }}</span>
    <div class="ge-banner-body">
      <strong v-if="title" class="ge-banner-title">{{ title }}</strong>
      <p v-if="description" class="ge-banner-desc">{{ description }}</p>
      <div v-if="$slots.default" class="ge-banner-extra">
        <slot />
      </div>
    </div>
    <div v-if="$slots.actions" class="ge-banner-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.ge-banner {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--ss-radius-md, 10px);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
  color: var(--md-sys-color-on-surface);
  font-size: 13px;
  line-height: 1.5;
  min-width: 0;
}

.ge-banner.is-compact {
  align-items: center;
  padding: 9px 12px;
  gap: 10px;
  font-size: 12.5px;
}

.ge-banner.tone-info {
  background: var(--ge-info-surface, var(--md-sys-color-info-soft));
  border-color: color-mix(in srgb, var(--md-sys-color-info, #2563eb) 28%, var(--ss-line));
}
.ge-banner.tone-info .ge-banner-ico {
  color: var(--md-sys-color-info, #2563eb);
}

.ge-banner.tone-success {
  background: var(--md-sys-color-success-soft);
  border-color: color-mix(in srgb, var(--md-sys-color-success) 32%, var(--ss-line));
}
.ge-banner.tone-success .ge-banner-ico {
  color: var(--md-sys-color-success);
}

.ge-banner.tone-warning {
  background: var(--md-sys-color-warning-soft);
  border-color: color-mix(in srgb, var(--md-sys-color-warning) 35%, var(--ss-line));
}
.ge-banner.tone-warning .ge-banner-ico {
  color: var(--md-sys-color-warning);
}

.ge-banner.tone-error {
  background: var(--md-sys-color-error-soft);
  border-color: color-mix(in srgb, var(--md-sys-color-error) 35%, var(--ss-line));
}
.ge-banner.tone-error .ge-banner-ico {
  color: var(--md-sys-color-error);
}

.ge-banner-ico {
  flex: none;
  margin-top: 1px;
}
.ge-banner.is-compact .ge-banner-ico {
  margin-top: 0;
}

.ge-banner-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.ge-banner-title {
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--md-sys-color-on-surface);
}
.ge-banner.is-compact .ge-banner-title {
  font-size: 13px;
}

.ge-banner-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--md-sys-color-on-surface-variant);
}

.ge-banner-extra {
  min-width: 0;
  color: var(--md-sys-color-on-surface);
}

.ge-banner-actions {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

@media (max-width: 640px) {
  .ge-banner {
    flex-wrap: wrap;
  }
  .ge-banner-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
