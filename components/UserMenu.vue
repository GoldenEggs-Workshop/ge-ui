<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Avatar from './Avatar.vue'
import { registerActivePopover, unregisterActivePopover } from '../utils/floatingPopover.js'
import { useLocale } from '../utils/locale.js'
import { sanitizeHref } from '../utils/url.js'

const props = defineProps({
  user: { type: Object, required: true },
  accountUrl: { type: String, default: '' },
  accountLabel: { type: String, default: '' },
  accountExternal: { type: Boolean, default: true },
  appendReturnTo: { type: Boolean, default: false },
  items: { type: Array, default: () => [] },
  showLogout: { type: Boolean, default: true },
  logoutLabel: { type: String, default: '' },
  compact: { type: Boolean, default: false },
})

const emit = defineEmits(['logout', 'select', 'open-change'])
const locale = useLocale()

const open = ref(false)
const root = ref(null)
const panelRef = ref(null)
const currentHref = ref('')

const resolvedAccountLabel = computed(() => props.accountLabel || locale.value.shell.accountCenter)
const resolvedLogoutLabel = computed(() => props.logoutLabel || locale.value.shell.logout)

const resolvedAccountHref = computed(() => {
  const base = sanitizeHref(String(props.accountUrl || ''))
  if (!base) return ''
  if (!props.appendReturnTo || !currentHref.value) return base
  try {
    const u = new URL(base, currentHref.value)
    if (!u.searchParams.has('return_to')) {
      u.searchParams.set('return_to', currentHref.value)
    }
    return sanitizeHref(u.toString())
  } catch {
    return base
  }
})

const normalizedItems = computed(() =>
  (props.items || []).map((item) => ({
    raw: item,
    safeHref: item?.href ? sanitizeHref(String(item.href)) : '',
  })),
)

const hasPrimaryItems = computed(() => Boolean(resolvedAccountHref.value) || normalizedItems.value.length > 0)

function close() {
  setOpen(false)
}

function setOpen(next) {
  if (next && typeof window !== 'undefined') {
    currentHref.value = window.location.href
  }
  if (open.value === next) return
  if (next) {
    registerActivePopover(close, () => panelRef.value)
  } else {
    unregisterActivePopover(close)
  }
  open.value = next
  emit('open-change', next)
}

function toggle() {
  setOpen(!open.value)
}

function onPickItem(item) {
  setOpen(false)
  emit('select', item)
}

function onLogout() {
  setOpen(false)
  emit('logout')
}

function onDocClick(e) {
  if (open.value && root.value && !root.value.contains(e.target)) {
    setOpen(false)
  }
}

function onKey(e) {
  if (e.key === 'Escape' && open.value) {
    e.preventDefault()
    e.stopPropagation()
    setOpen(false)
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') currentHref.value = window.location.href
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  unregisterActivePopover(close)
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})

defineExpose({ close, open: () => setOpen(true) })
</script>

<template>
  <div ref="root" class="ge-um">
    <button
      type="button"
      class="ge-um-trigger"
      :class="{ active: open, compact }"
      aria-haspopup="menu"
      :aria-expanded="open"
      :title="user.name || resolvedAccountLabel"
      :aria-label="user.name || resolvedAccountLabel"
      @click="toggle"
    >
      <Avatar :src="user.avatar" :name="user.name" :size="26" />
      <span v-if="!compact" class="ge-um-meta">
        <span class="ge-um-name">{{ user.name }}</span>
        <span v-if="user.roleLabel" class="ge-um-role">{{ user.roleLabel }}</span>
      </span>
      <span class="ms ge-um-caret" :class="{ open }" aria-hidden="true">expand_more</span>
    </button>

    <Transition name="ge-um-pop">
      <div v-if="open" ref="panelRef" class="ge-um-panel" role="menu" :aria-label="resolvedAccountLabel">
        <div class="ge-um-head">
          <Avatar :src="user.avatar" :name="user.name" :size="32" />
          <div class="ge-um-head-text">
            <div class="ge-um-head-name">{{ user.name || resolvedAccountLabel }}</div>
            <div v-if="user.roleLabel || user.subtitle" class="ge-um-head-sub">
              {{ user.subtitle || user.roleLabel }}
            </div>
          </div>
        </div>

        <div v-if="hasPrimaryItems" class="ge-um-group">
          <a
            v-if="resolvedAccountHref"
            :href="resolvedAccountHref"
            :target="accountExternal ? '_blank' : undefined"
            :rel="accountExternal ? 'noopener noreferrer' : undefined"
            class="ge-um-item"
            role="menuitem"
            @click="setOpen(false)"
          >
            <span class="ms sm ge-um-ico" aria-hidden="true">manage_accounts</span>
            <span class="ge-um-lbl">{{ resolvedAccountLabel }}</span>
            <span v-if="accountExternal" class="ms sm ge-um-ext" aria-hidden="true">arrow_outward</span>
          </a>

          <component
            :is="entry.safeHref ? 'a' : 'button'"
            v-for="entry in normalizedItems"
            :key="entry.raw.key || entry.raw.label"
            :href="entry.safeHref || undefined"
            :target="entry.safeHref && entry.raw.external ? '_blank' : undefined"
            :rel="entry.safeHref && entry.raw.external ? 'noopener noreferrer' : undefined"
            :type="entry.safeHref ? undefined : 'button'"
            class="ge-um-item"
            :class="{ danger: Boolean(entry.raw.danger) }"
            role="menuitem"
            @click="onPickItem(entry.raw)"
          >
            <span v-if="entry.raw.icon" class="ms sm ge-um-ico" aria-hidden="true">{{ entry.raw.icon }}</span>
            <span class="ge-um-lbl">{{ entry.raw.label }}</span>
            <span v-if="entry.safeHref && entry.raw.external" class="ms sm ge-um-ext" aria-hidden="true">arrow_outward</span>
          </component>
        </div>

        <div v-if="showLogout" class="ge-um-group ge-um-foot">
          <button type="button" class="ge-um-item danger" role="menuitem" @click="onLogout">
            <span class="ms sm ge-um-ico" aria-hidden="true">logout</span>
            <span class="ge-um-lbl">{{ resolvedLogoutLabel }}</span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.ge-um {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex: none;
}

.ge-um-trigger {
  height: 34px;
  padding: 0 8px 0 4px;
  border-radius: var(--ge-radius-pill);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface);
  color: var(--ge-fg);
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  cursor: pointer;
  flex: none;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.ge-um-trigger.compact {
  padding: 0 6px 0 4px;
  gap: 4px;
}

.ge-um-trigger:hover,
.ge-um-trigger.active {
  border-color: var(--ge-border-strong);
  background: var(--ge-surface-high);
}

.ge-um-trigger:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: 2px;
}

.ge-um-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ge-um-name {
  font-weight: 500;
  max-width: 112px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ge-um-role {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: var(--ge-radius-pill);
  background: var(--ge-surface-highest);
  color: var(--ge-fg-muted);
}

.ge-um-caret {
  font-size: 17px;
  width: 17px;
  height: 17px;
  color: var(--ge-fg-faint);
  transition: transform 0.16s var(--ge-ease);
}

.ge-um-caret.open {
  transform: rotate(180deg);
}

.ge-um-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 120;
  min-width: 224px;
  max-width: min(280px, calc(100vw - 24px));
  padding: 6px;
  border-radius: var(--ge-radius-lg);
  border: 1px solid var(--ge-border-strong);
  background: var(--ge-surface-raised);
  box-shadow: var(--ge-shadow-float);
  transform-origin: top right;
}

.ge-um-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 10px;
  border-bottom: 1px solid var(--ge-border);
}

.ge-um-head-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ge-um-head-name {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ge-fg);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ge-um-head-sub {
  font-size: 11.5px;
  color: var(--ge-fg-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ge-um-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px 0;
}

.ge-um-foot {
  border-top: 1px solid var(--ge-border);
  padding-bottom: 0;
}

.ge-um-item {
  width: 100%;
  min-height: 36px;
  padding: 0 10px;
  border: none;
  border-radius: var(--ge-radius-md);
  background: transparent;
  color: var(--ge-fg);
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.ge-um-item:hover {
  background: var(--ge-hover);
}

.ge-um-item.danger {
  color: var(--ge-error);
}

.ge-um-item.danger:hover {
  background: var(--ge-error-soft);
}

.ge-um-ico {
  color: var(--ge-fg-muted);
}

.ge-um-item.danger .ge-um-ico {
  color: currentColor;
}

.ge-um-lbl {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ge-um-ext {
  font-size: 15px;
  color: var(--ge-fg-faint);
}

.ge-um-pop-enter-active,
.ge-um-pop-leave-active {
  transition: opacity 0.14s ease, transform 0.14s var(--ge-ease);
}

.ge-um-pop-enter-from,
.ge-um-pop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.97);
}

@media (max-width: 768px) {
  .ge-um-trigger {
    padding: 3px;
    gap: 0;
  }
  .ge-um-meta,
  .ge-um-caret {
    display: none;
  }
}
</style>
