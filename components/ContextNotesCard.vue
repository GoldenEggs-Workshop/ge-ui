<script setup>
import { computed, ref, watch } from 'vue'
import CollapsePanel from './CollapsePanel.vue'
import Dialog from './Dialog.vue'
import StatusBadge from './StatusBadge.vue'
import { useLocale } from '../utils/locale.js'

const locale = useLocale()

const props = defineProps({
  title: { type: String, default: '参考背景' },
  subtitle: { type: String, default: '' },
  items: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  defaultOpen: { type: Boolean, default: false },
  emptyText: { type: String, default: '暂无条目' },
  pinnedLabel: { type: String, default: '已锁定' },
  flaggedLabel: { type: String, default: '已反馈' },
  flagActionLabel: { type: String, default: '反馈有误' },
  flagDialogTitle: { type: String, default: '反馈条目有误' },
  flagDialogHint: { type: String, default: '请选择最符合的问题原因，提交后将通知对应负责人核查。' },
  flagOptions: { type: Array, default: () => [] },
  submittingId: { type: String, default: '' },
  compact: { type: Boolean, default: false },
})

const emit = defineEmits(['flag', 'toggle'])

const isOpen = ref(Boolean(props.defaultOpen))
const dialogOpen = ref(false)
const activeItem = ref(null)
const selectedReason = ref('')

const hasFlagOptions = computed(() => Array.isArray(props.flagOptions) && props.flagOptions.length > 0)
const itemCount = computed(() => (Array.isArray(props.items) ? props.items.length : 0))

watch(
  () => props.defaultOpen,
  (val) => {
    isOpen.value = Boolean(val)
  },
)

function toggleOpen() {
  isOpen.value = !isOpen.value
  emit('toggle', isOpen.value)
}

function openFlagDialog(item) {
  if (!hasFlagOptions.value || !item?.id) return
  activeItem.value = item
  selectedReason.value = String(props.flagOptions[0]?.value || '')
  dialogOpen.value = true
}

function onRadioKeydown(e, idx) {
  const opts = Array.isArray(props.flagOptions) ? props.flagOptions : []
  if (!opts.length) return
  let next = -1
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (idx + 1) % opts.length
  else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (idx - 1 + opts.length) % opts.length
  else if (e.key === 'Home') next = 0
  else if (e.key === 'End') next = opts.length - 1
  if (next < 0) return
  e.preventDefault()
  selectedReason.value = String(opts[next]?.value || '')
  const group = e.currentTarget?.parentElement
  const btn = group?.querySelectorAll?.('[role="radio"]')?.[next]
  if (btn && typeof btn.focus === 'function') btn.focus()
}

function submitFlag() {
  if (!activeItem.value?.id || !selectedReason.value) return
  emit('flag', { id: activeItem.value.id, reason: selectedReason.value })
  dialogOpen.value = false
  activeItem.value = null
}
</script>

<template>
  <section class="ge-card ge-ctx-card" :class="{ 'is-compact': compact, 'is-open': isOpen }">
    <button
      type="button"
      class="ge-ctx-head"
      :aria-expanded="isOpen"
      @click="toggleOpen"
    >
      <span class="ge-ctx-head-main">
        <span class="ge-ctx-title">{{ title }}</span>
        <span v-if="!loading" class="ge-ctx-count ge-mono">{{ itemCount }}</span>
        <span v-if="subtitle && !compact" class="ge-ctx-sub">{{ subtitle }}</span>
      </span>
      <span class="ms ge-ctx-chev" :class="{ rotated: isOpen }" aria-hidden="true">expand_more</span>
    </button>

    <CollapsePanel :open="isOpen">
      <div class="ge-ctx-body">
        <div v-if="loading && !itemCount" class="ge-ctx-loading" aria-busy="true">
          <span class="ge-skel" style="width: 82%; height: 14px" />
          <span class="ge-skel" style="width: 64%; height: 14px" />
        </div>

        <ul v-else-if="itemCount" class="ge-ctx-list">
          <li v-for="item in items" :key="item.id" class="ge-ctx-row">
            <div class="ge-ctx-item-main">
              <div class="ge-ctx-meta">
                <span v-if="item.tag" class="ge-ctx-tag">{{ item.tag }}</span>
                <StatusBadge v-if="item.pinned" tone="info" size="sm" :label="pinnedLabel" />
                <StatusBadge v-if="item.flagged" tone="warning" size="sm" :label="flaggedLabel" />
                <span v-if="item.meta" class="ge-ctx-date ge-mono">{{ item.meta }}</span>
              </div>
              <p class="ge-ctx-text">{{ item.text }}</p>
            </div>
            <div class="ge-ctx-actions">
              <slot name="item-actions" :item="item" />
              <button
                v-if="hasFlagOptions && item.flaggable !== false"
                type="button"
                class="ge-btn text sm ge-ctx-flag-btn"
                :disabled="submittingId === item.id || Boolean(item.reportedByMe)"
                @click="openFlagDialog(item)"
              >
                {{ item.reportedByMe ? flaggedLabel : flagActionLabel }}
              </button>
            </div>
          </li>
        </ul>

        <p v-else class="ge-ctx-empty">{{ emptyText }}</p>
      </div>
    </CollapsePanel>

    <Dialog v-model:open="dialogOpen" :title="flagDialogTitle" width="420px">
      <div class="ge-ctx-dialog">
        <p v-if="activeItem" class="ge-ctx-quote">{{ activeItem.text }}</p>
        <p v-if="flagDialogHint" class="ge-ctx-hint">{{ flagDialogHint }}</p>
        <div class="ge-ctx-reasons" role="radiogroup" :aria-label="flagDialogTitle">
          <button
            v-for="(opt, idx) in flagOptions"
            :key="opt.value"
            type="button"
            role="radio"
            class="ge-ctx-reason"
            :class="{ selected: selectedReason === opt.value }"
            :aria-checked="selectedReason === opt.value"
            :tabindex="selectedReason === opt.value || (!selectedReason && idx === 0) ? 0 : -1"
            @click="selectedReason = opt.value"
            @keydown="onRadioKeydown($event, idx)"
          >
            <span class="ge-ctx-radio-dot" aria-hidden="true" />
            <span class="ge-ctx-reason-copy">
              <strong>{{ opt.label }}</strong>
              <small v-if="opt.description">{{ opt.description }}</small>
            </span>
          </button>
        </div>
      </div>
      <template #foot>
        <button type="button" class="ge-btn text sm" @click="dialogOpen = false">{{ locale.common.cancel }}</button>
        <button
          type="button"
          class="ge-btn filled sm"
          :disabled="!selectedReason || submittingId === activeItem?.id"
          @click="submitFlag"
        >
          {{ locale.code === 'en-US' ? 'Submit' : '提交反馈' }}
        </button>
      </template>
    </Dialog>
  </section>
</template>

<style scoped>
.ge-ctx-card {
  padding: 0;
  overflow: hidden;
}

.ge-ctx-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  border: 0;
  background: transparent;
  color: var(--ge-fg);
  text-align: left;
  cursor: pointer;
  transition: background-color 0.16s var(--ge-ease);
}

.ge-ctx-card.is-compact .ge-ctx-head {
  padding: 10px 14px;
}

.ge-ctx-head:hover {
  background: var(--ge-hover);
}

.ge-ctx-head-main {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
}

.ge-ctx-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ge-fg);
}

.ge-ctx-count {
  font-size: 12px;
  color: var(--ge-fg-muted);
}

.ge-ctx-sub {
  font-size: 12px;
  color: var(--ge-fg-faint);
}

.ge-ctx-chev {
  font-size: 18px;
  color: var(--ge-fg-muted);
  transition: transform 0.2s var(--ge-ease);
  flex-shrink: 0;
}

.ge-ctx-chev.rotated {
  transform: rotate(180deg);
}

.ge-ctx-body {
  border-top: 1px solid var(--ge-border);
  padding: 6px 16px 12px;
}

.ge-ctx-card.is-compact .ge-ctx-body {
  padding: 6px 14px 10px;
}

.ge-ctx-loading {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 0;
}

.ge-ctx-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.ge-ctx-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px solid var(--ge-border-faint);
}

.ge-ctx-row:last-child {
  border-bottom: 0;
  padding-bottom: 2px;
}

.ge-ctx-item-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1 1 auto;
}

.ge-ctx-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.ge-ctx-tag {
  font-size: 11px;
  color: var(--ge-fg-muted);
  background: var(--ge-surface);
  padding: 1px 6px;
  border-radius: 4px;
}

.ge-ctx-date {
  font-size: 11px;
  color: var(--ge-fg-faint);
}

.ge-ctx-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--ge-fg);
  word-break: break-word;
}

.ge-ctx-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.ge-ctx-flag-btn {
  color: var(--ge-fg-muted);
}

.ge-ctx-empty {
  margin: 8px 0 2px;
  font-size: 12.5px;
  color: var(--ge-fg-faint);
}

.ge-ctx-dialog {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ge-ctx-quote {
  margin: 0;
  padding: 10px 12px;
  border-radius: var(--ge-radius-sm);
  background: var(--ge-surface);
  font-size: 13px;
  line-height: 1.5;
  color: var(--ge-fg);
  word-break: break-word;
  overflow-wrap: anywhere;
}

.ge-ctx-hint {
  margin: 0;
  font-size: 12.5px;
  color: var(--ge-fg-muted);
}

.ge-ctx-reasons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ge-ctx-reason {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border-radius: var(--ge-radius-sm);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-lowest);
  color: var(--ge-fg);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s var(--ge-ease), background-color 0.15s var(--ge-ease);
}

.ge-ctx-reason:hover {
  background: var(--ge-surface-low);
}

.ge-ctx-reason.selected {
  border-color: var(--ge-primary);
  background: var(--ge-surface);
}

.ge-ctx-radio-dot {
  width: 14px;
  height: 14px;
  margin-top: 2px;
  border-radius: 50%;
  border: 1.5px solid var(--ge-border-strong);
  flex-shrink: 0;
  position: relative;
}

.ge-ctx-reason.selected .ge-ctx-radio-dot {
  border-color: var(--ge-primary);
}

.ge-ctx-reason.selected .ge-ctx-radio-dot::after {
  content: '';
  position: absolute;
  inset: 2.5px;
  border-radius: 50%;
  background: var(--ge-primary);
}

.ge-ctx-reason-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ge-ctx-reason-copy strong {
  font-size: 13px;
  font-weight: 600;
}

.ge-ctx-reason-copy small {
  font-size: 12px;
  color: var(--ge-fg-muted);
}
</style>
