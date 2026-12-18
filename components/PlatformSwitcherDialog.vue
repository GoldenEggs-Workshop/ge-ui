<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { backdropClose } from '../utils/backdropClose.js'
import { closeActivePopover } from '../utils/floatingPopover.js'
import { useLocale } from '../utils/locale.js'
import { focusFirstInContainer, pushModal } from '../utils/modalStack.js'
import BrandLogo from './BrandLogo.vue'

const props = defineProps({
  open: { type: Boolean, default: true },
  platforms: { type: Array, required: true },
  current: { type: String, default: '' },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  footnote: { type: String, default: '' },
  currentBadge: { type: String, default: '' },
  openInNewTab: { type: Boolean, default: false },
  accountItem: { type: Object, default: null },
})

const emit = defineEmits(['update:open', 'close', 'select'])
const locale = useLocale()
const vBackdropClose = backdropClose

const resolvedTitle = computed(() => props.title || locale.value.platformSwitcher.title)
const resolvedCurrentBadge = computed(() => props.currentBadge || locale.value.platformSwitcher.currentBadge)

function requestClose() {
  emit('update:open', false)
  emit('close')
}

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
    requestClose()
    return
  }
  const external = item.external ?? (defaultExternal !== null ? defaultExternal : props.openInNewTab)
  const targetUrl = resolveTargetUrl(item, false)
  if (external) {
    window.open(targetUrl, '_blank', 'noopener,noreferrer')
  } else {
    window.location.href = targetUrl
  }
  requestClose()
}

const dialogEl = ref(null)
const logoPlay = ref({})
let popModal = null

function triggerCardLogo(key) {
  logoPlay.value = { ...logoPlay.value, [key]: (logoPlay.value[key] || 0) + 1 }
}

function enterModal() {
  if (popModal) return
  closeActivePopover()
  popModal = pushModal({
    onEscape: requestClose,
    lockScroll: true,
    container: () => dialogEl.value,
    restoreFocus: true,
  })
  nextTick(() => {
    if (props.open && dialogEl.value) {
      focusFirstInContainer(dialogEl.value)
    }
  })
}

function leaveModal() {
  popModal?.()
  popModal = null
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) enterModal()
    else leaveModal()
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  leaveModal()
})
</script>

<template>
  <Teleport v-if="open" to="body">
    <div
      class="ge-scrim sheet-mobile ge-ps-scrim"
      v-backdrop-close="requestClose"
    >
      <div
        ref="dialogEl"
        tabindex="-1"
        class="ge-dialog ge-ps-dialog"
        data-ge-modal
        role="dialog"
        aria-modal="true"
        :aria-label="resolvedTitle"
      >
        <div class="ge-ps-head">
          <div class="ge-ps-head-text">
            <h2 class="ge-ps-title">{{ resolvedTitle }}</h2>
            <p v-if="subtitle" class="ge-ps-sub">{{ subtitle }}</p>
          </div>
          <button
            type="button"
            class="ge-icon-btn ge-ps-close"
            :aria-label="locale.common.close"
            @click="requestClose"
          >
            <span class="ms" aria-hidden="true">close</span>
          </button>
        </div>

        <div class="ge-ps-list ps-list">
          <button
            v-for="item in platforms"
            :key="item.key"
            type="button"
            class="ge-ps-card"
            :class="{ active: item.key === current, disabled: Boolean(item.disabled) }"
            :disabled="Boolean(item.disabled)"
            @mouseenter="!item.disabled && triggerCardLogo(item.key)"
            @click="onPick(item)"
          >
            <span class="ge-ps-icon" :style="item.color ? { '--ge-ps-c': item.color } : undefined">
              <slot name="icon" :item="item" :active="item.key === current">
                <BrandLogo v-if="item.logo" :variant="item.logo" :size="26" :play-trigger="logoPlay[item.key] || 0" />
                <span v-else-if="item.icon" class="ms ge-ps-glyph">{{ item.icon }}</span>
              </slot>
            </span>
            <span class="ge-ps-meta">
              <slot name="meta" :item="item" :active="item.key === current">
                <span class="ge-ps-name-row">
                  <span class="ge-ps-name">{{ item.name }}</span>
                  <span v-if="item.key === current" class="ge-ps-pill">{{ resolvedCurrentBadge }}</span>
                  <span v-else-if="item.statusLabel" class="ge-ps-pill muted">{{ item.statusLabel }}</span>
                </span>
                <span v-if="item.desc" class="ge-ps-desc">{{ item.desc }}</span>
              </slot>
            </span>
            <span
              class="ms ge-ps-arrow"
              :class="{ external: item.key !== current && !item.disabled }"
              aria-hidden="true"
            >
              {{ item.disabled ? 'lock' : item.key === current ? 'check' : 'arrow_outward' }}
            </span>
          </button>
        </div>

        <div v-if="accountItem && accountItem.url" class="ge-ps-account-wrap">
          <button
            type="button"
            class="ge-ps-card ge-ps-account-card"
            :class="{ active: accountItem.key && accountItem.key === current }"
            @mouseenter="triggerCardLogo('__account__')"
            @click="onPick(accountItem, true)"
          >
            <span class="ge-ps-icon ge-ps-account-ico">
              <BrandLogo v-if="accountItem.logo" :variant="accountItem.logo" :size="22" :play-trigger="logoPlay.__account__ || 0" />
              <span v-else class="ms ge-ps-glyph">{{ accountItem.icon || 'manage_accounts' }}</span>
            </span>
            <span class="ge-ps-meta">
              <span class="ge-ps-name-row">
                <span class="ge-ps-name">{{ accountItem.name || locale.shell.accountCenter }}</span>
                <span v-if="accountItem.key && accountItem.key === current" class="ge-ps-pill">
                  {{ resolvedCurrentBadge }}
                </span>
              </span>
              <span v-if="accountItem.desc" class="ge-ps-desc">{{ accountItem.desc }}</span>
            </span>
            <span class="ms ge-ps-arrow external" aria-hidden="true">
              {{ accountItem.key && accountItem.key === current ? 'check' : 'arrow_outward' }}
            </span>
          </button>
        </div>

        <div v-if="footnote" class="ge-ps-foot">
          <span>{{ footnote }}</span>
          <kbd class="ge-ps-kbd">Esc</kbd>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ge-ps-dialog {
  max-width: 468px;
  padding: 22px 22px 18px;
  color: var(--ge-fg);
  font-family: var(--ge-font-sans);
}
.ge-ps-dialog:focus {
  outline: none;
}
.ge-ps-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}
.ge-ps-head-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ge-ps-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.015em;
}
.ge-ps-sub {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--ge-fg-muted);
}
.ge-ps-close {
  width: 34px;
  height: 34px;
  margin: -4px -6px 0 0;
}
.ge-ps-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ge-ps-card {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border-radius: var(--ge-radius-lg);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-lowest);
  color: var(--ge-fg);
  text-align: left;
  cursor: pointer;
  transition: background-color 0.16s var(--ge-ease), border-color 0.16s var(--ge-ease),
    transform 0.12s var(--ge-ease);
}
.ge-ps-card:hover {
  border-color: var(--ge-border-strong);
  background: var(--ge-surface);
}
.ge-ps-card:active {
  transform: scale(0.99);
}
.ge-ps-card:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: -2px;
}
.ge-ps-card.active {
  border-color: var(--ge-border-strong);
  background: var(--ge-surface);
}
.ge-ps-card.disabled {
  opacity: 0.56;
  cursor: not-allowed;
}
.ge-ps-card.disabled:hover {
  border-color: var(--ge-border);
  background: var(--ge-surface-lowest);
}
.ge-ps-card.disabled:active {
  transform: none;
}
.ge-ps-account-wrap {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--ge-border);
}
.ge-ps-account-card {
  padding: 10px 14px;
}
.ge-ps-account-ico {
  width: 36px;
  height: 36px;
}
.ge-ps-pill.muted {
  background: var(--ge-surface-high);
  color: var(--ge-fg-muted);
}
.ge-ps-icon {
  width: 42px;
  height: 42px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-bg);
  color: var(--ge-ps-c, currentColor);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ge-ps-glyph {
  font-size: 20px;
}
.ge-ps-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ge-ps-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ge-ps-name {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
}
.ge-ps-desc {
  font-size: 12.5px;
  line-height: 1.38;
  color: var(--ge-fg-muted);
}
.ge-ps-pill {
  height: 19px;
  padding: 0 7px;
  border-radius: var(--ge-radius-pill);
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  background: var(--ge-primary);
  color: var(--ge-on-primary);
  display: inline-flex;
  align-items: center;
  flex: none;
}
.ge-ps-arrow {
  font-size: 18px;
  flex: none;
  color: var(--ge-fg-faint);
  transition: color 0.16s var(--ge-ease), transform 0.16s var(--ge-ease-out);
}
.ge-ps-card.active .ge-ps-arrow,
.ge-ps-card:hover .ge-ps-arrow {
  color: var(--ge-fg);
}
.ge-ps-card:hover .ge-ps-arrow.external {
  transform: translate(2px, -2px);
}
.ge-ps-foot {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--ge-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: var(--ge-fg-faint);
}
.ge-ps-kbd {
  font-family: var(--ge-font-mono);
  font-size: 11px;
  line-height: 1;
  padding: 3px 6px;
  border-radius: var(--ge-radius-sm);
  border: 1px solid var(--ge-border-strong);
  background: var(--ge-surface-low);
  color: var(--ge-fg-muted);
}
@media (max-width: 640px) {
  .ge-ps-dialog {
    padding: 18px 16px calc(20px + env(safe-area-inset-bottom));
  }
  .ge-ps-kbd {
    display: none;
  }
}
</style>
