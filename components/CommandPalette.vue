<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { backdropClose } from '../utils/backdropClose.js'
import { filterCommandItems, groupCommandItems } from '../utils/commandPalette.js'
import { closeActivePopover } from '../utils/floatingPopover.js'
import { useLocale } from '../utils/locale.js'
import { pushModal } from '../utils/modalStack.js'

const props = defineProps({
  open: { type: Boolean, default: undefined },
  items: { type: Array, default: () => [] },
  placeholder: { type: String, default: '' },
  emptyText: { type: String, default: '' },
  shortcut: { type: Boolean, default: true },
})

const emit = defineEmits(['update:open', 'select', 'close'])
const locale = useLocale()
const vBackdropClose = backdropClose

const resolvedPlaceholder = computed(() => props.placeholder || locale.value.commandPalette.placeholder)
const resolvedEmptyText = computed(() => props.emptyText || locale.value.commandPalette.empty)

const internalOpen = ref(false)
const query = ref('')
const activeIndex = ref(0)
const panelEl = ref(null)
const inputEl = ref(null)
const listEl = ref(null)
let popModal = null

const isOpen = computed({
  get: () => (props.open !== undefined ? props.open : internalOpen.value),
  set: (val) => {
    internalOpen.value = val
    emit('update:open', val)
    if (!val) emit('close')
  },
})

const filtered = computed(() => filterCommandItems(props.items, query.value))
const grouped = computed(() => {
  const groups = groupCommandItems(filtered.value)
  let flatIdx = 0
  return groups.map((g) => ({
    name: g.name,
    items: g.items.map((item) => ({ item, index: flatIdx++ })),
  }))
})

function openPalette() {
  isOpen.value = true
}

function closePalette() {
  isOpen.value = false
}

function choose(item) {
  if (!item) return
  closePalette()
  if (typeof item.action === 'function') item.action()
  emit('select', item)
}

function moveActive(delta) {
  const len = filtered.value.length
  if (!len) return
  activeIndex.value = (activeIndex.value + delta + len) % len
  nextTick(() => {
    const el = listEl.value?.querySelector(`[data-cmd-idx="${activeIndex.value}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  })
}

function onInputKeydown(e) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    moveActive(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    moveActive(-1)
  } else if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
    e.preventDefault()
    choose(filtered.value[activeIndex.value])
  } else if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    closePalette()
  }
}

function onGlobalKeydown(e) {
  if (!props.shortcut) return
  if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && String(e.key || '').toLowerCase() === 'k') {
    if (typeof document !== 'undefined' && document.querySelector?.('dialog[open]')) return
    e.preventDefault()
    isOpen.value = !isOpen.value
  }
}

function enterModal() {
  if (popModal) return
  closeActivePopover()
  popModal = pushModal({
    onEscape: closePalette,
    lockScroll: true,
    container: () => panelEl.value,
    restoreFocus: true,
  })
}

function leaveModal() {
  popModal?.()
  popModal = null
}

watch(query, () => {
  activeIndex.value = 0
})

watch(
  isOpen,
  (val) => {
    if (val) {
      query.value = ''
      activeIndex.value = 0
      enterModal()
      nextTick(() => {
        if (isOpen.value) inputEl.value?.focus()
      })
    } else {
      leaveModal()
    }
  },
  { immediate: true },
)

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
  leaveModal()
})

defineExpose({ open: openPalette, close: closePalette })
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="ge-cmd-backdrop"
      v-backdrop-close="closePalette"
    >
      <div
        ref="panelEl"
        tabindex="-1"
        class="ge-cmd-panel"
        data-ge-modal
        role="dialog"
        aria-modal="true"
        :aria-label="locale.shell.searchLabel"
        @keydown="onInputKeydown"
      >
        <div class="ge-cmd-head">
          <span class="ms ge-cmd-search-ic" aria-hidden="true">search</span>
          <input
            ref="inputEl"
            v-model="query"
            type="text"
            class="ge-cmd-input"
            :placeholder="resolvedPlaceholder"
            autocomplete="off"
            spellcheck="false"
          />
          <button
            v-if="query"
            type="button"
            class="ge-cmd-clear"
            :aria-label="locale.search.clear"
            @click="query = ''; inputEl?.focus()"
          >
            <span class="ms sm" aria-hidden="true">close</span>
          </button>
          <kbd class="ge-cmd-kbd">ESC</kbd>
        </div>

        <div ref="listEl" class="ge-cmd-body">
          <div v-if="!filtered.length" class="ge-cmd-empty">{{ resolvedEmptyText }}</div>
          <template v-else>
            <div v-for="group in grouped" :key="group.name || '__default'" class="ge-cmd-group">
              <div v-if="group.name" class="ge-cmd-group-title">{{ group.name }}</div>
              <button
                v-for="entry in group.items"
                :key="entry.item.id || `${group.name}-${entry.index}`"
                type="button"
                class="ge-cmd-item"
                :class="{ active: entry.index === activeIndex }"
                :data-cmd-idx="entry.index"
                @mouseenter="activeIndex = entry.index"
                @click="choose(entry.item)"
              >
                <span class="ms ge-cmd-item-ic" aria-hidden="true">{{ entry.item.icon || 'arrow_forward' }}</span>
                <span class="ge-cmd-item-main">
                  <span class="ge-cmd-item-label">{{ entry.item.label }}</span>
                  <span v-if="entry.item.subtitle" class="ge-cmd-item-sub">{{ entry.item.subtitle }}</span>
                </span>
                <span v-if="entry.item.badge" class="ge-cmd-item-badge">{{ entry.item.badge }}</span>
                <span v-if="entry.item.external" class="ms sm ge-cmd-ext" aria-hidden="true">open_in_new</span>
              </button>
            </div>
          </template>
        </div>

        <div class="ge-cmd-foot">
          <span><kbd class="ge-cmd-kbd">↑</kbd> <kbd class="ge-cmd-kbd">↓</kbd> {{ locale.commandPalette.hintSelect }}</span>
          <span><kbd class="ge-cmd-kbd">↵</kbd> {{ locale.commandPalette.hintConfirm }}</span>
          <span><kbd class="ge-cmd-kbd">ESC</kbd> {{ locale.commandPalette.hintClose }}</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ge-cmd-backdrop {
  position: fixed;
  inset: 0;
  z-index: 900;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: min(14vh, 110px) 16px 24px;
  background: var(--ge-scrim);
  backdrop-filter: blur(4px);
}
.ge-cmd-panel {
  width: min(580px, 100%);
  max-height: min(520px, 76vh);
  display: flex;
  flex-direction: column;
  background: var(--ge-surface-raised);
  color: var(--ge-fg);
  border: 1px solid var(--ge-border-strong);
  border-radius: var(--ge-radius-xl);
  box-shadow: var(--ge-shadow-float);
  overflow: hidden;
}
.ge-cmd-panel:focus {
  outline: none;
}
.ge-cmd-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--ge-border);
}
.ge-cmd-search-ic {
  color: var(--ge-fg-muted);
  flex-shrink: 0;
}
.ge-cmd-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  box-shadow: none;
  background: transparent;
  color: var(--ge-fg);
  font-size: 14.5px;
  line-height: 1.4;
}
.ge-cmd-input:focus,
.ge-cmd-input:focus-visible {
  border: none;
  outline: none;
  box-shadow: none;
}
.ge-cmd-input::placeholder {
  color: var(--ge-fg-muted);
}
.ge-cmd-clear {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--ge-fg-muted);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.ge-cmd-clear:hover {
  background: var(--ge-hover);
  color: var(--ge-fg);
}
.ge-cmd-kbd {
  font-family: var(--ge-font-mono);
  font-size: 11px;
  font-weight: 500;
  padding: 2px 6px;
  border-radius: var(--ge-radius-sm);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface);
  color: var(--ge-fg-muted);
  line-height: 1.2;
}
.ge-cmd-body {
  flex: 1;
  overflow-y: auto;
  padding: 6px 8px;
}
.ge-cmd-empty {
  padding: 36px 16px;
  text-align: center;
  font-size: 13px;
  color: var(--ge-fg-muted);
}
.ge-cmd-group + .ge-cmd-group {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid var(--ge-border);
}
.ge-cmd-group-title {
  padding: 4px 10px 6px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ge-fg-muted);
}
.ge-cmd-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border: none;
  border-radius: var(--ge-radius-md);
  background: transparent;
  color: var(--ge-fg);
  text-align: left;
  cursor: pointer;
  transition: background 0.1s ease;
}
.ge-cmd-item.active {
  background: var(--ge-hover);
}
.ge-cmd-item-ic {
  font-size: 18px;
  color: var(--ge-fg-muted);
  flex-shrink: 0;
}
.ge-cmd-item.active .ge-cmd-item-ic {
  color: var(--ge-fg);
}
.ge-cmd-item-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ge-cmd-item-label {
  font-size: 13.5px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ge-cmd-item-sub {
  font-size: 11.5px;
  color: var(--ge-fg-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ge-cmd-item-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: var(--ge-radius-pill);
  border: 1px solid var(--ge-border);
  color: var(--ge-fg-muted);
  flex-shrink: 0;
}
.ge-cmd-ext {
  color: var(--ge-fg-muted);
  flex-shrink: 0;
}
.ge-cmd-foot {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 14px;
  border-top: 1px solid var(--ge-border);
  font-size: 11.5px;
  color: var(--ge-fg-muted);
}
</style>
