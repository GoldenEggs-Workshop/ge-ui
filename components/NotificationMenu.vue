<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { registerActivePopover, unregisterActivePopover } from '../utils/floatingPopover.js'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  items: { type: Array, default: () => [] },
  unread: { type: Number, default: 0 },
  tabs: { type: Array, default: () => [] },
  activeTab: { type: String, default: '' },
  hasUnread: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  title: { type: String, default: '' },
  triggerLabel: { type: String, default: '' },
  emptyText: { type: String, default: '' },
  browserSupported: { type: Boolean, default: false },
  browserPermission: { type: String, default: 'unsupported' },
  browserPromptText: { type: String, default: '' },
  browserBlockedText: { type: String, default: '' },
})

const emit = defineEmits([
  'update:activeTab',
  'select',
  'mark-read',
  'mark-all',
  'enable-browser',
  'open-change',
])

const locale = useLocale()

const resolvedTitle = computed(() => props.title || locale.value.notifications.title)
const resolvedTriggerLabel = computed(() => props.triggerLabel || locale.value.notifications.triggerLabel)
const resolvedEmptyText = computed(() => props.emptyText || locale.value.notifications.empty)
const resolvedBrowserPrompt = computed(() => props.browserPromptText || locale.value.notifications.browserPrompt)
const resolvedBrowserBlocked = computed(() => props.browserBlockedText || locale.value.notifications.browserBlocked)
const isEn = computed(() => locale.value.code === 'en-US')

const open = ref(false)
const root = ref(null)
const panelRef = ref(null)
const panelStyle = ref({})

function updatePanelPosition() {
  if (!open.value || !root.value || typeof window === 'undefined') return
  const rect = root.value.getBoundingClientRect()
  const vw = window.innerWidth
  if (vw <= 720) {
    panelStyle.value = {
      top: `${Math.max(52, Math.round(rect.bottom + 8))}px`,
      left: '12px',
      right: '12px',
      width: 'auto',
    }
    return
  }
  const right = Math.max(12, Math.round(vw - rect.right))
  panelStyle.value = {
    top: `${Math.round(rect.bottom + 8)}px`,
    right: `${right}px`,
  }
}

function close() {
  setOpen(false)
}

function setOpen(next) {
  if (open.value === next) return
  if (next) {
    registerActivePopover(close, () => panelRef.value)
  } else {
    unregisterActivePopover(close)
  }
  open.value = next
  emit('open-change', next)
  if (next) nextTick(updatePanelPosition)
}

function toggle() {
  setOpen(!open.value)
}

function onSelectItem(item) {
  setOpen(false)
  emit('select', item)
}

function onDocClick(e) {
  if (!open.value) return
  if (root.value?.contains(e.target) || panelRef.value?.contains(e.target)) return
  setOpen(false)
}

function onKey(e) {
  if (e.key === 'Escape' && open.value) {
    e.stopPropagation()
    setOpen(false)
  }
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
  window.addEventListener('resize', updatePanelPosition)
  window.addEventListener('scroll', updatePanelPosition, true)
})

onBeforeUnmount(() => {
  unregisterActivePopover(close)
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', updatePanelPosition)
  window.removeEventListener('scroll', updatePanelPosition, true)
})

defineExpose({ close, open: () => setOpen(true) })
</script>

<template>
  <div ref="root" class="ge-notif">
    <button
      type="button"
      class="ge-btn outlined sm ge-notif-trigger"
      :class="{ active: open }"
      :aria-expanded="open"
      :title="resolvedTitle"
      :aria-label="resolvedTitle"
      @click="toggle"
    >
      <span class="ms ge-notif-ico" :class="{ fill: open }" aria-hidden="true">notifications</span>
      <span class="ge-notif-lbl">{{ resolvedTriggerLabel }}</span>
      <span v-if="unread > 0" class="ge-notif-count ge-mono-num">{{ unread > 99 ? '99+' : unread }}</span>
    </button>

    <Teleport to="body">
      <Transition name="ge-notif-pop">
        <div
          v-if="open"
          ref="panelRef"
          class="ge-notif-panel"
          :style="panelStyle"
          role="dialog"
          :aria-label="resolvedTitle"
        >
          <header class="ge-notif-head">
            <div class="ge-notif-head-l">
              <h2>{{ resolvedTitle }}</h2>
              <span v-if="unread > 0" class="ge-notif-total ge-mono-num">
                {{ isEn ? `${unread} unread` : `${unread} 条未读` }}
              </span>
            </div>
            <button
              v-if="!readonly && hasUnread"
              type="button"
              class="ge-btn text sm"
              :disabled="busy"
              @click="emit('mark-all')"
            >
              {{ locale.notifications.markAll }}
            </button>
          </header>

          <div v-if="tabs.length" class="ge-notif-tabs" role="tablist" :aria-label="locale.filter.groupLabel">
            <button
              v-for="t in tabs"
              :key="t.key"
              type="button"
              role="tab"
              class="ge-notif-tab"
              :class="{ active: activeTab === t.key }"
              :aria-selected="activeTab === t.key"
              @click="emit('update:activeTab', t.key)"
            >
              <span>{{ t.label }}</span>
              <span v-if="t.count > 0" class="ge-notif-tab-n ge-mono-num">{{ t.count > 99 ? '99+' : t.count }}</span>
              <span v-else-if="t.quietCount > 0" class="ge-notif-tab-q ge-mono-num">{{ t.quietCount > 99 ? '99+' : t.quietCount }}</span>
            </button>
          </div>

          <div v-if="browserSupported && browserPermission !== 'granted'" class="ge-notif-browser">
            <template v-if="browserPermission === 'default'">
              <span>{{ resolvedBrowserPrompt }}</span>
              <button type="button" class="ge-btn tonal sm" @click="emit('enable-browser')">
                {{ isEn ? 'Enable' : '开启' }}
              </button>
            </template>
            <span v-else>{{ resolvedBrowserBlocked }}</span>
          </div>

          <div class="ge-notif-list">
            <div
              v-for="item in items"
              :key="item.key"
              class="ge-notif-row"
              :class="{ unread: item.unread }"
            >
              <button type="button" class="ge-notif-item" @click="onSelectItem(item)">
                <div class="ge-notif-item-head">
                  <span v-if="item.unread" class="ge-notif-dot" aria-hidden="true" />
                  <span v-if="item.actionTag" class="ge-notif-tag" :class="item.actionTone || 'action'">{{ item.actionTag }}</span>
                  <span v-if="item.sourceTag" class="ge-notif-tag source" :class="item.sourceTone || ''">
                    {{ item.sourceTag }}
                  </span>
                  <strong class="ge-notif-item-title">{{ item.title }}</strong>
                  <span v-if="item.external" class="ms ge-notif-ext" aria-hidden="true">arrow_outward</span>
                </div>
                <p v-if="item.body" class="ge-notif-item-body">{{ item.body }}</p>
                <span v-if="item.timeLabel" class="ge-notif-item-time ge-mono-num">{{ item.timeLabel }}</span>
              </button>
              <button
                v-if="!readonly && item.unread"
                type="button"
                class="ge-notif-read-btn"
                :disabled="busy"
                @click.stop="emit('mark-read', item)"
              >
                {{ isEn ? 'Read' : '已读' }}
              </button>
            </div>

            <div v-if="!items.length" class="ge-notif-empty">
              <span class="ms ge-notif-empty-ico" aria-hidden="true">notifications_none</span>
              <span>{{ resolvedEmptyText }}</span>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.ge-notif {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex: none;
}
.ge-notif-trigger {
  height: 32px;
  padding: 0 11px;
  gap: 5px;
}
.ge-notif-trigger.active {
  background: var(--ge-surface-high);
  border-color: var(--ge-fg);
}
.ge-notif-ico {
  font-size: 16px;
  width: 16px;
  height: 16px;
  color: var(--ge-fg-muted);
}
.ge-notif-trigger:hover .ge-notif-ico,
.ge-notif-trigger.active .ge-notif-ico {
  color: var(--ge-fg);
}
.ge-notif-count {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: var(--ge-radius-pill);
  background: var(--ge-error);
  color: var(--ge-on-alert);
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ge-notif-panel {
  position: fixed;
  right: 16px;
  top: 60px;
  z-index: 80;
  width: min(396px, calc(100vw - 24px));
  max-height: min(560px, calc(100dvh - 88px - env(safe-area-inset-bottom)));
  display: flex;
  flex-direction: column;
  background: var(--ge-surface-raised);
  border: 1px solid var(--ge-border-strong);
  border-radius: var(--ge-radius-lg);
  box-shadow: var(--ge-shadow-float);
  overflow: hidden;
  transform-origin: top right;
}
.ge-notif-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--ge-border);
}
.ge-notif-head-l {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.ge-notif-head-l h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--ge-fg);
}
.ge-notif-total {
  font-size: 11.5px;
  color: var(--ge-fg-faint);
}
.ge-notif-tabs {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 4px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--ge-border);
  background: var(--ge-surface);
  flex: none;
}
.ge-notif-tab {
  height: 28px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: var(--ge-radius-sm);
  background: transparent;
  color: var(--ge-fg-muted);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}
.ge-notif-tab:hover:not(.active) {
  color: var(--ge-fg);
  background: var(--ge-hover);
}
.ge-notif-tab.active,
.ge-notif-tab.active:hover {
  background: var(--ge-surface-raised);
  color: var(--ge-fg);
  border-color: var(--ge-border-strong);
  box-shadow: var(--ge-shadow-card);
  font-weight: 600;
}
.ge-notif-tab-n {
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: var(--ge-radius-pill);
  background: var(--ge-error);
  color: var(--ge-on-alert);
  font-size: 10px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ge-notif-tab-q {
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: var(--ge-radius-pill);
  background: var(--ge-surface-high);
  color: var(--ge-fg-muted);
  font-size: 10px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ge-notif-browser {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--ge-border);
  font-size: 12px;
  color: var(--ge-fg-muted);
}
.ge-notif-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}
.ge-notif-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 11px 14px;
  border-bottom: 1px solid var(--ge-border);
}
.ge-notif-row:last-child {
  border-bottom: none;
}
.ge-notif-row.unread {
  background: var(--ge-surface-low);
}
.ge-notif-item {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ge-notif-item-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.ge-notif-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ge-primary);
  flex: none;
}
.ge-notif-tag {
  height: 18px;
  padding: 0 6px;
  border-radius: var(--ge-radius-pill);
  font-size: 10.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
}
.ge-notif-tag.action {
  background: var(--ge-error-soft);
  color: var(--ge-error);
}
.ge-notif-tag.warning {
  background: var(--ge-warning-soft);
  color: var(--ge-warning);
}
.ge-notif-tag.resolved {
  background: var(--ge-surface-high);
  color: var(--ge-fg-muted);
}
.ge-notif-tag.source {
  border: 1px solid var(--ge-border-strong);
  color: var(--ge-fg-muted);
}
.ge-notif-tag.source.info {
  border-color: color-mix(in srgb, var(--ge-info) 35%, transparent);
  color: var(--ge-info);
}
.ge-notif-item-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--ge-fg);
}
.ge-notif-ext {
  font-size: 14px;
  width: 14px;
  height: 14px;
  color: var(--ge-fg-faint);
}
.ge-notif-item-body {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--ge-fg-muted);
  white-space: pre-line;
}
.ge-notif-item-time {
  font-size: 11px;
  color: var(--ge-fg-faint);
}
.ge-notif-read-btn {
  flex: none;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--ge-border-strong);
  border-radius: var(--ge-radius-sm);
  background: var(--ge-bg);
  color: var(--ge-fg-muted);
  font-size: 11px;
  cursor: pointer;
}
.ge-notif-read-btn:hover:not(:disabled) {
  color: var(--ge-fg);
  border-color: var(--ge-fg);
}
.ge-notif-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 20px;
  font-size: 12.5px;
  color: var(--ge-fg-faint);
}
.ge-notif-empty-ico {
  font-size: 26px;
  width: 26px;
  height: 26px;
  color: var(--ge-fg-faint);
}

.ge-notif-pop-enter-active {
  transition: opacity 0.15s var(--ge-ease-out), transform 0.18s var(--ge-ease-out);
}
.ge-notif-pop-leave-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}
.ge-notif-pop-enter-from,
.ge-notif-pop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}

@media (max-width: 720px) {
  .ge-notif-lbl {
    display: none;
  }
  .ge-notif-trigger {
    padding: 0 9px;
  }
}
</style>
