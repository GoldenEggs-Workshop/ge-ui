<script setup>
import { computed } from 'vue'
import StatusBadge from './StatusBadge.vue'

const props = defineProps({
  slug: { type: String, default: '' },
  href: { type: String, default: '' },
  icon: { type: String, default: '' },
  branch: { type: String, default: '' },
  statusLabel: { type: String, default: '' },
  statusTone: { type: String, default: 'neutral' },
  statusDot: { type: Boolean, default: true },
  metaText: { type: String, default: '' },
  extraCount: { type: Number, default: 0 },
  actionLabel: { type: String, default: '' },
  bindLabel: { type: String, default: '关联 GitHub 仓库' },
  canBind: { type: Boolean, default: false },
})

const emit = defineEmits(['action', 'bind'])

const resolvedHref = computed(() => {
  if (props.href) return props.href
  if (props.slug) return `https://github.com/${props.slug}`
  return ''
})
</script>

<template>
  <div v-if="slug" class="ge-repo-chip">
    <span v-if="icon" class="ms sm" aria-hidden="true">{{ icon }}</span>
    <a
      v-if="resolvedHref"
      :href="resolvedHref"
      target="_blank"
      rel="noopener noreferrer"
      class="ge-repo-link mono"
    >
      {{ slug }} ↗
    </a>
    <span v-else class="ge-repo-link mono">{{ slug }}</span>
    <span v-if="branch" class="ge-repo-branch mono">{{ branch }}</span>
    <StatusBadge v-if="statusLabel" :tone="statusTone" :dot="statusDot" size="sm">
      {{ statusLabel }}
    </StatusBadge>
    <span v-if="metaText" class="ge-repo-meta">{{ metaText }}</span>
    <span v-if="extraCount > 0" class="ge-repo-more mono-num">+{{ extraCount }}</span>
    <button
      v-if="actionLabel"
      type="button"
      class="ge-repo-act"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </button>
  </div>
  <button
    v-else-if="canBind"
    type="button"
    class="ge-repo-bind"
    @click="emit('bind')"
  >
    <span v-if="icon" class="ms sm" aria-hidden="true">{{ icon }}</span>
    <span>{{ bindLabel }}</span>
  </button>
</template>

<style scoped>
.ge-repo-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-height: 29px;
  padding: 4px 10px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-low);
  font-size: 12.5px;
  line-height: 1.35;
  color: var(--md-sys-color-on-surface);
}
.ge-repo-link {
  font-family: var(--ss-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--md-sys-color-on-surface);
  font-weight: 600;
  text-decoration: none;
}
.ge-repo-link:hover {
  color: var(--md-sys-color-primary);
  text-decoration: underline;
}
.ge-repo-branch {
  font-family: var(--ss-mono);
  font-size: 11px;
  padding: 1px 6px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface);
  border: 1px solid var(--ss-line);
  color: var(--md-sys-color-on-surface-variant);
}
.ge-repo-meta {
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-faint);
}
.ge-repo-more {
  font-size: 11px;
  padding: 1px 5px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface-variant);
}
.ge-repo-act {
  border: none;
  background: transparent;
  padding: 0 2px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  color: var(--md-sys-color-primary);
}
.ge-repo-act:hover {
  text-decoration: underline;
}
.ge-repo-bind {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 29px;
  padding: 4px 10px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
  font-size: 12.5px;
  line-height: 1.35;
  font-weight: 500;
  color: var(--md-sys-color-primary);
  cursor: pointer;
}
.ge-repo-bind:hover {
  border-color: var(--ss-line-strong);
}
</style>
