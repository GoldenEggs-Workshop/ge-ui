<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { backdropClose } from '../utils/backdropClose.js'

const props = defineProps({
  title: { type: String, default: '' },
  width: { type: String, default: '520px' },
  closable: { type: Boolean, default: true },
  mobileSheet: { type: Boolean, default: true },
})

const emit = defineEmits(['close'])
const vBackdropClose = backdropClose

let prevOverflow = ''

function requestClose() {
  if (props.closable) emit('close')
}

function onKey(e) {
  if (e.key === 'Escape') requestClose()
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  prevOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = prevOverflow
})
</script>

<template>
  <div
    class="m3-scrim"
    :class="{ 'sheet-mobile': mobileSheet }"
    role="dialog"
    aria-modal="true"
    :aria-label="title || undefined"
    v-backdrop-close="requestClose"
  >
    <div class="m3-dialog ge-dlg" :style="{ maxWidth: width }">
      <header v-if="title || $slots.title || closable" class="ge-dlg-head">
        <h2 class="ge-dlg-title"><slot name="title">{{ title }}</slot></h2>
        <button
          v-if="closable"
          type="button"
          class="m3-icon-btn ge-dlg-close"
          aria-label="关闭"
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
</template>

<style scoped>
.ge-dlg {
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
}
.ge-dlg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--ss-line);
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
  border-top: 1px solid var(--ss-line);
}
</style>
