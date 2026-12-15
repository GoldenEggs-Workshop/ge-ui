<script setup>
defineProps({
  open: { type: Boolean, default: false },
})
</script>

<template>
  <div class="ge-collapse" :class="{ open }" :aria-hidden="!open" :inert="!open">
    <div class="ge-collapse-in">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.ge-collapse {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 0.28s var(--ss-ease, cubic-bezier(0.2, 0, 0, 1)),
    opacity 0.2s ease;
}
.ge-collapse.open {
  grid-template-rows: 1fr;
  opacity: 1;
}
.ge-collapse-in {
  overflow: hidden;
  min-height: 0;
}
@media (prefers-reduced-motion: reduce) {
  .ge-collapse {
    transition: none;
  }
}
</style>
