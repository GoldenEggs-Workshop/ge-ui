<script setup>
import { computed, getCurrentInstance, ref } from 'vue'
import BrandLogo from './BrandLogo.vue'
import UserMenu from './UserMenu.vue'
import { readSharedPref, writeSharedPref } from '../utils/prefs.js'

const props = defineProps({
  appName: { type: String, required: true },
  logo: { type: String, default: 'grid' },
  title: { type: String, default: '' },
  breadcrumbs: { type: Array, default: null },
  homeHref: { type: String, default: '' },
  navItems: { type: Array, default: () => [] },
  footerItems: { type: Array, default: () => [] },
  mobileNavItems: { type: Array, default: null },
  activeKey: { type: String, default: '' },
  primaryAction: { type: Object, default: null },
  user: { type: Object, default: null },
  accountUrl: { type: String, default: '' },
  accountLabel: { type: String, default: '账号与设置' },
  userMenuItems: { type: Array, default: () => [] },
  theme: { type: String, default: 'light' },
  showThemeToggle: { type: Boolean, default: true },
  showBrandSwitcher: { type: Boolean, default: true },
  showLogout: { type: Boolean, default: true },
  showSearch: { type: Boolean, default: false },
  searchLabel: { type: String, default: '搜索' },
  searchShortcut: { type: String, default: '⌘K' },
  collapsed: { type: Boolean, default: null },
  defaultCollapsed: { type: Boolean, default: true },
  collapseStorageKey: { type: String, default: 'ge-ui-sidebar-v2' },
  collapseCookieName: { type: String, default: 'ge_sidebar' },
  cookieDomain: { type: String, default: '' },
  maxWidth: { type: String, default: '1360px' },
  padded: { type: Boolean, default: true },
})

const emit = defineEmits([
  'navigate',
  'footer-click',
  'switch-platform',
  'go-home',
  'breadcrumb-click',
  'primary-action',
  'search',
  'toggle-theme',
  'logout',
  'user-click',
  'user-menu-select',
  'update:collapsed',
])

const instance = getCurrentInstance()

function hasListener(...names) {
  const vprops = instance?.vnode?.props
  if (!vprops) return false
  return names.some((name) => typeof vprops[name] === 'function' || Array.isArray(vprops[name]))
}

function isModifiedClick(event) {
  return Boolean(event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0))
}

function readCollapsed() {
  const stored = readSharedPref(props.collapseStorageKey, props.collapseCookieName)
  if (stored === '1') return true
  if (stored === '0') return false
  return props.defaultCollapsed
}

const internalCollapsed = ref(readCollapsed())
const isCollapsed = computed(() => (props.collapsed === null ? internalCollapsed.value : props.collapsed))
const contentEl = ref(null)

function toggleCollapsed() {
  const next = !isCollapsed.value
  internalCollapsed.value = next
  writeSharedPref(props.collapseStorageKey, next ? '1' : '0', {
    cookieName: props.collapseCookieName,
    cookieDomain: props.cookieDomain,
  })
  emit('update:collapsed', next)
}

const primaryNav = computed(() => props.navItems.filter((item) => item && item.section !== 'secondary'))
const secondaryNav = computed(() => props.navItems.filter((item) => item && item.section === 'secondary'))
const mobileNav = computed(() =>
  Array.isArray(props.mobileNavItems) ? props.mobileNavItems : primaryNav.value,
)

function isItemActive(item) {
  if (typeof item.active === 'boolean') return item.active
  return Boolean(props.activeKey && item.key === props.activeKey)
}

function onSelectNav(item, event) {
  if (!item.href) {
    event?.preventDefault?.()
  }
  emit('navigate', item)
}

function onSelectFooter(item, event) {
  if (!item.href) {
    event?.preventDefault?.()
  }
  emit('footer-click', item)
}

function formatBadge(badge) {
  if (badge === null || badge === undefined || badge === false || badge === '' || badge === 0) return ''
  if (typeof badge === 'number' && badge > 99) return '99+'
  return String(badge)
}

const userInitial = computed(() => String(props.user?.name || '?').trim().slice(0, 1) || '?')

const crumbItems = computed(() => {
  if (Array.isArray(props.breadcrumbs)) {
    return props.breadcrumbs
      .map((item) => (typeof item === 'string' ? { label: item } : item))
      .filter((item) => item && String(item.label || '').trim())
  }
  if (props.title && props.title !== props.appName) {
    return [{ label: props.title }]
  }
  return []
})

const resolvedHomeHref = computed(() => props.homeHref || primaryNav.value[0]?.href || '')
const homeInteractive = computed(() =>
  Boolean(resolvedHomeHref.value || hasListener('onGoHome', 'onGo-home') || primaryNav.value.length),
)

function onGoHome(event) {
  if (!homeInteractive.value) return
  if (resolvedHomeHref.value && isModifiedClick(event)) return
  if (hasListener('onGoHome', 'onGo-home')) {
    event?.preventDefault?.()
    emit('go-home', { href: resolvedHomeHref.value })
    return
  }
  if (!resolvedHomeHref.value && primaryNav.value[0]) {
    event?.preventDefault?.()
    emit('navigate', primaryNav.value[0])
  }
}

function isCrumbClickable(item, idx) {
  if (idx >= crumbItems.value.length - 1) return false
  return Boolean(item.href || item.key || typeof item.onClick === 'function')
}

function onSelectCrumb(item, event) {
  if (item.href && isModifiedClick(event)) return
  if (typeof item.onClick === 'function') {
    event?.preventDefault?.()
    item.onClick(item)
    emit('breadcrumb-click', item)
    return
  }
  if (hasListener('onBreadcrumbClick', 'onBreadcrumb-click')) {
    event?.preventDefault?.()
    emit('breadcrumb-click', item)
    return
  }
  if (!item.href) {
    event?.preventDefault?.()
    emit('breadcrumb-click', item)
  }
}

defineExpose({ stageEl: contentEl, contentEl })
</script>

<template>
  <div class="ge-shell" :class="{ 'is-collapsed': isCollapsed }">
    <!-- Desktop Collapsible Left Sidebar (fixed 44×40 icon axis: 0px X/Y jump on expand/collapse) -->
    <aside class="ge-sidebar" aria-label="主导航">
      <div class="ge-side-head">
        <button
          v-if="showBrandSwitcher"
          type="button"
          class="ge-brand-btn"
          :title="isCollapsed ? `${appName} · 切换平台` : '切换平台'"
          @click="emit('switch-platform')"
        >
          <span class="ge-slot-ico"><BrandLogo :variant="logo" :size="26" /></span>
          <span class="ge-brand-name">{{ appName }}</span>
          <span class="ms ge-brand-caret" aria-hidden="true">unfold_more</span>
        </button>
        <div v-else class="ge-brand-static" :title="appName">
          <span class="ge-slot-ico"><BrandLogo :variant="logo" :size="26" /></span>
          <span class="ge-brand-name">{{ appName }}</span>
        </div>
      </div>

      <div v-if="primaryAction || $slots['sidebar-action']" class="ge-side-action">
        <slot name="sidebar-action" :collapsed="isCollapsed">
          <button
            type="button"
            class="ge-primary-cta"
            :title="primaryAction.title || primaryAction.label"
            @click="emit('primary-action')"
          >
            <span class="ge-slot-ico"><span class="ms" aria-hidden="true">{{ primaryAction.icon || 'add' }}</span></span>
            <span class="ge-cta-label">{{ primaryAction.label }}</span>
          </button>
        </slot>
      </div>

      <nav class="ge-side-nav">
        <component
          :is="item.href ? 'a' : 'button'"
          v-for="item in primaryNav"
          :key="item.key"
          :href="item.href || undefined"
          :type="item.href ? undefined : 'button'"
          class="ge-nav-item"
          :class="{ active: isItemActive(item) }"
          :aria-current="isItemActive(item) ? 'page' : undefined"
          :title="isCollapsed ? item.label : undefined"
          @click="onSelectNav(item, $event)"
        >
          <span class="ge-slot-ico ge-nav-ico-wrap">
            <span class="ms ge-nav-ico" aria-hidden="true">{{ item.icon }}</span>
            <span v-if="isCollapsed && formatBadge(item.badge)" class="ge-nav-dot" />
          </span>
          <span class="ge-nav-label">{{ item.label }}</span>
          <span v-if="formatBadge(item.badge)" class="ge-nav-badge mono-num">{{ formatBadge(item.badge) }}</span>
        </component>

        <template v-if="secondaryNav.length">
          <div class="ge-side-divider" role="separator" />
          <component
            :is="item.href ? 'a' : 'button'"
            v-for="item in secondaryNav"
            :key="item.key"
            :href="item.href || undefined"
            :type="item.href ? undefined : 'button'"
            class="ge-nav-item"
            :class="{ active: isItemActive(item) }"
            :aria-current="isItemActive(item) ? 'page' : undefined"
            :title="isCollapsed ? item.label : undefined"
            @click="onSelectNav(item, $event)"
          >
            <span class="ge-slot-ico ge-nav-ico-wrap">
              <span class="ms ge-nav-ico" aria-hidden="true">{{ item.icon }}</span>
              <span v-if="isCollapsed && formatBadge(item.badge)" class="ge-nav-dot" />
            </span>
            <span class="ge-nav-label">{{ item.label }}</span>
            <span v-if="formatBadge(item.badge)" class="ge-nav-badge mono-num">{{ formatBadge(item.badge) }}</span>
          </component>
        </template>

        <slot name="sidebar-extra" :collapsed="isCollapsed" />
      </nav>

      <div class="ge-side-foot">
        <component
          :is="item.href ? 'a' : 'button'"
          v-for="item in footerItems"
          :key="item.key"
          :href="item.href || undefined"
          :type="item.href ? undefined : 'button'"
          class="ge-collapse-btn"
          :title="item.title || item.label"
          :aria-label="item.label"
          @click="onSelectFooter(item, $event)"
        >
          <span class="ge-slot-ico"><span class="ms" aria-hidden="true">{{ item.icon }}</span></span>
          <span class="ge-collapse-label">{{ item.label }}</span>
        </component>
        <slot name="sidebar-footer" :collapsed="isCollapsed" />
        <button
          type="button"
          class="ge-collapse-btn"
          :title="isCollapsed ? '展开侧栏' : '收起侧栏'"
          :aria-label="isCollapsed ? '展开侧栏' : '收起侧栏'"
          @click="toggleCollapsed"
        >
          <span class="ge-slot-ico"><span class="ms" aria-hidden="true">{{ isCollapsed ? 'left_panel_open' : 'left_panel_close' }}</span></span>
          <span class="ge-collapse-label">收起侧栏</span>
        </button>
      </div>
    </aside>

    <!-- Right Workspace Area -->
    <div class="ge-stage">
      <header class="ge-topbar">
        <div class="ge-tb-left">
          <button
            v-if="showBrandSwitcher"
            type="button"
            class="ge-mobile-brand"
            title="切换平台"
            @click="emit('switch-platform')"
          >
            <BrandLogo :variant="logo" :size="22" />
            <span class="ms ge-mobile-caret" aria-hidden="true">unfold_more</span>
          </button>
          <slot name="topbar-left">
            <nav class="ge-tb-crumbs" aria-label="面包屑导航">
              <component
                :is="resolvedHomeHref ? 'a' : homeInteractive ? 'button' : 'span'"
                :href="resolvedHomeHref || undefined"
                :type="!resolvedHomeHref && homeInteractive ? 'button' : undefined"
                class="ge-tb-app"
                :class="{ 'is-static': !homeInteractive, 'is-only': !crumbItems.length }"
                :title="homeInteractive ? `返回${appName}主页` : undefined"
                @click="onGoHome"
              >
                {{ appName }}
              </component>
              <template v-for="(crumb, idx) in crumbItems" :key="crumb.key || `${idx}:${crumb.label}`">
                <span class="ge-tb-sep" aria-hidden="true">/</span>
                <component
                  :is="crumb.href ? 'a' : 'button'"
                  v-if="isCrumbClickable(crumb, idx)"
                  :href="crumb.href || undefined"
                  :type="crumb.href ? undefined : 'button'"
                  class="ge-tb-crumb"
                  :title="crumb.label"
                  @click="onSelectCrumb(crumb, $event)"
                >
                  {{ crumb.label }}
                </component>
                <span v-else-if="idx < crumbItems.length - 1" class="ge-tb-crumb is-static" :title="crumb.label">
                  {{ crumb.label }}
                </span>
                <span v-else class="ge-tb-title" aria-current="page" :title="crumb.label">{{ crumb.label }}</span>
              </template>
            </nav>
          </slot>
        </div>

        <div class="ge-tb-right">
          <button
            v-if="showSearch"
            type="button"
            class="ge-tb-search"
            :title="`${searchLabel} (${searchShortcut})`"
            :aria-label="searchLabel"
            @click="emit('search')"
          >
            <span class="ms sm" aria-hidden="true">search</span>
            <span class="ge-tb-search-lbl">{{ searchLabel }}</span>
            <kbd class="ge-tb-search-kbd">{{ searchShortcut }}</kbd>
          </button>

          <slot name="topbar-actions" />

          <button
            v-if="showThemeToggle"
            type="button"
            class="m3-icon-btn"
            :title="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
            :aria-label="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
            @click="emit('toggle-theme')"
          >
            <span class="ms" aria-hidden="true">{{ theme === 'dark' ? 'light_mode' : 'dark_mode' }}</span>
          </button>

          <UserMenu
            v-if="user && (showLogout || accountUrl || userMenuItems.length)"
            :user="user"
            :account-url="accountUrl"
            :account-label="accountLabel"
            :items="userMenuItems"
            :show-logout="showLogout"
            @select="emit('user-menu-select', $event)"
            @logout="emit('logout')"
          />

          <button
            v-else-if="user"
            type="button"
            class="ge-user-chip"
            @click="emit('user-click')"
          >
            <img v-if="user.avatar" :src="user.avatar" referrerpolicy="no-referrer" alt="" class="ge-user-ava" />
            <span v-else class="ge-user-ava ph">{{ userInitial }}</span>
            <span class="ge-user-meta">
              <span class="ge-user-name">{{ user.name }}</span>
              <span v-if="user.roleLabel" class="ge-user-role">{{ user.roleLabel }}</span>
            </span>
          </button>
        </div>
      </header>

      <main ref="contentEl" class="ge-main" :class="{ padded }">
        <div class="ge-main-inner" :style="maxWidth && maxWidth !== 'none' ? { maxWidth } : undefined">
          <slot name="before-content" />
          <slot />
        </div>
        <slot name="overlay" />
      </main>
    </div>

    <!-- Mobile Bottom M3 Navigation Bar -->
    <nav v-if="mobileNav.length" class="ge-mobile-nav" aria-label="底部导航">
      <component
        :is="item.href ? 'a' : 'button'"
        v-for="item in mobileNav"
        :key="item.key"
        :href="item.href || undefined"
        :type="item.href ? undefined : 'button'"
        class="ge-mob-item"
        :class="{ active: isItemActive(item) }"
        :aria-current="isItemActive(item) ? 'page' : undefined"
        @click="onSelectNav(item, $event)"
      >
        <span class="ge-mob-pill">
          <span class="ms" aria-hidden="true">{{ item.icon }}</span>
          <span v-if="formatBadge(item.badge)" class="ge-mob-badge mono-num">{{ formatBadge(item.badge) }}</span>
        </span>
        <span class="ge-mob-label">{{ item.shortLabel || item.label }}</span>
      </component>
    </nav>
  </div>
</template>

<style scoped>
.ge-shell {
  --ge-side-w: 224px;
  --ge-row-h: 40px;
  --ge-ico-slot: 44px;
  min-height: 100dvh;
  display: flex;
  background: var(--md-sys-color-surface);
  color: var(--md-sys-color-on-surface);
}
.ge-shell.is-collapsed {
  --ge-side-w: 64px;
}

/* Sidebar: constant padding + fixed 44px icon slot = zero X/Y shift during width glide */
.ge-sidebar {
  position: sticky;
  top: 0;
  height: 100dvh;
  width: var(--ge-side-w);
  flex: none;
  display: flex;
  flex-direction: column;
  padding: 12px 10px;
  background: var(--md-sys-color-surface-container-lowest);
  border-right: 1px solid var(--ss-line);
  transition: width 0.2s var(--ss-ease);
  z-index: 40;
  overflow-x: hidden;
}

.ge-slot-ico {
  width: var(--ge-ico-slot);
  height: var(--ge-row-h);
  flex: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ge-side-head {
  height: var(--ge-row-h);
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  flex: none;
}
.ge-brand-btn,
.ge-brand-static {
  width: 100%;
  height: var(--ge-row-h);
  padding: 0;
  border-radius: var(--ss-radius-md);
  border: 1px solid transparent;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 0;
  min-width: 0;
  text-align: left;
  overflow: hidden;
}
.ge-brand-btn {
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.ge-brand-btn:hover {
  background: var(--ss-hover);
}
.ge-brand-name {
  flex: 1;
  min-width: 0;
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: -0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-right: 6px;
  transition: opacity 0.14s ease;
}
.ge-brand-caret {
  font-size: 17px;
  width: 17px;
  height: 17px;
  margin-right: 8px;
  color: var(--md-sys-color-on-surface-faint);
  flex: none;
  transition: opacity 0.14s ease;
}

/* Primary CTA */
.ge-side-action {
  margin-bottom: 10px;
  flex: none;
}
.ge-primary-cta {
  width: 100%;
  height: var(--ge-row-h);
  padding: 0;
  border-radius: var(--ss-radius-md);
  border: none;
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  font-size: 13.5px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0;
  cursor: pointer;
  overflow: hidden;
  transition: background-color 0.15s ease, transform 0.12s ease;
}
.ge-primary-cta:hover {
  background: var(--md-sys-color-primary-hover);
}
.ge-primary-cta:active {
  transform: scale(0.98);
}
.ge-cta-label {
  flex: 1;
  min-width: 0;
  text-align: left;
  padding-right: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: opacity 0.14s ease;
}

/* Nav items */
.ge-side-nav {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ge-nav-item {
  width: 100%;
  height: var(--ge-row-h);
  flex: none;
  padding: 0;
  border-radius: var(--ss-radius-md);
  border: none;
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  font-size: 13.5px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0;
  cursor: pointer;
  text-decoration: none;
  text-align: left;
  overflow: hidden;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.ge-nav-item:hover:not(.active) {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
.ge-nav-item.active,
.ge-nav-item.active:hover {
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface);
  font-weight: 600;
}
.ge-nav-item.active .ge-nav-ico {
  font-variation-settings: 'FILL' 1, 'wght' 500, 'GRAD' 0, 'opsz' 24;
}
.ge-nav-ico {
  font-size: 20px;
  width: 20px;
  height: 20px;
}
.ge-nav-label {
  flex: 1;
  min-width: 0;
  padding-right: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: opacity 0.14s ease;
}
.ge-nav-badge {
  height: 19px;
  min-width: 19px;
  padding: 0 6px;
  margin-right: 10px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-highest);
  color: var(--md-sys-color-on-surface);
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  transition: opacity 0.14s ease;
}
.ge-nav-dot {
  position: absolute;
  top: 8px;
  right: 9px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--md-sys-color-primary);
}
.ge-side-divider {
  height: 1px;
  flex: none;
  background: var(--ss-line);
  margin: 6px 6px;
}

/* Collapsed rail state: only fade labels/badges while width glides smoothly */
.ge-shell.is-collapsed .ge-brand-name,
.ge-shell.is-collapsed .ge-brand-caret,
.ge-shell.is-collapsed .ge-cta-label,
.ge-shell.is-collapsed .ge-nav-label,
.ge-shell.is-collapsed .ge-nav-badge,
.ge-shell.is-collapsed .ge-collapse-label {
  opacity: 0;
  pointer-events: none;
}
.ge-shell.is-collapsed .ge-nav-item:hover {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
.ge-shell.is-collapsed .ge-nav-item.active,
.ge-shell.is-collapsed .ge-nav-item.active:hover {
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface);
}

/* Sidebar footer */
.ge-side-foot {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--ss-line);
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: none;
}
.ge-collapse-btn {
  width: 100%;
  height: var(--ge-row-h);
  flex: none;
  padding: 0;
  border-radius: var(--ss-radius-md);
  border: none;
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0;
  cursor: pointer;
  text-decoration: none;
  text-align: left;
  overflow: hidden;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.ge-collapse-btn:hover {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
.ge-collapse-btn .ms {
  font-size: 20px;
  width: 20px;
  height: 20px;
  flex: none;
}
.ge-collapse-label {
  flex: 1;
  min-width: 0;
  padding-right: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: opacity 0.14s ease;
}

/* Stage & Topbar */
.ge-stage {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.ge-topbar {
  position: sticky;
  top: 0;
  z-index: 30;
  height: 56px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: color-mix(in srgb, var(--md-sys-color-surface) 88%, transparent);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--ss-line);
}
.ge-tb-left,
.ge-tb-right {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.ge-tb-left {
  gap: 10px;
}
.ge-tb-right > :deep(*) {
  margin-left: 0 !important;
}
.ge-topbar > .ge-tb-right > .m3-icon-btn .ms {
  font-size: 20px;
  width: 20px;
  height: 20px;
}
.ge-tb-search {
  height: 32px;
  padding: 0 9px 0 10px;
  border-radius: var(--ss-radius-pill);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
  color: var(--md-sys-color-on-surface-variant);
  font-size: 12.5px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  flex: none;
  transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
}
.ge-tb-search:hover {
  border-color: var(--ss-line-strong);
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
.ge-tb-search-kbd {
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 500;
  padding: 1px 5px;
  border-radius: 5px;
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container);
  color: var(--md-sys-color-on-surface-faint);
  line-height: 1.2;
}
.ge-tb-crumbs {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}
.ge-tb-app {
  display: inline-flex;
  align-items: center;
  border: none;
  background: transparent;
  height: 28px;
  padding: 0 6px;
  margin: 0 -6px;
  border-radius: var(--ss-radius-sm);
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  line-height: 28px;
  color: var(--md-sys-color-on-surface-variant);
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  flex: none;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.ge-tb-app:hover {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
.ge-tb-app.is-static {
  cursor: default;
  pointer-events: none;
}
.ge-tb-crumb {
  display: inline-block;
  border: none;
  background: transparent;
  height: 28px;
  padding: 0 6px;
  margin: 0 -6px;
  border-radius: var(--ss-radius-sm);
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  line-height: 28px;
  color: var(--md-sys-color-on-surface-variant);
  text-decoration: none;
  white-space: nowrap;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  flex: 0 1 auto;
  min-width: 0;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.ge-tb-crumb:hover {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
.ge-tb-crumb.is-static {
  cursor: default;
  pointer-events: none;
}
.ge-tb-sep {
  display: inline-flex;
  align-items: center;
  height: 28px;
  line-height: 28px;
  color: var(--md-sys-color-on-surface-faint);
  font-size: 14px;
  user-select: none;
  flex: none;
}
.ge-tb-title {
  display: block;
  min-width: 0;
  height: 28px;
  line-height: 28px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--md-sys-color-on-surface);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ge-mobile-brand {
  display: none;
  align-items: center;
  gap: 2px;
  padding: 4px 6px;
  border: none;
  border-radius: var(--ss-radius-md);
  background: transparent;
  cursor: pointer;
  flex: none;
}
.ge-mobile-brand:hover {
  background: var(--ss-hover);
}
.ge-mobile-caret {
  font-size: 16px;
  color: var(--md-sys-color-on-surface-faint);
}

/* User chip */
.ge-user-chip {
  height: 34px;
  padding: 0 10px 0 4px;
  border-radius: var(--ss-radius-pill);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container);
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  cursor: pointer;
  flex: none;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.ge-user-chip:hover {
  border-color: var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-high);
}
.ge-user-ava {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
}
.ge-user-ava.ph {
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}
.ge-user-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.ge-user-name {
  font-weight: 500;
  max-width: 112px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ge-user-role {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-highest);
  color: var(--md-sys-color-on-surface-variant);
}
.ge-user-out {
  font-size: 16px;
  width: 16px;
  height: 16px;
  color: var(--md-sys-color-on-surface-faint);
}

/* Main content */
.ge-main {
  position: relative;
  flex: 1;
  min-width: 0;
}
.ge-main.padded {
  padding: 24px 28px 48px;
}
.ge-main-inner {
  width: 100%;
  margin: 0 auto;
}

/* Mobile bottom nav */
.ge-mobile-nav {
  display: none;
}

@media (max-width: 720px) {
  .ge-tb-search-lbl,
  .ge-tb-search-kbd {
    display: none;
  }
  .ge-tb-search {
    width: 32px;
    padding: 0;
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .ge-sidebar {
    display: none;
  }
  .ge-topbar {
    padding: 0 12px;
    height: 52px;
  }
  .ge-mobile-brand {
    display: inline-flex;
  }
  .ge-tb-app:not(.is-only),
  .ge-tb-crumb,
  .ge-tb-sep {
    display: none;
  }
  .ge-user-chip {
    padding: 3px;
  }
  .ge-user-meta,
  .ge-user-out {
    display: none;
  }
  .ge-main.padded {
    padding: 16px 14px calc(76px + env(safe-area-inset-bottom));
  }
  .ge-mobile-nav {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 45;
    display: flex;
    align-items: stretch;
    justify-content: space-around;
    padding: 6px 6px calc(6px + env(safe-area-inset-bottom));
    background: color-mix(in srgb, var(--md-sys-color-surface-container-lowest) 94%, transparent);
    backdrop-filter: blur(12px);
    border-top: 1px solid var(--ss-line);
  }
  .ge-mob-item {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    color: var(--md-sys-color-on-surface-variant);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 2px 0;
    cursor: pointer;
    text-decoration: none;
  }
  .ge-mob-item.active {
    color: var(--md-sys-color-on-surface);
    font-weight: 600;
  }
  .ge-mob-pill {
    position: relative;
    width: 48px;
    height: 28px;
    border-radius: var(--ss-radius-pill);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.15s ease;
  }
  .ge-mob-item.active .ge-mob-pill {
    background: var(--md-sys-color-surface-container-high);
  }
  .ge-mob-item.active .ge-mob-pill .ms {
    font-variation-settings: 'FILL' 1, 'wght' 500, 'GRAD' 0, 'opsz' 24;
  }
  .ge-mob-badge {
    position: absolute;
    top: 0;
    right: 4px;
    min-width: 15px;
    height: 15px;
    padding: 0 4px;
    border-radius: var(--ss-radius-pill);
    background: var(--md-sys-color-error);
    color: #ffffff;
    font-size: 10px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .ge-mob-label {
    font-size: 11px;
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
}
</style>
