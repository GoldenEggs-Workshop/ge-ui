<script setup>
import { computed, useId } from 'vue'

const props = defineProps({
  size: { type: [Number, String], default: 28 },
  variant: { type: String, default: 'grid' }, // 'grid' | 'pad' | 'egg'
  label: { type: String, default: '' },
})

const uid = useId()
const padMaskId = `ge-logo-pad-${uid}`
const eggMaskId = `ge-logo-egg-${uid}`

const kind = computed(() => {
  if (props.variant === 'pad' || props.variant === 'egg') return props.variant
  return 'grid'
})
</script>

<template>
  <slot :size="size" :variant="kind">
    <svg
      v-if="kind === 'pad'"
      class="ge-brand-mark"
      :width="size"
      :height="size"
      viewBox="0 0 256 256"
      fill="none"
      :role="label ? 'img' : undefined"
      :aria-label="label || undefined"
      :aria-hidden="label ? undefined : 'true'"
    >
      <defs>
        <mask :id="padMaskId">
          <rect width="256" height="256" fill="#ffffff" />
          <circle cx="168" cy="184" r="9.5" fill="#000000" />
          <circle cx="190" cy="162" r="9.5" fill="#000000" />
        </mask>
      </defs>
      <path d="M128 40 A88 88 0 0 0 40 128 L128 128 Z" class="bl-main" />
      <polygon points="142,40 216,84 142,128" class="bl-pad-accent" />
      <g class="bl-main">
        <path d="M77 148 A7 7 0 0 1 91 148 L91 165 L77 165 Z" />
        <path d="M77 179 L91 179 L91 196 A7 7 0 0 1 77 196 Z" />
        <path d="M60 165 L77 165 L77 179 L60 179 A7 7 0 0 1 60 165 Z" />
        <path d="M91 165 L108 165 A7 7 0 0 1 108 179 L91 179 Z" />
      </g>
      <path
        d="M128 128 L192 128 A24 24 0 0 1 216 152 L216 192 A24 24 0 0 1 192 216 L128 216 Z"
        class="bl-main"
        :mask="`url(#${padMaskId})`"
      />
      <path d="M128 85 A43 43 0 0 1 128 171 L128 157 A29 29 0 0 0 128 99 Z" class="bl-ring" />
    </svg>

    <svg
      v-else-if="kind === 'egg'"
      class="ge-brand-mark"
      :width="size"
      :height="size"
      viewBox="0 0 256 256"
      fill="none"
      :role="label ? 'img' : undefined"
      :aria-label="label || undefined"
      :aria-hidden="label ? undefined : 'true'"
    >
      <defs>
        <mask :id="eggMaskId">
          <rect width="256" height="256" fill="#ffffff" />
          <circle cx="164" cy="92" r="11" fill="#000000" />
        </mask>
      </defs>
      <path d="M128 40 A88 88 0 0 0 128 216 Z" class="bl-main" />
      <path d="M128 40 A88 88 0 0 1 216 128 L128 128 Z" class="bl-egg-accent" :mask="`url(#${eggMaskId})`" />
      <path d="M128 128 L204.21 172 A88 88 0 0 1 128 216 Z" class="bl-egg-accent" />
      <path d="M128 85 A43 43 0 1 0 171 128 L157 128 A29 29 0 1 1 128 99 Z" class="bl-ring" />
    </svg>

    <svg
      v-else
      class="ge-brand-mark"
      :width="size"
      :height="size"
      viewBox="0 0 256 256"
      fill="none"
      :role="label ? 'img' : undefined"
      :aria-label="label || undefined"
      :aria-hidden="label ? undefined : 'true'"
    >
      <rect x="20" y="20" width="96" height="96" rx="22" class="bl-main" />
      <rect x="140" y="20" width="96" height="96" rx="22" class="bl-accent" />
      <rect x="20" y="140" width="96" height="96" rx="22" class="bl-pad-accent" />
      <rect x="140" y="140" width="96" height="96" rx="22" class="bl-egg-accent" />
    </svg>
  </slot>
</template>

<style scoped>
.ge-brand-mark {
  display: block;
  flex-shrink: 0;
}
.bl-main {
  fill: var(--ge-fg);
}
.bl-accent {
  fill: var(--ge-accent);
}
.bl-pad-accent {
  fill: var(--ge-info);
}
.bl-egg-accent {
  fill: #e3ac52;
}
.bl-ring {
  fill: var(--ge-track-line);
}
:global([data-theme='dark']) .bl-egg-accent {
  fill: #e8b861;
}
@media (prefers-color-scheme: dark) {
  :global(:root:not([data-theme='light'])) .bl-egg-accent {
    fill: #e8b861;
  }
}
</style>
