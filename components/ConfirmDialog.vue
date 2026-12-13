<script setup>
import { nextTick, ref, watch } from 'vue'
import { backdropClose } from '../utils/backdropClose.js'
import { confirmState, settleConfirm } from '../utils/confirm.js'

const vBackdropClose = backdropClose
const dialog = ref(null)
const cancelBtn = ref(null)

watch(
  () => confirmState.open,
  async (open) => {
    if (open) {
      await nextTick()
      if (dialog.value && !dialog.value.open) dialog.value.showModal()
      cancelBtn.value?.focus()
    } else if (dialog.value?.open) {
      dialog.value.close()
    }
  },
)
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
    <div class="dlg-head">
      <h2 id="ge-confirm-title">{{ confirmState.title }}</h2>
      <button type="button" class="m3-icon-btn" aria-label="关闭" @click="settleConfirm(false)">
        <span class="ms">close</span>
      </button>
    </div>
    <p id="ge-confirm-desc" class="dlg-body">{{ confirmState.message }}</p>
    <div class="dlg-foot">
      <button ref="cancelBtn" type="button" class="m3-btn outlined" @click="settleConfirm(false)">
        {{ confirmState.cancelText }}
      </button>
      <button
        type="button"
        class="m3-btn"
        :class="confirmState.danger ? 'danger' : 'filled'"
        @click="settleConfirm(true)"
      >
        {{ confirmState.confirmText }}
      </button>
    </div>
  </dialog>
</template>

<style scoped>
.ge-confirm-dialog {
  width: min(440px, 92vw);
  border: 1px solid var(--ss-line);
  border-radius: 20px;
  background: var(--ss-raised);
  color: var(--md-sys-color-on-surface);
  padding: 20px 22px;
  box-shadow: var(--ss-shadow-float);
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
  margin: 12px 0 20px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--md-sys-color-on-surface-variant);
  overflow-wrap: anywhere;
}
.dlg-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}
</style>
