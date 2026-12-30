<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { backdropClose } from '../utils/backdropClose.js'
import { confirmState, settleConfirm } from '../utils/confirm.js'
import { closeActivePopover, hasActivePopover } from '../utils/floatingPopover.js'
import { useLocale } from '../utils/locale.js'

const locale = useLocale()
const vBackdropClose = backdropClose
const dialog = ref(null)
const cancelBtn = ref(null)
const inputEl = ref(null)
let previousFocus = null

const confirmDisabled = computed(
  () => confirmState.mode === 'prompt' && confirmState.required && !String(confirmState.inputValue || '').trim(),
)

const resolvedCancelText = computed(() => confirmState.cancelText || locale.value.common.cancel)
const resolvedConfirmText = computed(() => confirmState.confirmText || locale.value.common.confirm)

function onCancel() {
  if (hasActivePopover()) return
  settleConfirm(false)
}

watch(
  () => confirmState.open,
  async (open) => {
    if (open) {
      closeActivePopover()
      previousFocus = typeof document !== 'undefined' ? document.activeElement : null
      await nextTick()
      if (dialog.value && !dialog.value.open) dialog.value.showModal()
      if (confirmState.mode === 'prompt' && inputEl.value) {
        inputEl.value.focus()
        if (typeof inputEl.value.select === 'function') inputEl.value.select()
      } else {
        cancelBtn.value?.focus()
      }
    } else {
      if (dialog.value?.open) dialog.value.close()
      const target = previousFocus
      previousFocus = null
      if (target && target.isConnected !== false && typeof target.focus === 'function') {
        await nextTick()
        if (target.isConnected !== false) target.focus({ preventScroll: true })
      }
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (confirmState.open) settleConfirm(false)
})

function onInputKeydown(e) {
  if (e.key === 'Enter' && !confirmState.multiline && !e.isComposing) {
    e.preventDefault()
    if (!confirmDisabled.value) settleConfirm(true)
  }
}
</script>

<template>
  <dialog
    ref="dialog"
    class="ge-confirm-dialog"
    role="alertdialog"
    aria-labelledby="ge-confirm-title"
    :aria-describedby="confirmState.message ? 'ge-confirm-desc' : undefined"
    v-backdrop-close="() => settleConfirm(false)"
    @cancel.prevent="onCancel"
  >
    <div class="ge-confirm-inner">
      <div class="ge-confirm-head">
        <h2 id="ge-confirm-title">{{ confirmState.title }}</h2>
        <button
          type="button"
          class="ge-icon-btn"
          :aria-label="locale.common.close"
          @click="settleConfirm(false)"
        >
          <span class="ms" aria-hidden="true">close</span>
        </button>
      </div>
      <p v-if="confirmState.message" id="ge-confirm-desc" class="ge-confirm-body">{{ confirmState.message }}</p>
      <div v-if="confirmState.mode === 'prompt'" class="ge-confirm-field">
        <textarea
          v-if="confirmState.multiline"
          ref="inputEl"
          v-model="confirmState.inputValue"
          class="ge-textarea ge-confirm-input"
          rows="3"
          :maxlength="confirmState.maxLength"
          :placeholder="confirmState.placeholder"
        />
        <input
          v-else
          ref="inputEl"
          v-model="confirmState.inputValue"
          type="text"
          class="ge-input ge-confirm-input"
          :maxlength="confirmState.maxLength"
          :placeholder="confirmState.placeholder"
          @keydown="onInputKeydown"
        />
      </div>
      <div class="ge-confirm-foot">
        <button ref="cancelBtn" type="button" class="ge-btn outlined" @click="settleConfirm(false)">
          {{ resolvedCancelText }}
        </button>
        <button
          type="button"
          class="ge-btn"
          :class="confirmState.danger ? 'danger' : 'filled'"
          :disabled="confirmDisabled"
          @click="settleConfirm(true)"
        >
          {{ resolvedConfirmText }}
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.ge-confirm-dialog {
  margin: auto;
  width: min(440px, 92vw);
  border: 1px solid var(--ge-border-strong);
  border-radius: var(--ge-radius-xl);
  background: var(--ge-surface-raised);
  color: var(--ge-fg);
  padding: 0;
  box-shadow: var(--ge-shadow-float);
}
.ge-confirm-inner {
  padding: 20px 22px;
}
.ge-confirm-dialog::backdrop {
  background: var(--ge-scrim);
  backdrop-filter: blur(4px);
}
.ge-confirm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.ge-confirm-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.ge-confirm-body {
  margin: 12px 0 18px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--ge-fg-muted);
  overflow-wrap: anywhere;
  white-space: pre-line;
}
.ge-confirm-field {
  margin: 0 0 18px;
}
.ge-confirm-input {
  width: 100%;
  box-sizing: border-box;
}
.ge-confirm-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}
</style>
