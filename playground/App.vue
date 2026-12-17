<script setup>
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import pkg from '../package.json'
import {
  BrandLogo,
  CommandPalette,
  ConfigProvider,
  ConfirmDialog,
  PageTransition,
  SideSheet,
  ToastStack,
  useTheme,
} from '../index.js'
import DocPage from './components/DocPage.vue'
import { DOC_GROUPS, FLAT_NAV_ITEMS, buildPaletteItems, findNavItem } from './nav.js'

const PAGE_COMPONENTS = {
  guide: defineAsyncComponent(() => import('./pages/GuideOverviewPage.vue')),
  primitives: defineAsyncComponent(() => import('./pages/PrimitivesPage.vue')),
  forms: defineAsyncComponent(() => import('./pages/FormControlsPage.vue')),
  layout: defineAsyncComponent(() => import('./pages/NavigationLayoutPage.vue')),
  overlays: defineAsyncComponent(() => import('./pages/OverlaysFeedbackPage.vue')),
  data: defineAsyncComponent(() => import('./pages/DataMembersPage.vue')),
  detail: defineAsyncComponent(() => import('./pages/DetailWorkflowPage.vue')),
  auth: defineAsyncComponent(() => import('./pages/AuthCollabPage.vue')),
}

const ACCENT_PRESETS = [
  { key: 'mono', label: '单色', swatch: '#18181b', primary: '', hover: '', onPrimary: '' },
  { key: 'indigo', label: '靛蓝', swatch: '#4f46e5', primary: '#4f46e5', hover: '#4338ca', onPrimary: '#ffffff' },
  { key: 'emerald', label: '翠绿', swatch: '#059669', primary: '#059669', hover: '#047857', onPrimary: '#ffffff' },
  { key: 'amber', label: '琥珀', swatch: '#d97706', primary: '#d97706', hover: '#b45309', onPrimary: '#ffffff' },
]

const { theme, toggleTheme } = useTheme('ge_ui_docs_theme')
const locale = ref('zh-CN')
const accent = ref('mono')
const paletteOpen = ref(false)
const mobileNavOpen = ref(false)

function parseHash() {
  const raw = (window.location.hash || '').replace(/^#\/?/, '').split('?')[0].trim()
  return findNavItem(raw).id
}

const activeId = ref(parseHash())
const activeItem = computed(() => findNavItem(activeId.value))
const activePageComp = computed(() => PAGE_COMPONENTS[activeItem.value.page] || PAGE_COMPONENTS.guide)

function navigate(id) {
  const target = findNavItem(id)
  activeId.value = target.id
  mobileNavOpen.value = false
  const nextHash = `#/${target.id}`
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash
  }
  window.scrollTo({ top: 0, behavior: 'auto' })
}

function onHashChange() {
  const next = parseHash()
  if (next !== activeId.value) {
    activeId.value = next
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
}

const paletteItems = computed(() => buildPaletteItems(navigate))

watch(
  [accent, theme],
  ([a]) => {
    const preset = ACCENT_PRESETS.find((p) => p.key === a) || ACCENT_PRESETS[0]
    const style = document.documentElement.style
    if (preset.primary) {
      style.setProperty('--ge-primary', preset.primary)
      style.setProperty('--ge-primary-hover', preset.hover)
      style.setProperty('--ge-on-primary', preset.onPrimary)
    } else {
      style.removeProperty('--ge-primary')
      style.removeProperty('--ge-primary-hover')
      style.removeProperty('--ge-on-primary')
    }
  },
  { immediate: true },
)

onMounted(() => {
  if (!window.location.hash) {
    window.history.replaceState(null, '', `#/${activeId.value}`)
  }
  window.addEventListener('hashchange', onHashChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', onHashChange)
})
</script>

<template>
  <ConfigProvider :locale="locale">
    <ToastStack />
    <ConfirmDialog />
    <CommandPalette
      v-model:open="paletteOpen"
      :items="paletteItems"
      :placeholder="locale === 'en-US' ? 'Search components, tokens, guides…' : '搜索组件、Token、指南或工具函数…'"
      :empty-text="locale === 'en-US' ? 'No matching component or guide' : '未找到匹配的组件或文档'"
    />

    <div class="docs-shell">
      <header class="docs-topbar">
        <div class="docs-topbar-inner">
          <div class="docs-topbar-left">
            <button
              type="button"
              class="ge-icon-btn sm docs-mobile-menu-btn"
              aria-label="打开文档目录"
              @click="mobileNavOpen = true"
            >
              <span class="ms" aria-hidden="true">menu</span>
            </button>

            <a href="#/getting-started" class="docs-brand" @click.prevent="navigate('getting-started')">
              <BrandLogo variant="grid" :size="22" />
              <strong>@goldeneggs/ui</strong>
              <span class="docs-ver ge-mono">v{{ pkg.version }}</span>
            </a>
          </div>

          <div class="docs-topbar-right">
            <button
              type="button"
              class="docs-search-trigger"
              @click="paletteOpen = true"
            >
              <span class="ms sm" aria-hidden="true">search</span>
              <span class="docs-search-placeholder">搜索组件 / 指南…</span>
              <kbd class="doc-kbd">⌘K</kbd>
            </button>

            <div class="docs-locale-switch" role="group" aria-label="组件语言包切换（ConfigProvider）">
              <button
                type="button"
                class="docs-locale-btn"
                :class="{ active: locale === 'zh-CN' }"
                :aria-pressed="locale === 'zh-CN'"
                title="切换全库内置文案为简体中文"
                @click="locale = 'zh-CN'"
              >
                中文
              </button>
              <button
                type="button"
                class="docs-locale-btn"
                :class="{ active: locale === 'en-US' }"
                :aria-pressed="locale === 'en-US'"
                title="Switch component built-in copy to English"
                @click="locale = 'en-US'"
              >
                EN
              </button>
            </div>

            <div class="docs-accent-group" role="group" aria-label="品牌强调色预览">
              <button
                v-for="p in ACCENT_PRESETS"
                :key="p.key"
                type="button"
                class="docs-accent-dot"
                :class="{ active: accent === p.key }"
                :title="`品牌色：${p.label}`"
                :aria-label="`品牌色：${p.label}`"
                :aria-pressed="accent === p.key"
                @click="accent = p.key"
              >
                <span class="docs-accent-swatch" :style="{ background: p.swatch }" />
              </button>
            </div>

            <button
              type="button"
              class="ge-icon-btn sm"
              :title="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
              :aria-label="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
              @click="toggleTheme"
            >
              <span class="ms" aria-hidden="true">{{ theme === 'dark' ? 'light_mode' : 'dark_mode' }}</span>
            </button>

            <a
              href="https://github.com/GoldenEggs-Workshop/ge-ui"
              target="_blank"
              rel="noopener noreferrer"
              class="ge-btn outlined sm docs-gh-link"
            >
              <span>GitHub</span>
              <span class="ms sm" aria-hidden="true">open_in_new</span>
            </a>
          </div>
        </div>
      </header>

      <div class="docs-body">
        <aside class="docs-sidebar" aria-label="组件文档目录">
          <div class="docs-sidebar-summary">
            <span>{{ FLAT_NAV_ITEMS.length }} 篇文档</span>
            <span>53 个组件</span>
          </div>

          <nav class="docs-nav">
            <div v-for="group in DOC_GROUPS" :key="group.key" class="docs-nav-group">
              <div class="docs-nav-heading">
                <span class="ms sm" aria-hidden="true">{{ group.icon }}</span>
                <span>{{ group.label }}</span>
              </div>
              <button
                v-for="item in group.items"
                :key="item.id"
                type="button"
                class="docs-nav-item"
                :class="{ active: activeId === item.id }"
                :aria-current="activeId === item.id ? 'page' : undefined"
                @click="navigate(item.id)"
              >
                <span class="docs-nav-label">{{ item.title }}</span>
              </button>
            </div>
          </nav>
        </aside>

        <main class="docs-main">
          <PageTransition>
            <DocPage :key="activeItem.id" :item="activeItem" @navigate="navigate">
              <component
                :is="activePageComp"
                :section="activeItem.id"
                :theme="theme"
                :accent="accent"
                :locale="locale"
                @navigate="navigate"
                @open-palette="paletteOpen = true"
                @update:locale="locale = $event"
              />
            </DocPage>
          </PageTransition>
        </main>
      </div>
    </div>

    <SideSheet v-model:open="mobileNavOpen" title="文档目录" width="300px">
      <nav class="docs-nav">
        <div v-for="group in DOC_GROUPS" :key="group.key" class="docs-nav-group">
          <div class="docs-nav-heading">
            <span class="ms sm" aria-hidden="true">{{ group.icon }}</span>
            <span>{{ group.label }}</span>
          </div>
          <button
            v-for="item in group.items"
            :key="item.id"
            type="button"
            class="docs-nav-item"
            :class="{ active: activeId === item.id }"
            @click="navigate(item.id)"
          >
            <span class="docs-nav-label">{{ item.title }}</span>
          </button>
        </div>
      </nav>
    </SideSheet>
  </ConfigProvider>
</template>

<style scoped>
.docs-shell {
  min-height: 100dvh;
  background: var(--ge-bg);
  color: var(--ge-fg);
}

.docs-topbar {
  position: sticky;
  top: 0;
  z-index: 60;
  height: 56px;
  border-bottom: 1px solid var(--ge-border);
  background: color-mix(in srgb, var(--ge-bg) 88%, transparent);
  backdrop-filter: blur(12px);
}

.docs-topbar-inner {
  max-width: 1360px;
  height: 100%;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.docs-topbar-left,
.docs-topbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.docs-mobile-menu-btn {
  display: none;
}

.docs-brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  text-decoration: none;
  color: var(--ge-fg);
  font-size: 14.5px;
  letter-spacing: -0.015em;
}

.docs-ver {
  font-size: 11.5px;
  padding: 1px 7px;
  border-radius: var(--ge-radius-pill);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
  color: var(--ge-fg-muted);
}

.docs-search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 10px 0 11px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
  color: var(--ge-fg-muted);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
  transition: border-color 0.14s ease, background-color 0.14s ease;
}

.docs-search-trigger:hover {
  border-color: var(--ge-border-strong);
  background: var(--ge-surface);
}

.docs-search-placeholder {
  min-width: 112px;
  text-align: left;
}

.docs-locale-switch {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: var(--ge-radius-pill);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
  gap: 2px;
}

.docs-locale-btn {
  height: 24px;
  padding: 0 9px;
  border: 0;
  border-radius: var(--ge-radius-pill);
  background: transparent;
  color: var(--ge-fg-muted);
  font: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.docs-locale-btn:hover:not(.active) {
  color: var(--ge-fg);
}

.docs-locale-btn.active {
  background: var(--ge-surface-lowest);
  color: var(--ge-fg);
  font-weight: 600;
  box-shadow: var(--ge-shadow-card);
}

.docs-accent-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 5px;
  border-radius: var(--ge-radius-pill);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
}

.docs-accent-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  transition: border-color 0.14s ease, background-color 0.14s ease;
}

.docs-accent-dot:hover {
  background: var(--ge-hover);
}

.docs-accent-dot.active {
  border-color: var(--ge-border-strong);
  background: var(--ge-bg);
}

.docs-accent-swatch {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: block;
}

.docs-body {
  max-width: 1360px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 248px minmax(0, 1fr);
  align-items: start;
}

.docs-sidebar {
  position: sticky;
  top: 56px;
  height: calc(100dvh - 56px);
  overflow-y: auto;
  padding: 18px 14px 36px 20px;
  border-right: 1px solid var(--ge-border);
}

.docs-sidebar-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--ge-border);
  font-size: 11.5px;
  color: var(--ge-fg-faint);
}

.docs-nav {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.docs-nav-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.docs-nav-heading {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--ge-fg-faint);
}

.docs-nav-item {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 6px 10px;
  border: 0;
  border-radius: var(--ge-radius-sm);
  background: transparent;
  color: var(--ge-fg-muted);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.docs-nav-item:hover {
  background: var(--ge-hover);
  color: var(--ge-fg);
}

.docs-nav-item.active {
  background: var(--ge-surface-high);
  color: var(--ge-fg);
  font-weight: 600;
}

.docs-nav-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.docs-main {
  min-width: 0;
  max-width: 960px;
  width: 100%;
  padding: 28px 36px 72px;
}

@media (max-width: 960px) {
  .docs-body {
    grid-template-columns: 1fr;
  }
  .docs-sidebar {
    display: none;
  }
  .docs-mobile-menu-btn {
    display: inline-flex;
  }
  .docs-main {
    padding: 22px 18px 56px;
  }
  .docs-search-placeholder,
  .docs-gh-link {
    display: none;
  }
}

@media (max-width: 560px) {
  .docs-accent-group {
    display: none;
  }
}
</style>
