<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: { type: Array, required: true },
  columns: { type: Number, default: 0 },
  compact: { type: Boolean, default: false },
  borderless: { type: Boolean, default: false },
})

const emit = defineEmits(['select'])

const colCount = computed(() => {
  if (props.columns > 0) return props.columns
  const len = Array.isArray(props.items) ? props.items.length : 1
  return Math.max(1, Math.min(len, 5))
})

function onItemClick(item) {
  if (!item?.clickable) return
  emit('select', item)
}
</script>

<template>
  <div
    class="ge-metric-strip"
    :class="{ 'is-compact': compact, 'is-borderless': borderless }"
    :style="{ '--ge-metric-cols': colCount }"
  >
    <component
      :is="item.clickable ? 'button' : 'div'"
      v-for="(item, idx) in items"
      :key="item.key ?? item.label ?? idx"
      :type="item.clickable ? 'button' : undefined"
      class="ge-metric-cell"
      :class="[
        item.tone ? `tone-${item.tone}` : '',
        { 'is-clickable': Boolean(item.clickable), 'is-active': Boolean(item.active) },
      ]"
      :aria-pressed="item.clickable ? Boolean(item.active) : undefined"
      @click="onItemClick(item)"
    >
      <span class="ge-metric-label">{{ item.label }}</span>
      <span class="ge-metric-value" :class="{ 'mono-num': item.mono !== false }">{{ item.value }}</span>
      <span v-if="item.sub" class="ge-metric-sub">{{ item.sub }}</span>
    </component>
  </div>
</template>

<style scoped>
.ge-metric-strip {
  display: grid;
  grid-template-columns: repeat(var(--ge-metric-cols, 4), minmax(0, 1fr));
  width: 100%;
  min-width: 0;
  border: 1px solid var(--ss-line);
  border-radius: var(--ss-radius-lg, 14px);
  background: var(--md-sys-color-surface-container-lowest);
  overflow: hidden;
}

.ge-metric-strip.is-borderless {
  border-left: none;
  border-right: none;
  border-radius: 0;
  background: transparent;
}

.ge-metric-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 15px 18px;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--md-sys-color-on-surface);
  font-family: inherit;
  text-align: left;
  position: relative;
}

.ge-metric-strip.is-compact .ge-metric-cell {
  padding: 12px 15px;
  gap: 3px;
}

.ge-metric-cell + .ge-metric-cell {
  border-left: 1px solid var(--ss-line);
}

.ge-metric-cell.is-clickable {
  cursor: pointer;
  transition: background-color 0.14s ease;
}
.ge-metric-cell.is-clickable:hover {
  background: var(--md-sys-color-surface-container-low);
}
.ge-metric-cell.is-clickable:focus-visible {
  outline: 2px solid var(--md-sys-color-primary);
  outline-offset: -2px;
}
.ge-metric-cell.is-active {
  background: var(--md-sys-color-surface-container);
}

.ge-metric-label {
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  color: var(--md-sys-color-on-surface-variant);
}

.ge-metric-value {
  font-size: 23px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.025em;
  color: var(--md-sys-color-on-surface);
}

.ge-metric-strip.is-compact .ge-metric-value {
  font-size: 20px;
}

.ge-metric-cell.tone-success .ge-metric-value {
  color: var(--md-sys-color-success);
}
.ge-metric-cell.tone-warning .ge-metric-value {
  color: var(--md-sys-color-warning);
}
.ge-metric-cell.tone-error .ge-metric-value {
  color: var(--md-sys-color-error);
}
.ge-metric-cell.tone-accent .ge-metric-value {
  color: var(--md-sys-color-accent);
}
.ge-metric-cell.tone-muted .ge-metric-value {
  color: var(--md-sys-color-on-surface-variant);
}

.ge-metric-sub {
  font-size: 12px;
  line-height: 1.4;
  color: var(--md-sys-color-on-surface-faint);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .ge-metric-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ge-metric-cell + .ge-metric-cell {
    border-left: none;
  }
  .ge-metric-cell:nth-child(2n) {
    border-left: 1px solid var(--ss-line);
  }
  .ge-metric-cell:nth-child(n + 3) {
    border-top: 1px solid var(--ss-line);
  }
}

@media (max-width: 380px) {
  .ge-metric-strip {
    grid-template-columns: 1fr;
  }
  .ge-metric-cell:nth-child(2n) {
    border-left: none;
  }
  .ge-metric-cell + .ge-metric-cell {
    border-top: 1px solid var(--ss-line);
  }
}
</style>
