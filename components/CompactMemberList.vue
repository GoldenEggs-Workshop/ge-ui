<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  maxVisible: { type: Number, default: 8 },
  emptyText: { type: String, default: '暂无成员' },
})

const emit = defineEmits(['more'])

const visible = computed(() => (props.items || []).slice(0, props.maxVisible))
const overflow = computed(() => Math.max(0, (props.items || []).length - props.maxVisible))
</script>

<template>
  <ul v-if="visible.length" class="ge-cml">
    <li v-for="m in visible" :key="m.id" class="ge-cml-row">
      <img v-if="m.avatar" :src="m.avatar" referrerpolicy="no-referrer" alt="" class="ge-cml-ava" />
      <span v-else class="ge-cml-ava ph">{{ (m.name || '?').slice(0, 1) }}</span>
      <span class="ge-cml-name">{{ m.name }}</span>
      <span v-if="m.tag" class="ge-cml-tag" :class="m.tagTone ? `tone-${m.tagTone}` : ''">{{ m.tag }}</span>
    </li>
  </ul>
  <p v-else class="ge-cml-empty">{{ emptyText }}</p>
  <button
    v-if="overflow > 0"
    type="button"
    class="ge-cml-more"
    @click="emit('more')"
  >
    查看全部 {{ items.length }} 名成员 →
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
.ge-cml-ava {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
}
.ge-cml-ava.ph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--md-sys-color-surface-container-highest);
  font-size: 11px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}
.ge-cml-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--md-sys-color-on-surface);
}
.ge-cml-tag {
  flex: none;
  font-size: 11px;
  padding: 1px 6px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-low);
  border: 1px solid var(--ss-line);
  color: var(--md-sys-color-on-surface-variant);
}
.ge-cml-tag.tone-accent {
  background: var(--md-sys-color-primary);
  border-color: transparent;
  color: var(--md-sys-color-on-primary);
}
.ge-cml-tag.tone-success {
  background: var(--md-sys-color-success-soft);
  border-color: transparent;
  color: var(--md-sys-color-success);
}
.ge-cml-empty {
  margin: 0;
  font-size: 12px;
  color: var(--md-sys-color-on-surface-faint);
}
.ge-cml-more {
  border: none;
  background: transparent;
  padding: 2px 0 0;
  text-align: left;
  font-size: 12px;
  color: var(--md-sys-color-primary);
  cursor: pointer;
}
.ge-cml-more:hover {
  text-decoration: underline;
}
</style>
