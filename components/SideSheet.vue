<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { backdropClose } from '../utils/backdropClose.js'
import { pushModal } from '../utils/modalStack.js'

defineProps({
  title: { type: String, default: '' },
  width: { type: String, default: '440px' },
})

const emit = defineEmits(['close'])
const vBackdropClose = backdropClose
const panelEl = ref(null)

let popModal = null
let previousFocus = null

onMounted(() => {
  previousFocus = typeof document !== 'undefined' ? document.activeElement : null
  popModal = pushModal({
    onEscape: () => emit('close'),
    lockScroll: true,
    container: () => panelEl.value,
    restoreFocus: false,
  })
  nextTick(() => {
    const panel = panelEl.value
    if (panel && !panel.contains(document.activeElement)) {
      panel.focus?.({ preventScroll: true })
    }
  })
})

onBeforeUnmount(() => {
  popModal?.()
  popModal = null
  const target = previousFocus
  previousFocus = null
  if (target && target.isConnected !== false && typeof target.focus === 'function') {
    target.focus({ preventScroll: true })
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="ge-sheet" appear>
      <div
        class="ge-sheet-scrim"
        v-backdrop-close="() => emit('close')"
      >
        <aside
          ref="panelEl"
          tabindex="-1"
          class="ge-sheet-panel"
          :style="{ '--sheet-w': width }"
          role="dialog"
          aria-modal="true"
          :aria-label="title || undefined"
        >
          <header class="ge-sheet-head">
            <h2><slot name="title">{{ title }}</slot></h2>
            <button type="button" class="ge-sheet-close" aria-label="关闭" @click="emit('close')">
              <span class="ms">close</span>
            </button>
          </header>
          <div class="ge-sheet-body">
            <slot />
          </div>
          <footer v-if="$slots.foot" class="ge-sheet-foot">
            <slot name="foot" />
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ge-sheet-scrim {
  position: fixed;
  inset: 0;
  z-index: 900;
  background: var(--ss-scrim, rgba(12, 12, 14, 0.36));
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: flex-end;
}
.ge-sheet-panel {
  width: min(var(--sheet-w, 440px), 100%);
  height: 100%;
  background: var(--ss-raised, var(--md-sys-color-surface, #ffffff));
  color: var(--md-sys-color-on-surface, #18181b);
  border-left: 1px solid var(--ss-line, rgba(0, 0, 0, 0.08));
  box-shadow: var(--ss-shadow-float);
  display: flex;
  flex-direction: column;
}
.ge-sheet-panel:focus {
  outline: none;
}
.ge-sheet-head,
.ge-sheet-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 22px;
}
.ge-sheet-head {
  justify-content: space-between;
  border-bottom: 1px solid var(--ss-line, rgba(0, 0, 0, 0.08));
}
.ge-sheet-head h2 {
  margin: 0;
  font-size: 16.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.ge-sheet-close {
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--md-sys-color-on-surface-variant, #6b6b70);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.ge-sheet-close:hover {
  background: var(--ss-hover, rgba(0, 0, 0, 0.04));
  color: var(--md-sys-color-on-surface, #18181b);
}
.ge-sheet-close:focus-visible {
  outline: 2px solid var(--md-sys-color-primary);
  outline-offset: 2px;
}
.ge-sheet-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px 22px;
}
.ge-sheet-foot {
  border-top: 1px solid var(--ss-line, rgba(0, 0, 0, 0.08));
}

.ge-sheet-enter-active,
.ge-sheet-leave-active {
  transition: opacity 0.2s ease;
}
.ge-sheet-enter-active .ge-sheet-panel,
.ge-sheet-leave-active .ge-sheet-panel {
  transition: transform 0.26s var(--ss-ease-out, cubic-bezier(0.25, 0.8, 0.25, 1));
}
.ge-sheet-enter-from,
.ge-sheet-leave-to {
  opacity: 0;
}
.ge-sheet-enter-from .ge-sheet-panel,
.ge-sheet-leave-to .ge-sheet-panel {
  transform: translateX(100%);
}

@media (prefers-reduced-motion: reduce) {
  .ge-sheet-enter-active,
  .ge-sheet-leave-active,
  .ge-sheet-enter-active .ge-sheet-panel,
  .ge-sheet-leave-active .ge-sheet-panel {
    transition: none;
  }
}
</style>
