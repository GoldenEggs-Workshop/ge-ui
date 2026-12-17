<script setup>
import { dismissToast, toasts } from '../utils/toast.js'

const TONE_ICONS = {
  info: { icon: 'info' },
  success: { icon: 'check_circle' },
  warning: { icon: 'warning' },
  error: { icon: 'error' },
}

function resolveIcon(type) {
  return (TONE_ICONS[type] || TONE_ICONS.info).icon
}

function runAction(t) {
  try {
    t.action?.run?.()
  } finally {
    dismissToast(t.id)
  }
}
</script>

<template>
  <TransitionGroup name="ge-toast" tag="div" class="ge-toast-stack" aria-live="polite" role="status">
    <div v-for="t in toasts" :key="t.id" class="ge-toast-item" :class="t.type || 'info'">
      <span class="ms ge-toast-icon" aria-hidden="true">{{ resolveIcon(t.type) }}</span>
      <span class="ge-toast-msg">{{ t.message }}</span>
      <button v-if="t.action" type="button" class="ge-toast-act" @click="runAction(t)">
        {{ t.action.label }}
      </button>
    </div>
  </TransitionGroup>
</template>

<style scoped>
.ge-toast-stack {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  z-index: 1200;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
  max-width: calc(100vw - 24px);
}
.ge-toast-item {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 10px 16px 10px 13px;
  border-radius: var(--ge-radius-pill);
  background: var(--ge-surface-raised);
  color: var(--ge-fg);
  border: 1px solid var(--ge-border-strong);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.35;
  box-shadow: var(--ge-shadow-float);
  max-width: min(460px, calc(100vw - 24px));
}
.ge-toast-icon {
  font-size: 18px;
  flex: none;
  color: var(--ge-info);
  font-variation-settings: 'FILL' 1, 'wght' 500, 'GRAD' 0, 'opsz' 20;
}
.ge-toast-msg {
  min-width: 0;
  overflow-wrap: anywhere;
}
.ge-toast-act {
  border: 0;
  background: transparent;
  color: var(--ge-primary);
  font-size: 13px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: var(--ge-radius-sm);
  cursor: pointer;
  flex: none;
}
.ge-toast-act:hover {
  background: var(--ge-hover);
}
.ge-toast-act:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: 2px;
}
.ge-toast-item.info .ge-toast-icon {
  color: var(--ge-info);
}
.ge-toast-item.success .ge-toast-icon {
  color: var(--ge-success);
}
.ge-toast-item.warning {
  border-color: color-mix(in srgb, var(--ge-warning) 36%, var(--ge-border-strong));
}
.ge-toast-item.warning .ge-toast-icon {
  color: var(--ge-warning);
}
.ge-toast-item.error {
  border-color: color-mix(in srgb, var(--ge-error) 36%, var(--ge-border-strong));
}
.ge-toast-item.error .ge-toast-icon {
  color: var(--ge-error);
}

.ge-toast-enter-active {
  transition: opacity 0.2s var(--ge-ease-out), transform 0.22s var(--ge-ease-out);
}
.ge-toast-leave-active {
  transition: opacity 0.16s var(--ge-ease), transform 0.18s var(--ge-ease);
}
.ge-toast-enter-from {
  opacity: 0;
  transform: translateY(8px) scale(0.96);
}
.ge-toast-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.97);
}
.ge-toast-move {
  transition: transform 0.2s var(--ge-ease-out);
}

@media (max-width: 768px) {
  .ge-toast-stack {
    bottom: calc(80px + env(safe-area-inset-bottom));
  }
}
@media (prefers-reduced-motion: reduce) {
  .ge-toast-enter-active,
  .ge-toast-leave-active,
  .ge-toast-move {
    transition: none;
  }
}
</style>
