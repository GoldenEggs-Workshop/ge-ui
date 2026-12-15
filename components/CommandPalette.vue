<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { filterCommandItems, groupCommandItems } from '../utils/commandPalette.js'

const props = defineProps({
  open: { type: Boolean, default: undefined },
  items: { type: Array, default: () => [] },
  placeholder: { type: String, default: '搜索项目、页面或切换平台…' },
  emptyText: { type: String, default: '未找到匹配结果' },
  shortcut: { type: Boolean, default: true },
})

const emit = defineEmits(['update:open', 'select', 'close'])

const internalOpen = ref(false)
const query = ref('')
const activeIndex = ref(0)
const inputEl = ref(null)
const listEl = ref(null)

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
    closePalette()
  }
}

function onGlobalKeydown(e) {
  if (e.key === 'Escape' && isOpen.value) {
    e.preventDefault()
    closePalette()
    return
  }
  if (!props.shortcut) return
  if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && String(e.key || '').toLowerCase() === 'k') {
    e.preventDefault()
    isOpen.value = !isOpen.value
  }
}

watch(query, () => {
  activeIndex.value = 0
})

watch(isOpen, (val) => {
  if (val) {
    query.value = ''
    activeIndex.value = 0
    nextTick(() => inputEl.value?.focus())
  }
})

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
})

defineExpose({ open: openPalette, close: closePalette })
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen" class="ge-cmd-backdrop" role="dialog" aria-modal="true" aria-label="快捷搜索" @mousedown.self="closePalette">
      <div class="ge-cmd-panel" @keydown="onInputKeydown">
        <div class="ge-cmd-head">
          <span class="ms ge-cmd-search-ic" aria-hidden="true">search</span>
          <input
            ref="inputEl"
            v-model="query"
            type="text"
            class="ge-cmd-input"
            :placeholder="placeholder"
            autocomplete="off"
            spellcheck="false"
          />
          <button v-if="query" type="button" class="ge-cmd-clear" aria-label="清空搜索" @click="query = ''; inputEl?.focus()">
            <span class="ms sm" aria-hidden="true">close</span>
          </button>
          <kbd class="ge-cmd-kbd">ESC</kbd>
        </div>

        <div ref="listEl" class="ge-cmd-body">
          <div v-if="!filtered.length" class="ge-cmd-empty">{{ emptyText }}</div>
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
          <span><kbd class="ge-cmd-kbd">↑</kbd> <kbd class="ge-cmd-kbd">↓</kbd> 选择</span>
          <span><kbd class="ge-cmd-kbd">↵</kbd> 打开</span>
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
  background: var(--ss-scrim, rgba(0, 0, 0, 0.42));
  backdrop-filter: blur(2px);
}
.ge-cmd-panel {
  width: min(580px, 100%);
  max-height: min(520px, 76vh);
  display: flex;
  flex-direction: column;
  background: var(--md-sys-color-surface-container-high, var(--md-sys-color-surface));
  color: var(--md-sys-color-on-surface);
  border: 1px solid var(--ss-line);
  border-radius: var(--ss-radius-xl, 16px);
  box-shadow: var(--ss-shadow-lg, 0 20px 50px rgba(0, 0, 0, 0.24));
  overflow: hidden;
}
.ge-cmd-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--ss-line);
}
.ge-cmd-search-ic {
  color: var(--md-sys-color-on-surface-variant);
  flex-shrink: 0;
}
.ge-cmd-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  box-shadow: none;
  background: transparent;
  color: var(--md-sys-color-on-surface);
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
  color: var(--md-sys-color-on-surface-variant);
}
.ge-cmd-clear {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.ge-cmd-clear:hover {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
.ge-cmd-kbd {
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  padding: 2px 6px;
  border-radius: 6px;
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container);
  color: var(--md-sys-color-on-surface-variant);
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
  color: var(--md-sys-color-on-surface-variant);
}
.ge-cmd-group + .ge-cmd-group {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid var(--ss-line);
}
.ge-cmd-group-title {
  padding: 4px 10px 6px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-cmd-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border: none;
  border-radius: var(--ss-radius-md, 10px);
  background: transparent;
  color: var(--md-sys-color-on-surface);
  text-align: left;
  cursor: pointer;
  transition: background 0.1s ease;
}
.ge-cmd-item.active {
  background: var(--ss-hover);
}
.ge-cmd-item-ic {
  font-size: 18px;
  color: var(--md-sys-color-on-surface-variant);
  flex-shrink: 0;
}
.ge-cmd-item.active .ge-cmd-item-ic {
  color: var(--md-sys-color-on-surface);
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
  color: var(--md-sys-color-on-surface-variant);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ge-cmd-item-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: var(--ss-radius-pill, 999px);
  border: 1px solid var(--ss-line);
  color: var(--md-sys-color-on-surface-variant);
  flex-shrink: 0;
}
.ge-cmd-ext {
  color: var(--md-sys-color-on-surface-variant);
  flex-shrink: 0;
}
.ge-cmd-foot {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 14px;
  border-top: 1px solid var(--ss-line);
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-variant);
}
</style>
