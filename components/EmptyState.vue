<script setup>
import { computed } from 'vue'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  icon: { type: String, default: 'inbox' },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  compact: { type: Boolean, default: false },
})

const locale = useLocale()
const resolvedTitle = computed(() => props.title || locale.value.common.empty)
</script>

<template>
  <div class="ge-empty" :class="{ compact }">
    <div class="ge-empty-ico" aria-hidden="true">
      <slot name="icon">
        <span class="ms">{{ icon || 'inbox' }}</span>
      </slot>
    </div>
    <p class="ge-empty-title">{{ resolvedTitle }}</p>
    <p v-if="description" class="ge-empty-desc">{{ description }}</p>
    <div v-if="$slots.action" class="ge-empty-act">
      <slot name="action" />
    </div>
  </div>
</template>

<style scoped>
.ge-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 44px 20px;
  gap: 8px;
  color: var(--ge-fg-muted);
}
.ge-empty.compact {
  padding: 24px 16px;
}
.ge-empty-ico {
  width: 44px;
  height: 44px;
  border-radius: var(--ge-radius-lg);
  background: var(--ge-surface);
  color: var(--ge-fg-faint);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
}
.ge-empty-ico .ms {
  font-size: 22px;
}
.ge-empty-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--ge-fg);
}
.ge-empty-desc {
  margin: 0;
  max-width: 340px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--ge-fg-muted);
}
.ge-empty-act {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
