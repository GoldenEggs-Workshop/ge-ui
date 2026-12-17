<script setup>
import { computed } from 'vue'

const DEFAULT_HEIGHT = {
  text: '14px',
  rect: '48px',
  pill: '24px',
  circle: '36px',
}

const props = defineProps({
  variant: { type: String, default: 'text' }, // 'text' | 'rect' | 'pill' | 'circle'
  width: { type: String, default: '100%' },
  height: { type: String, default: '' },
  lines: { type: Number, default: 1 },
  animated: { type: Boolean, default: true },
})

const lineCount = computed(() => Math.max(1, Math.floor(Number(props.lines) || 1)))

const variantClass = computed(() => {
  if (props.variant === 'pill') return 'ge-skel-pill'
  if (props.variant === 'circle') return 'ge-skel-circle'
  return null
})

const resolvedHeight = computed(() => {
  if (props.height) return props.height
  if (props.variant === 'circle' && props.width && props.width !== '100%') {
    return props.width
  }
  return DEFAULT_HEIGHT[props.variant] || DEFAULT_HEIGHT.text
})

const resolvedWidth = computed(() => {
  if (props.variant === 'circle' && (!props.width || props.width === '100%')) {
    return resolvedHeight.value
  }
  return props.width || '100%'
})

function lineStyle(lineIndex) {
  const isLastOfMany = lineCount.value > 1 && lineIndex === lineCount.value
  return {
    width: isLastOfMany ? '72%' : resolvedWidth.value,
    height: resolvedHeight.value,
  }
}
</script>

<template>
  <div v-if="lineCount > 1" class="ge-skel-lines" aria-hidden="true">
    <span
      v-for="idx in lineCount"
      :key="idx"
      class="ge-skel"
      :class="[variantClass, { 'is-static': !animated }]"
      :style="lineStyle(idx)"
    />
  </div>
  <span
    v-else
    class="ge-skel"
    :class="[variantClass, { 'is-static': !animated }]"
    :style="lineStyle(1)"
    aria-hidden="true"
  />
</template>

<style scoped>
.ge-skel-lines {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.ge-skel.is-static {
  animation: none;
  background: var(--ge-surface);
}
</style>
