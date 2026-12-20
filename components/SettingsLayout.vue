<script setup>
import { computed } from 'vue'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  sections: { type: Array, required: true },
  modelValue: { type: String, default: '' },
  mobileDetail: { type: Boolean, default: false },
  backLabel: { type: String, default: '' },
  navLabel: { type: String, default: '' },
  navWidth: { type: String, default: '200px' },
})

const emit = defineEmits(['update:modelValue', 'update:mobileDetail', 'select'])
const locale = useLocale()

const resolvedBackLabel = computed(() => props.backLabel || locale.value.settings.backLabel)
const resolvedNavLabel = computed(() => props.navLabel || locale.value.settings.navLabel)

const groupedSections = computed(() => {
  const groups = []
  for (const s of Array.isArray(props.sections) ? props.sections : []) {
    if (!s || !s.id) continue
    const label = typeof s.group === 'string' ? s.group.trim() : ''
    const last = groups[groups.length - 1]
    if (last && last.label === label) {
      last.items.push(s)
    } else {
      groups.push({ key: `${groups.length}:${label}`, label, items: [s] })
    }
  }
  return groups
})

function hasCount(s) {
  if (s?.count === null || s?.count === undefined || s?.count === '') return false
  if (typeof s.count === 'number') return s.count > 0
  return true
}

function resolveDotClass(s) {
  if (s?.conflict) return 'is-conflict'
  if (s?.dirty) return 'is-dirty'
  if (s?.dotTone && ['warning', 'error', 'success', 'info'].includes(s.dotTone)) {
    return `is-${s.dotTone}`
  }
  return ''
}

function resolveBadgeClass(s) {
  if (s?.badgeTone && ['warning', 'error', 'success', 'info'].includes(s.badgeTone)) {
    return `is-${s.badgeTone}`
  }
  return ''
}

function chooseDesktop(id) {
  if (!id) return
  emit('update:modelValue', id)
  emit('select', id)
}

function chooseMobile(id) {
  if (!id) return
  emit('update:modelValue', id)
  emit('update:mobileDetail', true)
  emit('select', id)
}

function backToMobileList() {
  emit('update:mobileDetail', false)
}
</script>

<template>
  <div
    class="ge-st-layout"
    :class="{ 'is-mobile-detail': mobileDetail }"
    :style="{ '--ge-st-nav-w': navWidth }"
  >
    <!-- Desktop left section navigation -->
    <nav class="ge-st-nav" :aria-label="resolvedNavLabel">
      <div
        v-for="(grp, gIdx) in groupedSections"
        :key="grp.key"
        class="ge-st-nav-group"
        :class="{ 'has-label': Boolean(grp.label), 'is-first': gIdx === 0 }"
      >
        <div v-if="grp.label" class="ge-st-nav-group-label">{{ grp.label }}</div>
        <button
          v-for="s in grp.items"
          :key="s.id"
          type="button"
          class="ge-st-nav-item"
          :class="{
            active: modelValue === s.id,
            'is-danger': Boolean(s.danger),
          }"
          :aria-current="modelValue === s.id ? 'page' : undefined"
          @click="chooseDesktop(s.id)"
        >
          <span class="ge-st-nav-label">{{ s.label }}</span>
          <span
            v-if="s.tag || hasCount(s) || resolveDotClass(s)"
            class="ge-st-nav-meta"
            :title="s.statusTitle || undefined"
          >
            <span v-if="s.tag" class="ge-st-tag" :class="resolveBadgeClass(s)">{{ s.tag }}</span>
            <span v-if="hasCount(s)" class="ge-st-count" :class="resolveBadgeClass(s)">{{ s.count }}</span>
            <span
              v-if="resolveDotClass(s)"
              class="ge-st-dot"
              :class="resolveDotClass(s)"
              aria-hidden="true"
            />
          </span>
        </button>
      </div>
    </nav>

    <!-- Mobile category summary list -->
    <div class="ge-st-mobile-list" role="list" :aria-label="resolvedNavLabel">
      <template v-for="(grp, gIdx) in groupedSections" :key="`mg-${grp.key}`">
        <div v-if="grp.label" class="ge-st-mobile-group-label" :class="{ 'is-first': gIdx === 0 }">
          {{ grp.label }}
        </div>
        <button
          v-for="s in grp.items"
          :key="`m-${s.id}`"
          type="button"
          role="listitem"
          class="ge-st-mobile-row"
          :class="{ 'is-danger': Boolean(s.danger) }"
          @click="chooseMobile(s.id)"
        >
          <span class="ge-st-mobile-left">
            <span class="ge-st-mobile-label">{{ s.label }}</span>
            <span v-if="s.tag" class="ge-st-tag" :class="resolveBadgeClass(s)">{{ s.tag }}</span>
            <span v-if="hasCount(s)" class="ge-st-count" :class="resolveBadgeClass(s)">{{ s.count }}</span>
            <span
              v-if="resolveDotClass(s)"
              class="ge-st-dot"
              :class="resolveDotClass(s)"
              :title="s.statusTitle || undefined"
              aria-hidden="true"
            />
          </span>
          <span class="ge-st-mobile-right">
            <span v-if="s.summary" class="ge-st-mobile-sum">{{ s.summary }}</span>
            <span class="ms sm ge-st-mobile-arrow" aria-hidden="true">chevron_right</span>
          </span>
        </button>
      </template>
    </div>

    <!-- Full-width right content pane (left divider on desktop, drill-in on mobile) -->
    <div class="ge-st-pane">
      <button
        type="button"
        class="ge-st-mobile-back"
        @click="backToMobileList"
      >
        <span class="ms sm" aria-hidden="true">arrow_back</span>
        <span>{{ resolvedBackLabel }}</span>
      </button>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.ge-st-layout {
  display: grid;
  grid-template-columns: var(--ge-st-nav-w, 200px) minmax(0, 1fr);
  gap: 0;
  width: 100%;
  min-width: 0;
  align-items: start;
}

.ge-st-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-right: 20px;
  position: sticky;
  top: 72px;
  min-width: 0;
}

.ge-st-nav-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ge-st-nav-group.has-label:not(.is-first) {
  margin-top: 14px;
}

.ge-st-nav-group-label {
  padding: 2px 12px 4px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--ge-fg-faint);
  user-select: none;
}

.ge-st-nav-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-height: 36px;
  padding: 7px 12px;
  border: 0;
  border-radius: var(--ge-radius-md);
  background: transparent;
  color: var(--ge-fg-muted);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.35;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.ge-st-nav-item:hover {
  background: var(--ge-surface-low);
  color: var(--ge-fg);
}

.ge-st-nav-item.active {
  background: var(--ge-surface-high);
  color: var(--ge-fg);
  font-weight: 600;
}

.ge-st-nav-item.is-danger:not(.active) {
  color: var(--ge-fg-muted);
}

.ge-st-nav-item:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: -2px;
}

.ge-st-nav-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ge-st-nav-meta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
}

.ge-st-tag,
.ge-st-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--ge-surface-high);
  color: var(--ge-fg-muted);
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.ge-st-nav-item.active .ge-st-tag:not(.is-error):not(.is-warning):not(.is-info):not(.is-success),
.ge-st-nav-item.active .ge-st-count:not(.is-error):not(.is-warning):not(.is-info):not(.is-success) {
  background: var(--ge-surface);
  color: var(--ge-fg);
}

.ge-st-tag.is-error,
.ge-st-count.is-error {
  background: var(--ge-error-soft);
  color: var(--ge-error);
}

.ge-st-tag.is-warning,
.ge-st-count.is-warning {
  background: var(--ge-warning-soft);
  color: var(--ge-warning);
}

.ge-st-tag.is-info,
.ge-st-count.is-info {
  background: var(--ge-info-soft);
  color: var(--ge-info);
}

.ge-st-tag.is-success,
.ge-st-count.is-success {
  background: var(--ge-success-soft);
  color: var(--ge-success);
}

.ge-st-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
}

.ge-st-dot.is-dirty,
.ge-st-dot.is-warning {
  background: var(--ge-warning);
}

.ge-st-dot.is-conflict,
.ge-st-dot.is-error {
  background: var(--ge-error);
}

.ge-st-dot.is-success {
  background: var(--ge-success);
}

.ge-st-dot.is-info {
  background: var(--ge-info);
}

.ge-st-pane {
  width: 100%;
  min-width: 0;
  border-left: 1px solid var(--ge-border);
  padding: 2px 0 12px 32px;
}

.ge-st-mobile-list,
.ge-st-mobile-back {
  display: none;
}

@media (max-width: 768px) {
  .ge-st-layout {
    display: block;
  }

  .ge-st-nav {
    display: none;
  }

  .ge-st-mobile-list {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--ge-border);
  }

  .ge-st-mobile-group-label {
    padding: 14px 2px 6px;
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.03em;
    color: var(--ge-fg-faint);
    border-bottom: 1px solid var(--ge-border);
  }

  .ge-st-mobile-group-label.is-first {
    padding-top: 8px;
  }

  .ge-st-layout.is-mobile-detail .ge-st-mobile-list {
    display: none;
  }

  .ge-st-mobile-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    min-height: 52px;
    padding: 13px 2px;
    border: 0;
    border-bottom: 1px solid var(--ge-border);
    background: transparent;
    color: var(--ge-fg);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
  }

  .ge-st-mobile-row:active {
    background: var(--ge-surface-low);
  }

  .ge-st-mobile-left {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: none;
  }

  .ge-st-mobile-label {
    font-size: 14.5px;
    font-weight: 500;
  }

  .ge-st-mobile-right {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    justify-content: flex-end;
    color: var(--ge-fg-muted);
  }

  .ge-st-mobile-sum {
    font-size: 13px;
    color: var(--ge-fg-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 190px;
  }

  .ge-st-mobile-arrow {
    color: var(--ge-fg-faint);
    flex: none;
  }

  .ge-st-pane {
    display: none;
    border-left: none;
    padding: 0 0 12px;
  }

  .ge-st-layout.is-mobile-detail .ge-st-pane {
    display: block;
  }

  .ge-st-mobile-back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 0 0 14px;
    padding: 4px 2px;
    border: 0;
    background: transparent;
    color: var(--ge-fg-muted);
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 500;
    cursor: pointer;
  }

  .ge-st-mobile-back:hover {
    color: var(--ge-fg);
  }
}
</style>
