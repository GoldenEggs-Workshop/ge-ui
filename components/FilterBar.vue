<script setup>
defineProps({
  compact: { type: Boolean, default: false },
})
</script>

<template>
  <div class="ge-fbar" :class="{ compact }">
    <div class="ge-fbar-row">
      <div class="ge-fbar-left">
        <slot />
      </div>
      <div v-if="$slots.right" class="ge-fbar-right">
        <slot name="right" />
      </div>
    </div>
    <div v-if="$slots.sub" class="ge-fbar-sub">
      <slot name="sub" />
    </div>
  </div>
</template>

<style scoped>
@layer ge.base {
  .ge-fbar {
    margin-bottom: 14px;
  }
  .ge-fbar.compact {
    margin-bottom: 10px;
  }
}
.ge-fbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ge-fbar.compact {
  gap: 8px;
}
.ge-fbar-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px 12px;
  flex-wrap: wrap;
  min-height: 32px;
}
.ge-fbar-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
  flex: 1 1 auto;
}
.ge-fbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  flex: 0 1 auto;
}
.ge-fbar-sub {
  display: flex;
  align-items: center;
  gap: 8px 10px;
  flex-wrap: wrap;
  min-height: 32px;
}
@media (max-width: 640px) {
  .ge-fbar-right {
    width: 100%;
  }
  .ge-fbar-right > :deep(.ge-search) {
    flex: 1;
  }
}
</style>
