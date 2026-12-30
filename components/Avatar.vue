<script setup>
import { computed, ref, watch } from 'vue'

const SIZE_MAP = {
  xs: 22,
  sm: 28,
  md: 34,
  lg: 44,
}

const props = defineProps({
  src: { type: String, default: '' },
  name: { type: String, default: '' },
  size: { type: [String, Number], default: 'md' }, // 'xs' | 'sm' | 'md' | 'lg' | px number
  shape: { type: String, default: 'circle' }, // 'circle' | 'rounded'
})

const imgFailed = ref(false)

watch(
  () => props.src,
  () => {
    imgFailed.value = false
  },
)

const showImage = computed(() => Boolean(props.src) && !imgFailed.value)

const initial = computed(() => {
  const clean = String(props.name || '').trim()
  return clean ? clean.slice(0, 1).toUpperCase() : '?'
})

const pixelSize = computed(() => {
  if (typeof props.size === 'number' && Number.isFinite(props.size) && props.size > 0) {
    return props.size
  }
  if (typeof props.size === 'string') {
    if (Object.hasOwn(SIZE_MAP, props.size)) return SIZE_MAP[props.size]
    const parsed = Number(props.size)
    if (Number.isFinite(parsed) && parsed > 0) return parsed
  }
  return SIZE_MAP.md
})

const avatarStyle = computed(() => {
  const px = pixelSize.value
  return {
    width: `${px}px`,
    height: `${px}px`,
    fontSize: `${Math.max(10, Math.round(px * 0.4))}px`,
  }
})
</script>

<template>
  <span
    class="ge-ava"
    :class="[`shape-${shape}`, { 'is-fallback': !showImage }]"
    :style="avatarStyle"
    :role="name ? 'img' : undefined"
    :aria-label="name || undefined"
  >
    <img
      v-if="showImage"
      :src="src"
      :alt="name || ''"
      referrerpolicy="no-referrer"
      class="ge-ava-img"
      @error="imgFailed = true"
    />
    <span v-else class="ge-ava-ph" aria-hidden="true">{{ initial }}</span>
  </span>
</template>

<style scoped>
.ge-ava {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  overflow: hidden;
  user-select: none;
  vertical-align: middle;
  background: var(--ge-surface);
  box-shadow: 0 0 0 1px var(--ge-border);
}

.ge-ava.shape-circle {
  border-radius: 50%;
}

.ge-ava.shape-rounded {
  border-radius: var(--ge-radius-md);
}

.ge-ava.is-fallback {
  background: var(--ge-primary);
  color: var(--ge-on-primary);
  box-shadow: none;
}

.ge-ava-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ge-ava-ph {
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0;
}
</style>
