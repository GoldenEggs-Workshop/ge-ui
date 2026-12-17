<script setup>
const props = defineProps({
  open: { type: Boolean, default: false },
})

const emit = defineEmits(['update:open'])

function setOpen(next) {
  emit('update:open', Boolean(next))
}

function toggle() {
  emit('update:open', !props.open)
}

defineExpose({ setOpen, toggle })
</script>

<template>
  <div class="ge-collapse" :class="{ open }" :aria-hidden="!open" :inert="!open">
    <div class="ge-collapse-in">
      <slot :open="open" :toggle="toggle" :set-open="setOpen" />
    </div>
  </div>
</template>

<style scoped>
.ge-collapse {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 0.28s var(--ge-ease),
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
