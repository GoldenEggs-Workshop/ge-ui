<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { backdropClose } from '../utils/backdropClose.js'
import { confirmState, settleConfirm } from '../utils/confirm.js'

const vBackdropClose = backdropClose
const dialog = ref(null)
const cancelBtn = ref(null)
const inputEl = ref(null)
let previousFocus = null

const confirmDisabled = computed(
  () => confirmState.mode === 'prompt' && confirmState.required && !String(confirmState.inputValue || '').trim(),
)

watch(
  () => confirmState.open,
  async (open) => {
    if (open) {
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
)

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
    aria-describedby="ge-confirm-desc"
    v-backdrop-close="() => settleConfirm(false)"
    @cancel.prevent="settleConfirm(false)"
  >
    <div class="ge-confirm-inner">
      <div class="dlg-head">
        <h2 id="ge-confirm-title">{{ confirmState.title }}</h2>
        <button type="button" class="m3-icon-btn" aria-label="关闭" @click="settleConfirm(false)">
          <span class="ms">close</span>
        </button>
      </div>
      <p v-if="confirmState.message" id="ge-confirm-desc" class="dlg-body">{{ confirmState.message }}</p>
      <div v-if="confirmState.mode === 'prompt'" class="dlg-field">
        <textarea
          v-if="confirmState.multiline"
          ref="inputEl"
          v-model="confirmState.inputValue"
          class="m3-textarea dlg-input"
          rows="3"
          :maxlength="confirmState.maxLength"
          :placeholder="confirmState.placeholder"
        />
        <input
          v-else
          ref="inputEl"
          v-model="confirmState.inputValue"
          type="text"
          class="m3-input dlg-input"
          :maxlength="confirmState.maxLength"
          :placeholder="confirmState.placeholder"
          @keydown="onInputKeydown"
        />
      </div>
      <div class="dlg-foot">
        <button ref="cancelBtn" type="button" class="m3-btn outlined" @click="settleConfirm(false)">
          {{ confirmState.cancelText }}
        </button>
        <button
          type="button"
          class="m3-btn"
          :class="confirmState.danger ? 'danger' : 'filled'"
          :disabled="confirmDisabled"
          @click="settleConfirm(true)"
        >
          {{ confirmState.confirmText }}
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.ge-confirm-dialog {
  margin: auto;
  width: min(440px, 92vw);
  border: 1px solid var(--ss-line);
  border-radius: 20px;
  background: var(--ss-raised);
  color: var(--md-sys-color-on-surface);
  padding: 0;
  box-shadow: var(--ss-shadow-float);
}
.ge-confirm-inner {
  padding: 20px 22px;
}
.ge-confirm-dialog::backdrop {
  background: var(--ss-scrim, rgb(0 0 0 / 45%));
}
.dlg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.dlg-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.dlg-body {
  margin: 12px 0 18px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--md-sys-color-on-surface-variant);
  overflow-wrap: anywhere;
  white-space: pre-line;
}
.dlg-field {
  margin: 0 0 18px;
}
.dlg-input {
  width: 100%;
  box-sizing: border-box;
}
.dlg-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}
</style>
