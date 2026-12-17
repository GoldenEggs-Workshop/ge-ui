<script setup>
defineProps({
  title: { type: String, default: '以下字段在编辑期间收到了远端更新，请选择后再保存' },
  items: { type: Array, required: true },
  serverLabel: { type: String, default: '服务端最新值' },
  draftLabel: { type: String, default: '你的草稿' },
  acceptServerText: { type: String, default: '采用新值' },
  keepDraftText: { type: String, default: '保留我的修改' },
  mono: { type: Boolean, default: false },
})

const emit = defineEmits(['resolve'])
</script>

<template>
  <div v-if="items && items.length" class="ge-conflict" role="status">
    <div class="ge-conflict-head">
      <span class="ms sm" aria-hidden="true">warning</span>
      <strong>{{ title }}</strong>
    </div>
    <div v-for="item in items" :key="item.key" class="ge-conflict-row">
      <div v-if="item.label" class="ge-conflict-field">{{ item.label }}</div>
      <div class="ge-conflict-cols">
        <div class="ge-conflict-val">
          <span class="ge-conflict-k">{{ serverLabel }}</span>
          <span class="ge-conflict-v" :class="{ mono: mono || item.mono }">{{ item.serverValue }}</span>
        </div>
        <div class="ge-conflict-val">
          <span class="ge-conflict-k">{{ draftLabel }}</span>
          <span class="ge-conflict-v" :class="{ mono: mono || item.mono }">{{ item.draftValue }}</span>
        </div>
      </div>
      <div class="ge-conflict-acts">
        <button type="button" class="m3-btn outlined sm" @click="emit('resolve', item.key, 'server')">
          {{ acceptServerText }}
        </button>
        <button type="button" class="m3-btn tonal sm" @click="emit('resolve', item.key, 'local')">
          {{ keepDraftText }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ge-conflict {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--ss-radius-md, 10px);
  border: 1px solid color-mix(in srgb, var(--md-sys-color-error) 35%, var(--ss-line));
  background: var(--md-sys-color-error-soft);
}

.ge-conflict-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--md-sys-color-error);
}

.ge-conflict-head strong {
  font-weight: 600;
}

.ge-conflict-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--ss-radius-sm, 6px);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface);
}

.ge-conflict-field {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}

.ge-conflict-cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.ge-conflict-val {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  padding: 8px 10px;
  border-radius: var(--ss-radius-sm, 6px);
  background: var(--md-sys-color-surface-container-low);
}

.ge-conflict-k {
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-variant);
}

.ge-conflict-v {
  font-size: 13px;
  color: var(--md-sys-color-on-surface);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.ge-conflict-acts {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
}

@media (max-width: 640px) {
  .ge-conflict-cols {
    grid-template-columns: 1fr;
  }
}
</style>
