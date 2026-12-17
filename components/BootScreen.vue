<script setup>
import { computed } from 'vue'
import BrandLogo from './BrandLogo.vue'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  logo: { type: String, default: 'grid' },
  label: { type: String, default: '' },
  size: { type: Number, default: 36 },
})

const locale = useLocale()
const resolvedLabel = computed(() => props.label || locale.value.common.loading)
</script>

<template>
  <div class="ge-boot-screen" role="status" aria-live="polite">
    <slot name="logo" :size="size">
      <BrandLogo :variant="logo" :size="size" />
    </slot>
    <span class="ge-boot-label">{{ resolvedLabel }}</span>
  </div>
</template>

<style scoped>
.ge-boot-screen {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  color: var(--ge-fg-muted);
}
.ge-boot-label {
  font-size: 13.5px;
}
</style>
