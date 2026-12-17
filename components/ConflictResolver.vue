<script setup>
import { computed } from 'vue'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  title: { type: String, default: '' },
  items: { type: Array, required: true },
  serverLabel: { type: String, default: '' },
  draftLabel: { type: String, default: '' },
  acceptServerText: { type: String, default: '' },
  keepDraftText: { type: String, default: '' },
  mono: { type: Boolean, default: false },
})

const emit = defineEmits(['resolve'])
const locale = useLocale()

const resolvedTitle = computed(() => props.title || locale.value.conflict.title)
const resolvedServerLabel = computed(() => props.serverLabel || locale.value.conflict.serverLabel)
const resolvedDraftLabel = computed(() => props.draftLabel || locale.value.conflict.draftLabel)
const resolvedAcceptServer = computed(() => props.acceptServerText || locale.value.conflict.acceptServer)
const resolvedKeepDraft = computed(() => props.keepDraftText || locale.value.conflict.keepDraft)
</script>

<template>
  <div v-if="items && items.length" class="ge-conflict" role="status">
    <div class="ge-conflict-head">
      <span class="ms sm" aria-hidden="true">warning</span>
      <strong>{{ resolvedTitle }}</strong>
    </div>
    <div v-for="item in items" :key="item.key" class="ge-conflict-row">
      <div v-if="item.label" class="ge-conflict-field">{{ item.label }}</div>
      <div class="ge-conflict-cols">
        <div class="ge-conflict-val">
          <span class="ge-conflict-k">{{ resolvedServerLabel }}</span>
          <span class="ge-conflict-v" :class="{ 'ge-mono': mono || item.mono }">{{ item.serverValue }}</span>
        </div>
        <div class="ge-conflict-val">
          <span class="ge-conflict-k">{{ resolvedDraftLabel }}</span>
          <span class="ge-conflict-v" :class="{ 'ge-mono': mono || item.mono }">{{ item.draftValue }}</span>
        </div>
      </div>
      <div class="ge-conflict-acts">
        <button type="button" class="ge-btn outlined sm" @click="emit('resolve', item.key, 'server')">
          {{ resolvedAcceptServer }}
        </button>
        <button type="button" class="ge-btn tonal sm" @click="emit('resolve', item.key, 'local')">
          {{ resolvedKeepDraft }}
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
  border-radius: var(--ge-radius-md);
  border: 1px solid color-mix(in srgb, var(--ge-error) 35%, var(--ge-border));
  background: var(--ge-error-soft);
}

.ge-conflict-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--ge-error);
}

.ge-conflict-head strong {
  font-weight: 600;
}

.ge-conflict-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--ge-radius-sm);
  border: 1px solid var(--ge-border);
  background: var(--ge-bg);
}

.ge-conflict-field {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ge-fg);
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
  border-radius: var(--ge-radius-sm);
  background: var(--ge-surface-low);
}

.ge-conflict-k {
  font-size: 11.5px;
  color: var(--ge-fg-muted);
}

.ge-conflict-v {
  font-size: 13px;
  color: var(--ge-fg);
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
