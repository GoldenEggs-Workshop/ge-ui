<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { backdropClose } from '../utils/backdropClose.js'
import { closeActivePopover } from '../utils/floatingPopover.js'
import { useLocale } from '../utils/locale.js'
import { focusFirstInContainer, pushModal } from '../utils/modalStack.js'

const props = defineProps({
  open: { type: Boolean, default: true },
  title: { type: String, default: '' },
  width: { type: String, default: '520px' },
  closable: { type: Boolean, default: true },
  mobileSheet: { type: Boolean, default: true },
})

const emit = defineEmits(['update:open', 'close'])
const locale = useLocale()
const vBackdropClose = backdropClose
const dialogEl = ref(null)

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
    container: () => dialogEl.value,
    restoreFocus: true,
  })
  nextTick(() => {
    if (props.open && dialogEl.value) {
      focusFirstInContainer(dialogEl.value)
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
  <Teleport v-if="open" to="body">
    <div
      class="ge-scrim"
      :class="{ 'sheet-mobile': mobileSheet }"
      v-backdrop-close="requestClose"
    >
      <div
        ref="dialogEl"
        tabindex="-1"
        class="ge-dialog ge-dlg"
        data-ge-modal
        role="dialog"
        aria-modal="true"
        :aria-label="title || undefined"
        :style="{ maxWidth: width }"
      >
        <header v-if="title || $slots.title || closable" class="ge-dlg-head">
          <h2 class="ge-dlg-title"><slot name="title">{{ title }}</slot></h2>
          <button
            v-if="closable"
            type="button"
            class="ge-icon-btn ge-dlg-close"
            :aria-label="locale.common.close"
            @click="requestClose"
          >
            <span class="ms" aria-hidden="true">close</span>
          </button>
        </header>
        <div class="ge-dlg-body">
          <slot />
        </div>
        <footer v-if="$slots.foot" class="ge-dlg-foot">
          <slot name="foot" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ge-scrim .ge-dialog.ge-dlg {
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
}
.ge-scrim .ge-dialog.ge-dlg:focus {
  outline: none;
}
.ge-dlg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--ge-border);
}
.ge-dlg-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.015em;
}
.ge-dlg-close {
  width: 32px;
  height: 32px;
  margin: -4px -6px -4px 0;
}
.ge-dlg-body {
  padding: 18px 20px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
}
.ge-dlg-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 20px;
  border-top: 1px solid var(--ge-border);
}
@media (max-width: 640px) {
  .ge-scrim.sheet-mobile .ge-dialog.ge-dlg {
    padding: 0;
  }
  .ge-scrim.sheet-mobile .ge-dlg-foot {
    padding-bottom: calc(14px + env(safe-area-inset-bottom));
  }
  .ge-scrim.sheet-mobile .ge-dlg-body:last-child {
    padding-bottom: calc(18px + env(safe-area-inset-bottom));
  }
}
</style>
