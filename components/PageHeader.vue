<script setup>
defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  backLabel: { type: String, default: '' },
})

const emit = defineEmits(['back'])
</script>

<template>
  <header class="ge-page-head">
    <div class="ge-ph-left">
      <button v-if="backLabel" type="button" class="m3-btn sm ge-ph-back" @click="emit('back')">
        <span class="ms" style="font-size: 17px" aria-hidden="true">arrow_back</span>
        <span>{{ backLabel }}</span>
      </button>
      <div class="ge-ph-text">
        <div class="ge-ph-title-row">
          <h1 class="ge-ph-title"><slot name="title">{{ title }}</slot></h1>
          <slot name="meta" />
        </div>
        <p v-if="subtitle || $slots.subtitle" class="ge-ph-sub"><slot name="subtitle">{{ subtitle }}</slot></p>
      </div>
    </div>
    <div v-if="$slots.actions" class="ge-ph-actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.ge-page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}
.ge-ph-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.ge-ph-back {
  align-self: flex-start;
  padding-left: 6px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-ph-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.ge-ph-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
}
.ge-ph-sub {
  margin: 3px 0 0;
  font-size: 13px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-ph-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
