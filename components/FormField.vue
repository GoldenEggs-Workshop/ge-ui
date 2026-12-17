<script setup>
defineProps({
  label: { type: String, default: '' },
  required: { type: Boolean, default: false },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  forId: { type: String, default: '' },
  inline: { type: Boolean, default: false },
})
</script>

<template>
  <div class="ge-field ge-ff" :class="{ 'is-inline': inline, 'has-error': Boolean(error || $slots.error) }">
    <label
      v-if="label || $slots.label"
      class="ge-label ge-ff-label"
      :for="forId || undefined"
    >
      <slot name="label">{{ label }}</slot>
      <span v-if="required" class="ge-ff-req" aria-hidden="true">*</span>
    </label>
    <div class="ge-ff-main">
      <div class="ge-ff-ctrl">
        <slot />
      </div>
      <p v-if="error || $slots.error" class="ge-ff-error" role="alert">
        <slot name="error">{{ error }}</slot>
      </p>
      <p v-else-if="hint || $slots.hint" class="ge-ff-hint">
        <slot name="hint">{{ hint }}</slot>
      </p>
    </div>
  </div>
</template>

<style scoped>
.ge-ff.is-inline {
  flex-direction: row;
  align-items: flex-start;
  gap: 12px;
}

.ge-ff-label {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  line-height: 1.4;
}

.ge-ff.is-inline .ge-ff-label {
  flex: 0 0 auto;
  min-width: 96px;
  padding-top: 8px;
}

.ge-ff-req {
  color: var(--ge-error);
  font-weight: 600;
}

.ge-ff-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.ge-ff-ctrl {
  min-width: 0;
}

.ge-ff-hint,
.ge-ff-error {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
}

.ge-ff-hint {
  color: var(--ge-fg-muted);
}

.ge-ff-error {
  color: var(--ge-error);
}

@media (max-width: 640px) {
  .ge-ff.is-inline {
    flex-direction: column;
    gap: 6px;
  }
  .ge-ff.is-inline .ge-ff-label {
    min-width: 0;
    padding-top: 0;
  }
}
</style>
