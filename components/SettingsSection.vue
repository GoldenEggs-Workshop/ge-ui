<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  danger: { type: Boolean, default: false },
})
</script>

<template>
  <section class="m3-card ge-stsec" :class="{ 'is-danger': danger }">
    <div class="ge-stsec-head">
      <div class="ge-stsec-title-block">
        <h3 class="ge-stsec-title">{{ title }}</h3>
        <p v-if="description" class="ge-stsec-desc">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="ge-stsec-acts">
        <slot name="actions" />
      </div>
    </div>
    <slot />
  </section>
</template>

<style scoped>
.ge-stsec {
  padding: 18px 20px;
  min-width: 0;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.ge-stsec.is-danger {
  border-color: color-mix(in srgb, var(--md-sys-color-error) 28%, var(--ss-line));
}
.ge-stsec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--ss-line);
}
.ge-stsec-title-block {
  min-width: 0;
}
.ge-stsec-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}
.ge-stsec-desc {
  margin: 3px 0 0;
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-stsec-acts {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
