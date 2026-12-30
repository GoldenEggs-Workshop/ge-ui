<script setup>
import { computed } from 'vue'
import { useLocale } from '../utils/locale.js'
import { sanitizeHref } from '../utils/url.js'

const props = defineProps({
  label: { type: String, default: '' },
  href: { type: String, default: '' },
})

const emit = defineEmits(['back'])
const locale = useLocale()
const resolvedLabel = computed(() => props.label || locale.value.common.back)
const safeHref = computed(() => sanitizeHref(props.href))
</script>

<template>
  <div class="ge-back-bar">
    <a v-if="safeHref" :href="safeHref" class="ge-btn text sm">
      <span class="ms sm" aria-hidden="true">arrow_back</span>
      <span>{{ resolvedLabel }}</span>
    </a>
    <button v-else type="button" class="ge-btn text sm" @click="emit('back')">
      <span class="ms sm" aria-hidden="true">arrow_back</span>
      <span>{{ resolvedLabel }}</span>
    </button>
    <div v-if="$slots.extra" class="ge-back-extra">
      <slot name="extra" />
    </div>
  </div>
</template>

<style scoped>
.ge-back-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.ge-back-extra {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
