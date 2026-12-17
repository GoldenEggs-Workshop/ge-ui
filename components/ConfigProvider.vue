<script setup>
import { watchEffect } from 'vue'
import { provideLocale } from '../utils/locale.js'
import { applyTheme } from '../utils/theme.js'

const props = defineProps({
  locale: { type: [String, Object], default: 'zh-CN' },
  theme: { type: String, default: '' }, // 'light' | 'dark' | ''
})

provideLocale(() => props.locale)

watchEffect(() => {
  if (props.theme === 'light' || props.theme === 'dark') {
    applyTheme(props.theme)
  }
})
</script>

<template>
  <slot />
</template>
