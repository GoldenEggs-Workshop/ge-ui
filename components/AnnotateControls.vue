<script setup>
import { onBeforeUnmount, onMounted } from 'vue'

const props = defineProps({
  editing: { type: Boolean, default: false },
  hideLayers: { type: Boolean, default: false },
  persistentCount: { type: Number, default: 0 },
  peerCount: { type: Number, default: 0 },
  myCount: { type: Number, default: 0 },
  showClear: { type: Boolean, default: false },
  editTitle: { type: String, default: '开启全页标注（快捷键 D）' },
  doneTitle: { type: String, default: '完成标注（Esc / D）' },
  shortcut: { type: Boolean, default: false },
  suppressed: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle-edit', 'toggle-layers', 'clear'])

function hasOpenModal() {
  return Boolean(
    document.querySelector('[role="dialog"], .ge-cmd-backdrop, .mv-root, .lb, .overlay, .m3-scrim, dialog[open]'),
  )
}

function onKeydown(e) {
  if (!props.shortcut || props.suppressed) return
  const el = document.activeElement
  const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)
  if (typing) return

  if (!e.metaKey && !e.ctrlKey && !e.altKey && String(e.key || '').toLowerCase() === 'd') {
    if (hasOpenModal()) return
    e.preventDefault()
    emit('toggle-edit')
    return
  }

  if (e.key === 'Escape' && props.editing && !hasOpenModal()) {
    e.preventDefault()
    emit('toggle-edit')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="ge-annot-group">
    <button
      type="button"
      class="m3-btn sm ge-annot-btn"
      :class="editing ? 'filled' : 'outlined'"
      :aria-pressed="editing"
      :title="editing ? doneTitle : editTitle"
      @click="emit('toggle-edit')"
    >
      <span class="ms ge-annot-ico" aria-hidden="true">{{ editing ? 'done' : 'draw' }}</span>
      <span class="ge-annot-lbl">{{ editing ? '完成标注' : '标注' }}</span>
      <span
        v-if="peerCount > 0"
        class="ge-annot-live"
        :title="`${peerCount} 位协作者正在标注`"
      />
      <span v-else-if="!editing && persistentCount > 0" class="ge-annot-cnt mono-num">
        {{ persistentCount > 99 ? '99+' : persistentCount }}
      </span>
    </button>

    <button
      v-if="editing || persistentCount > 0"
      type="button"
      class="m3-icon-btn sm"
      :aria-pressed="!hideLayers"
      :title="hideLayers ? '显示批注图层' : '隐藏批注图层'"
      @click="emit('toggle-layers')"
    >
      <span class="ms ge-annot-ico" aria-hidden="true">{{ hideLayers ? 'visibility_off' : 'visibility' }}</span>
    </button>

    <button
      v-if="showClear && editing && myCount > 0"
      type="button"
      class="m3-icon-btn sm"
      title="清空我在本页的持久标注"
      @click="emit('clear')"
    >
      <span class="ms ge-annot-ico" aria-hidden="true">delete_sweep</span>
    </button>
  </div>
</template>

<style scoped>
.ge-annot-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
}
.ge-annot-btn {
  height: 32px;
  padding: 0 11px;
  gap: 5px;
}
.ge-annot-ico {
  font-size: 16px;
  width: 16px;
  height: 16px;
}
.ge-annot-live {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--md-sys-color-accent, #10b981);
  flex: none;
}
.ge-annot-cnt {
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface);
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
@media (max-width: 720px) {
  .ge-annot-lbl {
    display: none;
  }
  .ge-annot-btn {
    padding: 0 9px;
  }
}
</style>
