<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { backdropClose } from '../utils/backdropClose.js'
import { focusFirstInContainer, pushModal } from '../utils/modalStack.js'
import BrandLogo from './BrandLogo.vue'

const props = defineProps({
  platforms: { type: Array, required: true },
  current: { type: String, default: '' },
  title: { type: String, default: '切换平台' },
  subtitle: { type: String, default: '' },
  footnote: { type: String, default: '' },
  currentBadge: { type: String, default: '当前' },
  openInNewTab: { type: Boolean, default: false },
  accountItem: { type: Object, default: null },
})

const emit = defineEmits(['close', 'select'])
const vBackdropClose = backdropClose

function resolveTargetUrl(item, defaultReturnTo = false) {
  const raw = item?.url || ''
  if (!raw) return ''
  const wantReturn = item.appendReturnTo ?? defaultReturnTo
  if (!wantReturn || typeof window === 'undefined') return raw
  try {
    const u = new URL(raw, window.location.origin)
    if (!u.searchParams.has('return_to')) {
      u.searchParams.set('return_to', window.location.href)
    }
    return u.toString()
  } catch {
    return raw
  }
}

function onPick(item, defaultExternal = null) {
  if (!item || item.disabled) return
  emit('select', item)
  if (item.key === props.current || !item.url) {
    emit('close')
    return
  }
  const external = item.external ?? (defaultExternal !== null ? defaultExternal : props.openInNewTab)
  const targetUrl = resolveTargetUrl(item, false)
  if (external) {
    window.open(targetUrl, '_blank', 'noopener,noreferrer')
  } else {
    window.location.href = targetUrl
  }
  emit('close')
}

const dialogEl = ref(null)
let popModal = null

onMounted(() => {
  popModal = pushModal({
    onEscape: () => emit('close'),
    lockScroll: true,
    container: () => dialogEl.value,
    restoreFocus: true,
  })
  nextTick(() => {
    focusFirstInContainer(dialogEl.value)
  })
})
onBeforeUnmount(() => {
  popModal?.()
  popModal = null
})
</script>

<template>
  <Teleport to="body">
    <div
      class="m3-scrim sheet-mobile ps-scrim"
      v-backdrop-close="() => emit('close')"
    >
      <div ref="dialogEl" tabindex="-1" class="m3-dialog ps-dialog" role="dialog" aria-modal="true" :aria-label="title">
      <div class="ps-head">
        <div class="ps-head-text">
          <h2 class="ps-title">{{ title }}</h2>
          <p v-if="subtitle" class="ps-sub">{{ subtitle }}</p>
        </div>
        <button type="button" class="m3-icon-btn ps-close" aria-label="关闭" @click="emit('close')">
          <span class="ms">close</span>
        </button>
      </div>

      <div class="ps-list">
        <button
          v-for="item in platforms"
          :key="item.key"
          type="button"
          class="ps-card"
          :class="{ active: item.key === current, disabled: Boolean(item.disabled) }"
          :disabled="Boolean(item.disabled)"
          @click="onPick(item)"
        >
          <span class="ps-icon" :style="item.color ? { '--c': item.color } : undefined">
            <slot name="icon" :item="item" :active="item.key === current">
              <BrandLogo v-if="item.logo" :variant="item.logo" :size="26" />
              <span v-else-if="item.icon" class="ms ps-glyph">{{ item.icon }}</span>
            </slot>
          </span>
          <span class="ps-meta">
            <slot name="meta" :item="item" :active="item.key === current">
              <span class="ps-name-row">
                <span class="ps-name">{{ item.name }}</span>
                <span v-if="item.key === current" class="ps-pill">{{ currentBadge }}</span>
                <span v-else-if="item.statusLabel" class="ps-pill muted">{{ item.statusLabel }}</span>
              </span>
              <span v-if="item.desc" class="ps-desc">{{ item.desc }}</span>
            </slot>
          </span>
          <span class="ms ps-arrow" :class="{ external: item.key !== current && !item.disabled }" aria-hidden="true">
            {{ item.disabled ? 'lock' : item.key === current ? 'check' : 'arrow_outward' }}
          </span>
        </button>
      </div>

      <div v-if="accountItem && accountItem.url" class="ps-account-wrap">
        <button
          type="button"
          class="ps-card ps-account-card"
          :class="{ active: accountItem.key && accountItem.key === current }"
          @click="onPick(accountItem, true)"
        >
          <span class="ps-icon ps-account-ico">
            <span class="ms ps-glyph">{{ accountItem.icon || 'manage_accounts' }}</span>
          </span>
          <span class="ps-meta">
            <span class="ps-name-row">
              <span class="ps-name">{{ accountItem.name || '账号中心' }}</span>
              <span v-if="accountItem.key && accountItem.key === current" class="ps-pill">{{ currentBadge }}</span>
            </span>
            <span v-if="accountItem.desc" class="ps-desc">{{ accountItem.desc }}</span>
          </span>
          <span class="ms ps-arrow external" aria-hidden="true">
            {{ accountItem.key && accountItem.key === current ? 'check' : 'arrow_outward' }}
          </span>
        </button>
      </div>

      <div v-if="footnote" class="ps-foot">
        <span>{{ footnote }}</span>
        <kbd class="ps-kbd">Esc</kbd>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<style scoped>
.ps-scrim {
  position: fixed;
  inset: 0;
  z-index: 900;
  background: var(--ss-scrim, rgba(12, 12, 14, 0.36));
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.ps-dialog {
  width: 100%;
  max-width: 468px;
  max-height: 90vh;
  overflow-y: auto;
  background: var(--ss-raised, var(--md-sys-color-surface, #ffffff));
  color: var(--md-sys-color-on-surface, var(--ink, #18181b));
  border: 1px solid var(--ss-line-strong, rgba(0, 0, 0, 0.14));
  border-radius: var(--ss-radius-xl, 18px);
  box-shadow: var(--ss-shadow-float);
  padding: 22px 22px 18px;
  font-family: var(--ss-font, system-ui, sans-serif);
}
.ps-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}
.ps-head-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ps-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.015em;
}
.ps-sub {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--md-sys-color-on-surface-variant, var(--muted, #6b6b70));
}
.ps-close {
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--md-sys-color-on-surface-variant, var(--muted, #6b6b70));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
  margin: -4px -6px 0 0;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.ps-close:hover {
  background: var(--ss-hover, rgba(0, 0, 0, 0.04));
  color: var(--md-sys-color-on-surface, var(--ink, #18181b));
}
.ps-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ps-card {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border-radius: var(--ss-radius-lg, 14px);
  border: 1px solid var(--ss-line, rgba(0, 0, 0, 0.08));
  background: var(--md-sys-color-surface-container-lowest, var(--bg, #ffffff));
  color: var(--md-sys-color-on-surface, var(--ink, #18181b));
  text-align: left;
  cursor: pointer;
  transition: background-color 0.16s var(--ss-ease, ease), border-color 0.16s var(--ss-ease, ease), transform 0.12s var(--ss-ease, ease);
}
.ps-card:hover {
  border-color: var(--ss-line-strong, rgba(0, 0, 0, 0.15));
  background: var(--md-sys-color-surface-container, var(--surface-high, #f4f4f5));
}
.ps-card:active {
  transform: scale(0.99);
}
.ps-card:focus-visible {
  outline: 2px solid var(--md-sys-color-primary, var(--ink, #18181b));
  outline-offset: -2px;
}
.ps-card.active {
  border-color: var(--ss-line-strong, rgba(0, 0, 0, 0.15));
  background: var(--md-sys-color-surface-container, var(--surface-high, #f4f4f5));
}
.ps-card.disabled {
  opacity: 0.56;
  cursor: not-allowed;
}
.ps-card.disabled:hover {
  border-color: var(--ss-line, rgba(0, 0, 0, 0.08));
  background: var(--md-sys-color-surface-container-lowest, var(--bg, #ffffff));
}
.ps-card.disabled:active {
  transform: none;
}
.ps-account-wrap {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--ss-line, rgba(0, 0, 0, 0.08));
}
.ps-account-card {
  padding: 10px 14px;
}
.ps-account-ico {
  width: 36px;
  height: 36px;
}
.ps-pill.muted {
  background: var(--md-sys-color-surface-container-high, #e4e4e7);
  color: var(--md-sys-color-on-surface-variant, #6b6b70);
}
.ps-icon {
  width: 42px;
  height: 42px;
  border-radius: var(--ss-radius-md, 10px);
  border: 1px solid var(--ss-line, rgba(0, 0, 0, 0.08));
  background: var(--md-sys-color-surface, var(--bg, #ffffff));
  color: var(--c, currentColor);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ps-glyph {
  font-size: 20px;
}
.ps-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ps-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ps-name {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
}
.ps-desc {
  font-size: 12.5px;
  line-height: 1.38;
  color: var(--md-sys-color-on-surface-variant, var(--muted, #6b6b70));
}
.ps-pill {
  height: 19px;
  padding: 0 7px;
  border-radius: var(--ss-radius-pill, 9999px);
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  background: var(--md-sys-color-primary, var(--ink, #18181b));
  color: var(--md-sys-color-on-primary, var(--bg, #ffffff));
  display: inline-flex;
  align-items: center;
  flex: none;
}
.ps-arrow {
  font-size: 18px;
  flex: none;
  color: var(--md-sys-color-on-surface-faint, var(--faint, #9a9aa0));
  transition: color 0.16s var(--ss-ease, ease), transform 0.16s var(--ss-ease-out, ease);
}
.ps-card.active .ps-arrow,
.ps-card:hover .ps-arrow {
  color: var(--md-sys-color-on-surface, var(--ink, #18181b));
}
.ps-card:hover .ps-arrow.external {
  transform: translate(2px, -2px);
}
.ps-foot {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--ss-line, rgba(0, 0, 0, 0.08));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: var(--md-sys-color-on-surface-faint, var(--faint, #9a9aa0));
}
.ps-kbd {
  font-family: var(--ss-mono, ui-monospace, monospace);
  font-size: 11px;
  line-height: 1;
  padding: 3px 6px;
  border-radius: var(--ss-radius-sm, 6px);
  border: 1px solid var(--ss-line-strong, rgba(0, 0, 0, 0.15));
  background: var(--md-sys-color-surface-container-low, var(--surface, #fafafa));
  color: var(--md-sys-color-on-surface-variant, var(--muted, #6b6b70));
}
@media (max-width: 640px) {
  .ps-scrim {
    align-items: flex-end;
    padding: 0;
  }
  .ps-dialog {
    max-width: 100%;
    max-height: 92dvh;
    border-radius: 20px 20px 0 0;
    padding: 18px 16px calc(20px + env(safe-area-inset-bottom));
  }
  .ps-kbd {
    display: none;
  }
}
</style>
