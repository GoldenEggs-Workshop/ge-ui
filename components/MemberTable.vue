<script setup>
import { computed, ref, useSlots, watch } from 'vue'
import FilterBar from './FilterBar.vue'
import SearchInput from './SearchInput.vue'
import M3Select from './M3Select.vue'
import EmptyState from './EmptyState.vue'
import { buildPageNumbers, paginateItems } from '../utils/pagination.js'

const props = defineProps({
  items: { type: Array, default: () => [] },
  rowKey: { type: [String, Function], default: 'id' },
  columns: { type: Array, default: () => [] },
  showMemberColumn: { type: Boolean, default: true },
  memberLabel: { type: String, default: '成员' },
  loading: { type: Boolean, default: false },
  searchable: { type: Boolean, default: true },
  search: { type: String, default: undefined },
  searchPlaceholder: { type: String, default: '搜索成员…' },
  searchWidth: { type: String, default: '240px' },
  filterFn: { type: Function, default: null },
  pageSize: { type: Number, default: 20 },
  pageSizeOptions: { type: Array, default: () => [10, 20, 50, 100] },
  showPagination: { type: Boolean, default: true },
  refreshable: { type: Boolean, default: false },
  refreshing: { type: Boolean, default: false },
  emptyIcon: { type: String, default: 'group' },
  emptyTitle: { type: String, default: '暂无成员' },
  emptyFilteredTitle: { type: String, default: '没有匹配的成员' },
  emptyDescription: { type: String, default: '' },
  compact: { type: Boolean, default: false },
  rowClickable: { type: Boolean, default: false },
  rowClass: { type: Function, default: null },
  selectable: { type: Boolean, default: false },
  selectedKeys: { type: Array, default: undefined },
  rowSelectable: { type: Function, default: null },
})

const emit = defineEmits(['update:search', 'update:selectedKeys', 'refresh', 'row-click'])
const slots = useSlots()

const localSearch = ref('')
const localSelected = ref([])
const currentPage = ref(1)
const currentSize = ref(Math.max(1, Number(props.pageSize) || 20))

watch(
  () => props.pageSize,
  (val) => {
    const n = Math.max(1, Number(val) || 20)
    if (n !== currentSize.value) currentSize.value = n
  },
)

const query = computed({
  get: () => (props.search !== undefined ? props.search : localSearch.value),
  set: (val) => {
    if (props.search !== undefined) emit('update:search', val)
    else localSearch.value = val
  },
})

const selectedList = computed({
  get: () => (props.selectedKeys !== undefined ? props.selectedKeys : localSelected.value),
  set: (val) => {
    const next = Array.isArray(val) ? val : []
    if (props.selectedKeys !== undefined) emit('update:selectedKeys', next)
    else localSelected.value = next
  },
})

const selectedSet = computed(() => new Set(selectedList.value))

function keyOf(item, index = 0) {
  if (typeof props.rowKey === 'function') return props.rowKey(item, index)
  return item?.[props.rowKey] ?? item?.open_id ?? item?.id ?? index
}

function canSelectRow(item) {
  if (!props.selectable) return false
  if (typeof props.rowSelectable === 'function') return Boolean(props.rowSelectable(item))
  return true
}

function defaultMatches(item, q) {
  const hay = [item?.name, item?.sub, item?.searchText, item?.open_id, item?.id]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return hay.includes(q)
}

const filteredItems = computed(() => {
  const list = Array.isArray(props.items) ? props.items : []
  const q = String(query.value || '').trim().toLowerCase()
  if (!q) return list
  const matcher = typeof props.filterFn === 'function' ? props.filterFn : defaultMatches
  return list.filter((item) => matcher(item, q))
})

const hasActiveFilter = computed(() => Boolean(String(query.value || '').trim()))

const paged = computed(() => {
  if (!props.showPagination) {
    return {
      page: 1,
      pageSize: Math.max(1, filteredItems.value.length),
      total: filteredItems.value.length,
      totalPages: 1,
      start: filteredItems.value.length ? 1 : 0,
      end: filteredItems.value.length,
      slice: filteredItems.value,
    }
  }
  return paginateItems(filteredItems.value, currentPage.value, currentSize.value)
})

const pageNumbers = computed(() => buildPageNumbers(paged.value.page, paged.value.totalPages))

const sizeSelectOptions = computed(() =>
  props.pageSizeOptions.map((n) => ({ value: Number(n), label: `${n} 条/页` })),
)

// Prune stale selections when underlying items change
watch(
  () => props.items,
  (list) => {
    if (!props.selectable || !selectedList.value.length) return
    const valid = new Set()
    for (let i = 0; i < (list || []).length; i += 1) {
      const item = list[i]
      if (canSelectRow(item)) valid.add(keyOf(item, i))
    }
    const next = selectedList.value.filter((k) => valid.has(k))
    if (next.length !== selectedList.value.length) selectedList.value = next
  },
)

watch(query, () => {
  currentPage.value = 1
})

watch(
  () => [filteredItems.value.length, currentSize.value, query.value],
  () => {
    const maxPage = Math.max(1, Math.ceil(filteredItems.value.length / Math.max(1, currentSize.value)))
    if (currentPage.value > maxPage) currentPage.value = maxPage
  },
)

const pageOffset = computed(() => Math.max(0, paged.value.start - 1))

const pageSelectableKeys = computed(() => {
  if (!props.selectable) return []
  return paged.value.slice
    .map((item, idx) => ({ item, key: keyOf(item, pageOffset.value + idx) }))
    .filter(({ item }) => canSelectRow(item))
    .map(({ key }) => key)
})

const allPageSelected = computed(
  () => pageSelectableKeys.value.length > 0 && pageSelectableKeys.value.every((k) => selectedSet.value.has(k)),
)

const somePageSelected = computed(
  () => pageSelectableKeys.value.some((k) => selectedSet.value.has(k)) && !allPageSelected.value,
)

const selectedItems = computed(() => {
  if (!props.selectable || !selectedSet.value.size) return []
  return (props.items || []).filter((item, idx) => selectedSet.value.has(keyOf(item, idx)))
})

function toggleSelectAllPage() {
  if (!pageSelectableKeys.value.length) return
  const next = new Set(selectedList.value)
  if (allPageSelected.value) {
    for (const k of pageSelectableKeys.value) next.delete(k)
  } else {
    for (const k of pageSelectableKeys.value) next.add(k)
  }
  selectedList.value = [...next]
}

function toggleSelectRow(item, idx) {
  if (!canSelectRow(item)) return
  const k = keyOf(item, idx)
  const next = new Set(selectedList.value)
  if (next.has(k)) next.delete(k)
  else next.add(k)
  selectedList.value = [...next]
}

function clearSelection() {
  selectedList.value = []
}

const hasLeftFilters = computed(() => Boolean(slots.filters))
const showToolbar = computed(
  () => props.searchable || props.refreshable || hasLeftFilters.value || Boolean(slots['toolbar-right']),
)

const showPagerFooter = computed(
  () =>
    props.showPagination &&
    !props.loading &&
    filteredItems.value.length > 0 &&
    (paged.value.totalPages > 1 || filteredItems.value.length > Math.min(...props.pageSizeOptions)),
)

function initialOf(item) {
  const raw = String(item?.name || item?.id || item?.open_id || '?').trim()
  return raw ? raw.slice(0, 1).toUpperCase() : '?'
}

function goPage(p) {
  if (typeof p !== 'number') return
  const clamped = Math.min(Math.max(1, p), paged.value.totalPages)
  currentPage.value = clamped
}

function onRowClick(item) {
  if (!props.rowClickable) return
  emit('row-click', item)
}
</script>

<template>
  <div class="ge-mt" :class="{ 'is-compact': compact }">
    <FilterBar v-if="showToolbar" :compact="compact">
      <template v-if="hasLeftFilters">
        <slot name="filters" />
      </template>
      <template v-else>
        <SearchInput
          v-if="searchable"
          v-model="query"
          :width="searchWidth"
          :placeholder="searchPlaceholder"
          aria-label="搜索成员"
        />
        <slot name="toolbar-right" />
      </template>

      <template #right>
        <template v-if="hasLeftFilters">
          <slot name="toolbar-right" />
          <SearchInput
            v-if="searchable"
            v-model="query"
            :width="searchWidth"
            :placeholder="searchPlaceholder"
            aria-label="搜索成员"
          />
        </template>
        <button
          v-if="refreshable"
          type="button"
          class="m3-icon-btn sm"
          :disabled="refreshing || loading"
          title="刷新列表"
          aria-label="刷新列表"
          @click="emit('refresh')"
        >
          <span class="ms" :class="{ 'ge-mt-spin': refreshing || loading }" aria-hidden="true">refresh</span>
        </button>
      </template>
    </FilterBar>

    <div v-if="selectable && selectedItems.length > 0" class="ge-mt-bulk" role="region" aria-label="批量操作">
      <div class="ge-mt-bulk-info">
        <span class="ge-mt-bulk-cnt mono-num">已选 {{ selectedItems.length }} 人</span>
        <button type="button" class="m3-btn text sm" @click="clearSelection">取消选择</button>
      </div>
      <div class="ge-mt-bulk-acts">
        <slot name="bulk-actions" :selected="selectedItems" :keys="selectedList" :clear="clearSelection" />
      </div>
    </div>

    <div v-if="loading && !items.length" class="ge-mt-skel" aria-busy="true">
      <span v-for="i in 5" :key="i" class="m3-skel ge-mt-skel-row" />
    </div>

    <EmptyState
      v-else-if="!filteredItems.length"
      :icon="emptyIcon"
      :title="items.length || hasActiveFilter ? emptyFilteredTitle : emptyTitle"
      :description="emptyDescription"
      compact
    />

    <div v-else class="m3-table-wrap" :class="{ 'ge-mt-flat': compact }">
      <table class="m3-table ge-mt-table">
        <thead>
          <tr>
            <th v-if="selectable" class="ge-mt-chk-col">
              <input
                type="checkbox"
                class="ge-mt-chk"
                :checked="allPageSelected"
                :indeterminate.prop="somePageSelected"
                :disabled="!pageSelectableKeys.length"
                aria-label="全选当前页"
                @change="toggleSelectAllPage"
              />
            </th>
            <th v-if="showMemberColumn">{{ memberLabel }}</th>
            <th
              v-for="col in columns"
              :key="col.key"
              :style="col.width ? { width: col.width } : undefined"
              :class="col.align ? `align-${col.align}` : undefined"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, idx) in paged.slice"
            :key="keyOf(item, pageOffset + idx)"
            :class="[
              {
                'is-clickable': rowClickable,
                'is-dimmed': Boolean(item?.dimmed),
                'is-selected': selectable && selectedSet.has(keyOf(item, pageOffset + idx)),
              },
              rowClass ? rowClass(item) : null,
            ]"
            @click="onRowClick(item)"
          >
            <td v-if="selectable" class="ge-mt-chk-col" @click.stop>
              <input
                type="checkbox"
                class="ge-mt-chk"
                :checked="selectedSet.has(keyOf(item, pageOffset + idx))"
                :disabled="!canSelectRow(item)"
                :aria-label="`选择 ${item?.name || item?.open_id || item?.id || '该成员'}`"
                @change="toggleSelectRow(item, pageOffset + idx)"
              />
            </td>
            <td v-if="showMemberColumn" class="ge-mt-member-td">
              <div class="ge-mt-user">
                <img
                  v-if="item?.avatar"
                  :src="item.avatar"
                  referrerpolicy="no-referrer"
                  alt=""
                  class="ge-mt-ava"
                />
                <span v-else class="ge-mt-ava ph">{{ initialOf(item) }}</span>
                <div class="ge-mt-meta">
                  <div class="ge-mt-name-row">
                    <span class="ge-mt-name">{{ item?.name || item?.open_id || item?.id || '未命名' }}</span>
                    <slot name="member-badges" :item="item" />
                  </div>
                  <div v-if="$slots['member-sub'] || item?.sub" class="ge-mt-sub">
                    <slot name="member-sub" :item="item">{{ item.sub }}</slot>
                  </div>
                </div>
              </div>
            </td>
            <td
              v-for="col in columns"
              :key="col.key"
              :class="col.align ? `align-${col.align}` : undefined"
            >
              <slot :name="`cell-${col.key}`" :item="item">{{ item?.[col.key] ?? '' }}</slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showPagerFooter" class="ge-mt-pager">
      <div class="ge-mt-summary mono-num">
        第 {{ paged.start }}–{{ paged.end }} 条，共 {{ paged.total }} 条
      </div>
      <div class="ge-mt-pager-ctrl">
        <M3Select
          v-model="currentSize"
          :options="sizeSelectOptions"
          size="xs"
          inline
          aria-label="每页显示条数"
        />
        <div v-if="paged.totalPages > 1" class="ge-mt-pages" role="navigation" aria-label="分页">
          <button
            type="button"
            class="ge-pg-btn"
            :disabled="paged.page <= 1"
            aria-label="上一页"
            @click="goPage(paged.page - 1)"
          >
            <span class="ms sm" aria-hidden="true">chevron_left</span>
          </button>
          <template v-for="(p, idx) in pageNumbers" :key="`${p}-${idx}`">
            <span v-if="p === '…'" class="ge-pg-ellipsis" aria-hidden="true">…</span>
            <button
              v-else
              type="button"
              class="ge-pg-btn mono-num"
              :class="{ active: p === paged.page }"
              :aria-current="p === paged.page ? 'page' : undefined"
              @click="goPage(p)"
            >
              {{ p }}
            </button>
          </template>
          <button
            type="button"
            class="ge-pg-btn"
            :disabled="paged.page >= paged.totalPages"
            aria-label="下一页"
            @click="goPage(paged.page + 1)"
          >
            <span class="ms sm" aria-hidden="true">chevron_right</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ge-mt {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ge-mt-bulk {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  flex-wrap: wrap;
  padding: 9px 14px;
  border-radius: var(--ss-radius-lg);
  border: 1px solid var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-low);
}
.ge-mt-bulk-info {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.ge-mt-bulk-cnt {
  font-size: 13px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}
.ge-mt-bulk-acts {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.ge-mt-chk-col {
  width: 40px;
  padding-right: 0 !important;
  text-align: center;
}
.ge-mt-chk {
  width: 15px;
  height: 15px;
  margin: 0;
  vertical-align: middle;
  accent-color: var(--md-sys-color-primary);
  cursor: pointer;
}
.ge-mt-chk:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.ge-mt-skel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ge-mt-skel-row {
  height: 48px;
  border-radius: var(--ss-radius-md);
}
.ge-mt-flat {
  box-shadow: none;
}
.ge-mt-table th.align-right,
.ge-mt-table td.align-right {
  text-align: right;
}
.ge-mt-table th.align-center,
.ge-mt-table td.align-center {
  text-align: center;
}
.ge-mt-table tr.is-dimmed {
  opacity: 0.54;
}
.ge-mt-table tr.is-selected {
  background: color-mix(in srgb, var(--md-sys-color-primary) 5%, transparent);
}
.ge-mt-table tr.is-clickable {
  cursor: pointer;
}
.ge-mt-member-td {
  min-width: 190px;
}
.ge-mt-user {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}
.ge-mt-ava {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
  box-shadow: 0 0 0 1px var(--ss-line);
}
.ge-mt-ava.ph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12.5px;
  font-weight: 600;
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  box-shadow: none;
}
.ge-mt-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.ge-mt-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.ge-mt-name {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ge-mt-sub {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-faint);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ge-mt-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 2px 2px 0;
}
.ge-mt-summary {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-mt-pager-ctrl {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.ge-mt-pages {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.ge-pg-btn {
  min-width: 28px;
  height: 28px;
  padding: 0 6px;
  border-radius: var(--ss-radius-sm);
  border: 1px solid var(--ss-line);
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}
.ge-pg-btn:hover:not(:disabled):not(.active) {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}
.ge-pg-btn.active {
  background: var(--md-sys-color-primary);
  border-color: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  font-weight: 600;
}
.ge-pg-btn.active:hover:not(:disabled) {
  background: var(--md-sys-color-primary-hover);
  border-color: var(--md-sys-color-primary-hover);
  color: var(--md-sys-color-on-primary);
}
.ge-pg-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.ge-pg-ellipsis {
  min-width: 20px;
  text-align: center;
  font-size: 12px;
  color: var(--md-sys-color-on-surface-faint);
  user-select: none;
}
.ge-mt-spin {
  animation: ge-mt-spin 0.9s linear infinite;
}
@keyframes ge-mt-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (max-width: 640px) {
  .ge-mt-pager {
    justify-content: flex-start;
  }
}
</style>
