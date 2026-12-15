<script setup>
defineProps({
  title: { type: String, required: true },
  count: { type: [Number, String], default: null },
  actionLabel: { type: String, default: '' },
})

const emit = defineEmits(['action'])
</script>

<template>
  <section class="m3-card ge-acard">
    <div class="ge-acard-head">
      <div class="ge-acard-title-row">
        <h3 class="ge-acard-title">{{ title }}</h3>
        <span v-if="count !== null && count !== undefined" class="ge-acard-cnt mono-num">{{ count }}</span>
      </div>
      <slot name="header-extra">
        <button
          v-if="actionLabel"
          type="button"
          class="ge-acard-act"
          @click="emit('action')"
        >
          {{ actionLabel }}
        </button>
      </slot>
    </div>
    <slot />
  </section>
</template>

<style scoped>
.ge-acard {
  padding: 15px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ge-acard-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ge-acard-title-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.ge-acard-title {
  margin: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}
.ge-acard-cnt {
  padding: 1px 6px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container);
  font-size: 11px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-acard-act {
  border: none;
  background: transparent;
  padding: 0;
  font-size: 12px;
  font-weight: 500;
  color: var(--md-sys-color-primary);
  cursor: pointer;
  flex: none;
}
.ge-acard-act:hover {
  text-decoration: underline;
}
</style>
