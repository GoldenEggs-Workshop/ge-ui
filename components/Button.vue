<script setup>
import { computed } from 'vue'
import { sanitizeHref } from '../utils/url.js'

const props = defineProps({
  variant: {
    type: String,
    default: 'outlined', // 'filled' | 'tonal' | 'outlined' | 'text' | 'danger' | 'danger-filled'
  },
  size: {
    type: String,
    default: 'md', // 'xs' | 'sm' | 'md' | 'lg'
  },
  type: {
    type: String,
    default: 'button', // 'button' | 'submit' | 'reset'
  },
  href: { type: String, default: '' },
  target: { type: String, default: '' },
  icon: { type: String, default: '' },
  iconRight: { type: String, default: '' },
  iconOnly: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['click'])

const safeHref = computed(() => sanitizeHref(props.href))
const isLink = computed(() => Boolean(safeHref.value))
const isDisabled = computed(() => props.disabled || props.loading)
const sizeClass = computed(() => (props.size && props.size !== 'md' ? props.size : null))

const iconSizeClass = computed(() => {
  if (props.size === 'xs') return 'xs'
  if (props.size === 'sm') return 'sm'
  if (props.iconOnly) return props.size === 'lg' ? 'lg' : null
  return 'sm'
})

const rootClasses = computed(() => {
  if (props.iconOnly) {
    const iconVariant =
      props.variant && props.variant !== 'outlined' && props.variant !== 'text'
        ? `ge-icon-btn-${props.variant}`
        : null
    return [
      'ge-icon-btn',
      sizeClass.value,
      iconVariant,
      {
        'is-loading': props.loading,
        'is-disabled': isDisabled.value,
      },
    ]
  }
  return [
    'ge-btn',
    props.variant || 'outlined',
    sizeClass.value,
    {
      'ge-btn-block': props.block,
      'is-loading': props.loading,
      'is-disabled': isDisabled.value,
    },
  ]
})

const linkRel = computed(() => (props.target === '_blank' ? 'noopener noreferrer' : undefined))

function onClick(e) {
  if (isDisabled.value) {
    e.preventDefault()
    e.stopImmediatePropagation?.()
    return
  }
  emit('click', e)
}
</script>

<template>
  <a
    v-if="isLink"
    :href="isDisabled ? undefined : safeHref"
    :target="target || undefined"
    :rel="linkRel"
    :class="rootClasses"
    :aria-label="ariaLabel || undefined"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-busy="loading ? 'true' : undefined"
    :tabindex="isDisabled ? -1 : undefined"
    @click="onClick"
  >
    <span v-if="loading" class="ge-btn-spin" :class="sizeClass" aria-hidden="true" />
    <span v-else-if="icon" class="ms" :class="iconSizeClass" aria-hidden="true">{{ icon }}</span>
    <slot v-if="!iconOnly || !loading" />
    <span v-if="!iconOnly && iconRight" class="ms" :class="iconSizeClass" aria-hidden="true">{{ iconRight }}</span>
  </a>
  <button
    v-else
    :type="type"
    :class="rootClasses"
    :disabled="isDisabled"
    :aria-label="ariaLabel || undefined"
    :aria-busy="loading ? 'true' : undefined"
    @click="onClick"
  >
    <span v-if="loading" class="ge-btn-spin" :class="sizeClass" aria-hidden="true" />
    <span v-else-if="icon" class="ms" :class="iconSizeClass" aria-hidden="true">{{ icon }}</span>
    <slot v-if="!iconOnly || !loading" />
    <span v-if="!iconOnly && iconRight" class="ms" :class="iconSizeClass" aria-hidden="true">{{ iconRight }}</span>
  </button>
</template>

<style scoped>
.ge-btn-block {
  width: 100%;
}

.ge-icon-btn.is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
  pointer-events: none;
}

.ge-icon-btn-filled {
  background: var(--ge-primary);
  color: var(--ge-on-primary);
}
.ge-icon-btn-filled:hover:not(:disabled) {
  background: var(--ge-primary-hover);
  color: var(--ge-on-primary);
}

.ge-icon-btn-tonal {
  background: var(--ge-surface-high);
  color: var(--ge-fg);
}
.ge-icon-btn-tonal:hover:not(:disabled) {
  background: var(--ge-surface-highest);
  color: var(--ge-fg);
}

.ge-icon-btn-danger {
  background: var(--ge-error-soft);
  color: var(--ge-error);
}
.ge-icon-btn-danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--ge-error) 18%, transparent);
  color: var(--ge-error);
}

.ge-icon-btn-danger-filled {
  background: var(--ge-error);
  color: var(--ge-on-alert);
}
.ge-icon-btn-danger-filled:hover:not(:disabled) {
  filter: brightness(0.94);
  color: var(--ge-on-alert);
}

.ge-btn-spin {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-right-color: transparent;
  display: inline-block;
  flex: none;
  animation: geBtnSpin 0.72s linear infinite;
}
.ge-btn-spin.xs {
  width: 12px;
  height: 12px;
  border-width: 1.75px;
}
.ge-btn-spin.lg {
  width: 16px;
  height: 16px;
}

@keyframes geBtnSpin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ge-btn-spin {
    animation-duration: 1.4s;
  }
}
</style>
