<script setup>
import BrandLogo from './BrandLogo.vue'

defineProps({
  logo: { type: String, default: 'grid' },
  label: { type: String, default: '正在加载…' },
  size: { type: Number, default: 36 },
})
</script>

<template>
  <div class="ge-boot-screen" role="status" aria-live="polite">
    <BrandLogo :variant="logo" :size="size" />
    <span class="ge-boot-label">{{ label }}</span>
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
  color: var(--md-sys-color-on-surface-variant);
}
.ge-boot-label {
  font-size: 13.5px;
}
</style>
