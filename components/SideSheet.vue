<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { backdropClose } from '../utils/backdropClose.js'
import { closeActivePopover } from '../utils/floatingPopover.js'
import { useLocale } from '../utils/locale.js'
import { focusFirstInContainer, pushModal } from '../utils/modalStack.js'

const props = defineProps({
  open: { type: Boolean, default: true },
  title: { type: String, default: '' },
  width: { type: String, default: '440px' },
  closable: { type: Boolean, default: true },
})

const emit = defineEmits(['update:open', 'close'])
const locale = useLocale()
const vBackdropClose = backdropClose
const panelEl = ref(null)

let popModal = null

function requestClose() {
  if (!props.closable) return
  emit('update:open', false)
  emit('close')
}

function enterModal() {
  if (popModal) return
  closeActivePopover()
  popModal = pushModal({
    onEscape: requestClose,
    lockScroll: true,
    container: () => panelEl.value,
    restoreFocus: true,
  })
  nextTick(() => {
    if (props.open && panelEl.value) {
      focusFirstInContainer(panelEl.value)
    }
  })
}

function leaveModal() {
  popModal?.()
  popModal = null
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) enterModal()
    else leaveModal()
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  leaveModal()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="ge-sheet" appear>
      <div
        v-if="open"
        class="ge-sheet-scrim"
        v-backdrop-close="requestClose"
      >
        <aside
          ref="panelEl"
          tabindex="-1"
          class="ge-sheet-panel"
          data-ge-modal
          :style="{ '--ge-sheet-w': width }"
          role="dialog"
          aria-modal="true"
          :aria-label="title || undefined"
        >
          <header v-if="title || $slots.title || closable" class="ge-sheet-head">
            <h2><slot name="title">{{ title }}</slot></h2>
            <button
              v-if="closable"
              type="button"
              class="ge-icon-btn ge-sheet-close"
              :aria-label="locale.common.close"
              @click="requestClose"
            >
              <span class="ms" aria-hidden="true">close</span>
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
  background: var(--ge-scrim);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: flex-end;
}
.ge-sheet-panel {
  width: min(var(--ge-sheet-w, 440px), 100%);
  height: 100%;
  background: var(--ge-surface-raised);
  color: var(--ge-fg);
  border-left: 1px solid var(--ge-border);
  box-shadow: var(--ge-shadow-float);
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
  border-bottom: 1px solid var(--ge-border);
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
}
.ge-sheet-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px 22px;
}
.ge-sheet-foot {
  border-top: 1px solid var(--ge-border);
}

.ge-sheet-enter-active,
.ge-sheet-leave-active {
  transition: opacity 0.2s ease;
}
.ge-sheet-enter-active .ge-sheet-panel,
.ge-sheet-leave-active .ge-sheet-panel {
  transition: transform 0.26s var(--ge-ease-out);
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
