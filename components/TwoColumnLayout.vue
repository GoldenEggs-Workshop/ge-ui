<script setup>
defineProps({
  sidebarWidth: { type: String, default: '280px' },
  singleColumn: { type: Boolean, default: false },
  asideLabel: { type: String, default: '' },
})
</script>

<template>
  <div
    class="ge-two-col"
    :class="{ 'is-single': singleColumn || !$slots.aside }"
    :style="{ '--ge-aside-w': sidebarWidth }"
  >
    <div class="ge-two-main">
      <slot name="main"><slot /></slot>
    </div>
    <aside
      v-if="!singleColumn && $slots.aside"
      class="ge-two-aside"
      :aria-label="asideLabel || undefined"
    >
      <slot name="aside" />
    </aside>
  </div>
</template>

<style scoped>
.ge-two-col {
  display: grid;
  grid-template-columns: minmax(0, 1fr) var(--ge-aside-w, 280px);
  gap: 16px;
  align-items: start;
}
.ge-two-col.is-single {
  grid-template-columns: minmax(0, 1fr);
}
.ge-two-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ge-two-aside {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
@media (max-width: 1020px) {
  .ge-two-col {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
