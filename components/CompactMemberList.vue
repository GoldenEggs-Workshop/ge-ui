<script setup>
import { computed } from 'vue'
import Avatar from './Avatar.vue'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  items: { type: Array, default: () => [] },
  maxVisible: { type: Number, default: 8 },
  emptyText: { type: String, default: '' },
  moreLabel: { type: String, default: '' },
})

const emit = defineEmits(['more'])
const locale = useLocale()

const visible = computed(() => (props.items || []).slice(0, props.maxVisible))
const overflow = computed(() => Math.max(0, (props.items || []).length - props.maxVisible))
const resolvedEmptyText = computed(() => props.emptyText || locale.value.table.emptyTitle)
const resolvedMoreLabel = computed(() => {
  if (props.moreLabel) return props.moreLabel
  return locale.value.code === 'en-US'
    ? `View all ${props.items.length} →`
    : `查看全部 ${props.items.length} 名成员 →`
})
</script>

<template>
  <ul v-if="visible.length" class="ge-cml">
    <li v-for="m in visible" :key="m.id" class="ge-cml-row">
      <Avatar :src="m.avatar" :name="m.name" :size="24" />
      <span class="ge-cml-name">{{ m.name }}</span>
      <span v-if="m.tag" class="ge-cml-tag" :class="m.tagTone ? `tone-${m.tagTone}` : ''">{{ m.tag }}</span>
    </li>
  </ul>
  <p v-else class="ge-cml-empty">{{ resolvedEmptyText }}</p>
  <button
    v-if="overflow > 0"
    type="button"
    class="ge-cml-more"
    @click="emit('more')"
  >
    {{ resolvedMoreLabel }}
  </button>
</template>

<style scoped>
.ge-cml {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ge-cml-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 12.5px;
}
.ge-cml-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ge-fg);
}
.ge-cml-tag {
  flex: none;
  font-size: 11px;
  padding: 1px 6px;
  border-radius: var(--ge-radius-pill);
  background: var(--ge-surface-low);
  border: 1px solid var(--ge-border);
  color: var(--ge-fg-muted);
}
.ge-cml-tag.tone-accent {
  background: var(--ge-primary);
  border-color: transparent;
  color: var(--ge-on-primary);
}
.ge-cml-tag.tone-success {
  background: var(--ge-success-soft);
  border-color: transparent;
  color: var(--ge-success);
}
.ge-cml-empty {
  margin: 0;
  font-size: 12px;
  color: var(--ge-fg-faint);
}
.ge-cml-more {
  border: none;
  background: transparent;
  padding: 2px 0 0;
  text-align: left;
  font-size: 12px;
  color: var(--ge-primary);
  cursor: pointer;
}
.ge-cml-more:hover {
  text-decoration: underline;
}
</style>
