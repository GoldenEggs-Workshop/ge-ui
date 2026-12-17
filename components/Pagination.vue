<script setup>
import { computed } from 'vue'
import { buildPageNumbers } from '../utils/pagination.js'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  page: { type: Number, default: 1 },
  total: { type: Number, default: 0 },
  pageSize: { type: Number, default: 20 },
  pageSizeOptions: { type: Array, default: () => [10, 20, 50] },
  showTotal: { type: Boolean, default: true },
  showSizeChanger: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const emit = defineEmits(['update:page', 'update:pageSize', 'change'])

const locale = useLocale()

const safeSize = computed(() => Math.max(1, Math.floor(Number(props.pageSize) || 20)))
const safeTotal = computed(() => Math.max(0, Math.floor(Number(props.total) || 0)))
const totalPages = computed(() => Math.max(1, Math.ceil(safeTotal.value / safeSize.value)))
const currentPage = computed(() =>
  Math.min(Math.max(1, Math.floor(Number(props.page) || 1)), totalPages.value),
)
const startItem = computed(() => (safeTotal.value > 0 ? (currentPage.value - 1) * safeSize.value + 1 : 0))
const endItem = computed(() => Math.min(safeTotal.value, currentPage.value * safeSize.value))
const pageNumbers = computed(() => buildPageNumbers(currentPage.value, totalPages.value))

const normalizedSizeOptions = computed(() =>
  [...new Set((props.pageSizeOptions || []).map((n) => Math.floor(Number(n))).filter((n) => n > 0))],
)

function goPage(p) {
  if (typeof p !== 'number') return
  const clamped = Math.min(Math.max(1, p), totalPages.value)
  if (clamped === currentPage.value) return
  emit('update:page', clamped)
  emit('change', { page: clamped, pageSize: safeSize.value })
}

function setPageSize(size) {
  const nextSize = Math.max(1, Math.floor(Number(size) || 20))
  if (nextSize === safeSize.value) return
  const nextTotalPages = Math.max(1, Math.ceil(safeTotal.value / nextSize))
  const nextPage = Math.min(currentPage.value, nextTotalPages)
  emit('update:pageSize', nextSize)
  if (nextPage !== currentPage.value) emit('update:page', nextPage)
  emit('change', { page: nextPage, pageSize: nextSize })
}
</script>

<template>
  <div class="ge-pg" :class="{ 'is-compact': compact }">
    <div v-if="showTotal" class="ge-pg-summary ge-mono-num">
      {{ locale.pagination.summary(startItem, endItem, safeTotal) }}
    </div>

    <div class="ge-pg-ctrl">
      <div
        v-if="showSizeChanger && normalizedSizeOptions.length > 1"
        class="ge-pg-sizes"
        role="group"
      >
        <button
          v-for="opt in normalizedSizeOptions"
          :key="opt"
          type="button"
          class="ge-pg-size-btn ge-mono-num"
          :class="{ active: opt === safeSize }"
          :aria-pressed="opt === safeSize"
          :aria-label="locale.pagination.pageSize(opt)"
          @click="setPageSize(opt)"
        >
          {{ compact ? opt : locale.pagination.pageSize(opt) }}
        </button>
      </div>

      <nav
        v-if="totalPages > 1"
        class="ge-pg-pages"
        :aria-label="locale.pagination.navLabel"
      >
        <button
          type="button"
          class="ge-pg-btn"
          :disabled="currentPage <= 1"
          :aria-label="locale.pagination.prev"
          @click="goPage(currentPage - 1)"
        >
          <span class="ms sm" aria-hidden="true">chevron_left</span>
        </button>

        <template v-for="(p, idx) in pageNumbers" :key="`${p}-${idx}`">
          <span v-if="p === '…'" class="ge-pg-ellipsis" aria-hidden="true">…</span>
          <button
            v-else
            type="button"
            class="ge-pg-btn ge-mono-num"
            :class="{ active: p === currentPage }"
            :aria-current="p === currentPage ? 'page' : undefined"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
        </template>

        <button
          type="button"
          class="ge-pg-btn"
          :disabled="currentPage >= totalPages"
          :aria-label="locale.pagination.next"
          @click="goPage(currentPage + 1)"
        >
          <span class="ms sm" aria-hidden="true">chevron_right</span>
        </button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.ge-pg {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.ge-pg-summary {
  font-size: 12px;
  color: var(--ge-fg-muted);
}

.ge-pg-ctrl {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-left: auto;
}

.ge-pg-sizes {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: var(--ge-radius-pill);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
  gap: 2px;
}

.ge-pg-size-btn {
  height: 24px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--ge-radius-pill);
  background: transparent;
  color: var(--ge-fg-muted);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.14s var(--ge-ease), color 0.14s var(--ge-ease);
}

.ge-pg-size-btn:hover:not(.active) {
  background: var(--ge-hover);
  color: var(--ge-fg);
}

.ge-pg-size-btn.active {
  background: var(--ge-surface-lowest);
  color: var(--ge-fg);
  font-weight: 600;
  box-shadow: var(--ge-shadow-card);
}

.ge-pg-size-btn:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: 1px;
}

.ge-pg-pages {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.ge-pg-btn {
  min-width: 28px;
  height: 28px;
  padding: 0 6px;
  border-radius: var(--ge-radius-sm);
  border: 1px solid var(--ge-border);
  background: transparent;
  color: var(--ge-fg-muted);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s var(--ge-ease), color 0.14s var(--ge-ease),
    border-color 0.14s var(--ge-ease);
}

.ge-pg.is-compact .ge-pg-btn {
  min-width: 24px;
  height: 24px;
  padding: 0 5px;
  font-size: 11.5px;
}

.ge-pg.is-compact .ge-pg-size-btn {
  height: 20px;
  padding: 0 7px;
  font-size: 11px;
}

.ge-pg-btn:hover:not(:disabled):not(.active) {
  background: var(--ge-hover);
  color: var(--ge-fg);
}

.ge-pg-btn.active {
  background: var(--ge-primary);
  border-color: var(--ge-primary);
  color: var(--ge-on-primary);
  font-weight: 600;
}

.ge-pg-btn.active:hover:not(:disabled) {
  background: var(--ge-primary-hover);
  border-color: var(--ge-primary-hover);
  color: var(--ge-on-primary);
}

.ge-pg-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.ge-pg-btn:focus-visible {
  outline: 2px solid var(--ge-primary);
  outline-offset: 1px;
}

.ge-pg-ellipsis {
  min-width: 20px;
  text-align: center;
  font-size: 12px;
  color: var(--ge-fg-faint);
  user-select: none;
}

@media (max-width: 640px) {
  .ge-pg {
    justify-content: flex-start;
  }
  .ge-pg-ctrl {
    margin-left: 0;
  }
}
</style>
