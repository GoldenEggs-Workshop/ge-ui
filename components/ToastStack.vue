<script setup>
import { dismissToast, toasts } from '../utils/toast.js'

function runAction(t) {
  try {
    t.action?.run?.()
  } finally {
    dismissToast(t.id)
  }
}
</script>

<template>
  <TransitionGroup name="toast" tag="div" class="toast-stack" aria-live="polite" role="status">
    <div v-for="t in toasts" :key="t.id" class="toast-item" :class="t.type">
      <span class="ms toast-icon" aria-hidden="true">
        {{ t.type === 'error' ? 'error' : t.type === 'success' ? 'check_circle' : 'info' }}
      </span>
      <span class="toast-msg">{{ t.message }}</span>
      <button v-if="t.action" type="button" class="toast-act" @click="runAction(t)">
        {{ t.action.label }}
      </button>
    </div>
  </TransitionGroup>
</template>

<style scoped>
.toast-stack {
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
.toast-item {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 10px 16px 10px 13px;
  border-radius: var(--ss-radius-pill);
  background: var(--ss-raised);
  color: var(--md-sys-color-on-surface);
  border: 1px solid var(--ss-line-strong);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.35;
  box-shadow: var(--ss-shadow-float);
  max-width: min(460px, calc(100vw - 24px));
}
.toast-icon {
  font-size: 18px;
  flex: none;
  color: var(--md-sys-color-on-surface-variant);
  font-variation-settings: 'FILL' 1, 'wght' 500, 'GRAD' 0, 'opsz' 20;
}
.toast-msg {
  min-width: 0;
  overflow-wrap: anywhere;
}
.toast-act {
  border: 0;
  background: transparent;
  color: var(--md-sys-color-primary);
  font-size: 13px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: var(--ss-radius-sm);
  cursor: pointer;
  flex: none;
}
.toast-act:hover {
  background: var(--ss-hover);
}
.toast-item.success .toast-icon {
  color: var(--md-sys-color-success);
}
.toast-item.error {
  border-color: color-mix(in srgb, var(--md-sys-color-error) 36%, var(--ss-line-strong));
}
.toast-item.error .toast-icon {
  color: var(--md-sys-color-error);
}

.toast-enter-active {
  transition: opacity 0.2s var(--ss-ease-out), transform 0.22s var(--ss-ease-out);
}
.toast-leave-active {
  transition: opacity 0.16s var(--ss-ease), transform 0.18s var(--ss-ease);
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(8px) scale(0.96);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.97);
}
.toast-move {
  transition: transform 0.2s var(--ss-ease-out);
}

@media (max-width: 768px) {
  .toast-stack {
    bottom: calc(80px + env(safe-area-inset-bottom));
  }
}
</style>
