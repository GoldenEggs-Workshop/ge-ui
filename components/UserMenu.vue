<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  user: { type: Object, required: true },
  accountUrl: { type: String, default: '' },
  accountLabel: { type: String, default: '账号与设置' },
  accountExternal: { type: Boolean, default: true },
  appendReturnTo: { type: Boolean, default: false },
  items: { type: Array, default: () => [] },
  showLogout: { type: Boolean, default: true },
  logoutLabel: { type: String, default: '退出登录' },
  compact: { type: Boolean, default: false },
})

const emit = defineEmits(['logout', 'select', 'open-change'])

const open = ref(false)
const root = ref(null)
const currentHref = ref('')

const initial = computed(() => String(props.user?.name || '?').trim().slice(0, 1) || '?')

const resolvedAccountHref = computed(() => {
  const base = String(props.accountUrl || '').trim()
  if (!base) return ''
  if (!props.appendReturnTo || !currentHref.value) return base
  try {
    const u = new URL(base, currentHref.value)
    if (!u.searchParams.has('return_to')) {
      u.searchParams.set('return_to', currentHref.value)
    }
    return u.toString()
  } catch {
    return base
  }
})

const hasPrimaryItems = computed(() => Boolean(resolvedAccountHref.value) || props.items.length > 0)

function setOpen(next) {
  if (next && typeof window !== 'undefined') {
    currentHref.value = window.location.href
  }
  if (open.value === next) return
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
    setOpen(false)
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') currentHref.value = window.location.href
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})

defineExpose({ close: () => setOpen(false), open: () => setOpen(true) })
</script>

<template>
  <div ref="root" class="ge-um">
    <button
      type="button"
      class="ge-um-trigger"
      :class="{ active: open, compact }"
      aria-haspopup="menu"
      :aria-expanded="open"
      :title="user.name || '账号菜单'"
      :aria-label="user.name ? `${user.name} 账号菜单` : '账号菜单'"
      @click="toggle"
    >
      <img v-if="user.avatar" :src="user.avatar" referrerpolicy="no-referrer" alt="" class="ge-um-ava" />
      <span v-else class="ge-um-ava ph">{{ initial }}</span>
      <span v-if="!compact" class="ge-um-meta">
        <span class="ge-um-name">{{ user.name }}</span>
        <span v-if="user.roleLabel" class="ge-um-role">{{ user.roleLabel }}</span>
      </span>
      <span class="ms ge-um-caret" :class="{ open }" aria-hidden="true">expand_more</span>
    </button>

    <Transition name="ge-um-pop">
      <div v-if="open" class="ge-um-panel" role="menu" aria-label="账号菜单">
        <div class="ge-um-head">
          <img v-if="user.avatar" :src="user.avatar" referrerpolicy="no-referrer" alt="" class="ge-um-head-ava" />
          <span v-else class="ge-um-head-ava ph">{{ initial }}</span>
          <div class="ge-um-head-text">
            <div class="ge-um-head-name">{{ user.name || '已登录' }}</div>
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
            <span class="ge-um-lbl">{{ accountLabel }}</span>
            <span v-if="accountExternal" class="ms sm ge-um-ext" aria-hidden="true">arrow_outward</span>
          </a>

          <component
            :is="item.href ? 'a' : 'button'"
            v-for="item in items"
            :key="item.key || item.label"
            :href="item.href || undefined"
            :target="item.href && item.external ? '_blank' : undefined"
            :rel="item.href && item.external ? 'noopener noreferrer' : undefined"
            :type="item.href ? undefined : 'button'"
            class="ge-um-item"
            :class="{ danger: Boolean(item.danger) }"
            role="menuitem"
            @click="onPickItem(item)"
          >
            <span v-if="item.icon" class="ms sm ge-um-ico" aria-hidden="true">{{ item.icon }}</span>
            <span class="ge-um-lbl">{{ item.label }}</span>
            <span v-if="item.href && item.external" class="ms sm ge-um-ext" aria-hidden="true">arrow_outward</span>
          </component>
        </div>

        <div v-if="showLogout" class="ge-um-group ge-um-foot">
          <button type="button" class="ge-um-item danger" role="menuitem" @click="onLogout">
            <span class="ms sm ge-um-ico" aria-hidden="true">logout</span>
            <span class="ge-um-lbl">{{ logoutLabel }}</span>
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
  border-radius: var(--ss-radius-pill);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container);
  color: var(--md-sys-color-on-surface);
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
  border-color: var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-high);
}

.ge-um-ava {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
}

.ge-um-ava.ph,
.ge-um-head-ava.ph {
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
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
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-highest);
  color: var(--md-sys-color-on-surface-variant);
}

.ge-um-caret {
  font-size: 17px;
  width: 17px;
  height: 17px;
  color: var(--md-sys-color-on-surface-faint);
  transition: transform 0.16s var(--ss-ease);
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
  border-radius: 14px;
  border: 1px solid var(--ss-line-strong);
  background: var(--ss-raised);
  box-shadow: var(--ss-shadow-float);
  transform-origin: top right;
}

.ge-um-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 10px;
  border-bottom: 1px solid var(--ss-line);
}

.ge-um-head-ava {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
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
  color: var(--md-sys-color-on-surface);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ge-um-head-sub {
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-variant);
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
  border-top: 1px solid var(--ss-line);
  padding-bottom: 0;
}

.ge-um-item {
  width: 100%;
  min-height: 36px;
  padding: 0 10px;
  border: none;
  border-radius: var(--ss-radius-md);
  background: transparent;
  color: var(--md-sys-color-on-surface);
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
  background: var(--ss-hover);
}

.ge-um-item.danger {
  color: var(--md-sys-color-error);
}

.ge-um-item.danger:hover {
  background: var(--md-sys-color-error-soft);
}

.ge-um-ico {
  color: var(--md-sys-color-on-surface-variant);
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
  color: var(--md-sys-color-on-surface-faint);
}

.ge-um-pop-enter-active,
.ge-um-pop-leave-active {
  transition: opacity 0.14s ease, transform 0.14s var(--ss-ease);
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
