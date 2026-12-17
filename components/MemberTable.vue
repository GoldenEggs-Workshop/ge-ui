<script setup>
import { computed, ref, useSlots, watch } from 'vue'
import Avatar from './Avatar.vue'
import DataTable from './DataTable.vue'
import FilterBar from './FilterBar.vue'
import SearchInput from './SearchInput.vue'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  items: { type: Array, default: () => [] },
  rowKey: { type: [String, Function], default: 'id' },
  columns: { type: Array, default: () => [] },
  showMemberColumn: { type: Boolean, default: true },
  memberLabel: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  searchable: { type: Boolean, default: true },
  search: { type: String, default: undefined },
  searchPlaceholder: { type: String, default: '' },
  searchWidth: { type: String, default: '240px' },
  filterFn: { type: Function, default: null },
  pageSize: { type: Number, default: 20 },
  pageSizeOptions: { type: Array, default: () => [10, 20, 50, 100] },
  showPagination: { type: Boolean, default: true },
  refreshable: { type: Boolean, default: false },
  refreshing: { type: Boolean, default: false },
  emptyIcon: { type: String, default: 'group' },
  emptyTitle: { type: String, default: '' },
  emptyFilteredTitle: { type: String, default: '' },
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
const locale = useLocale()

const localSearch = ref('')
const localSelected = ref([])
const tableRef = ref(null)

const resolvedMemberLabel = computed(() => props.memberLabel || locale.value.table.memberColumn)
const resolvedSearchPlaceholder = computed(() => props.searchPlaceholder || locale.value.table.searchPlaceholder)
const resolvedEmptyTitle = computed(() => props.emptyTitle || locale.value.table.emptyTitle)
const resolvedEmptyFilteredTitle = computed(() => props.emptyFilteredTitle || locale.value.table.emptyFilteredTitle)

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

watch(query, () => {
  tableRef.value?.resetPage?.()
})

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

const selectedItems = computed(() => {
  if (!props.selectable || !selectedSet.value.size) return []
  return (props.items || []).filter((item, idx) => selectedSet.value.has(keyOf(item, idx)))
})

const filteredKeySet = computed(() => {
  const set = new Set()
  const list = filteredItems.value
  for (let i = 0; i < list.length; i += 1) {
    set.add(keyOf(list[i], i))
  }
  return set
})

const visibleSelectedKeys = computed(() =>
  selectedList.value.filter((k) => filteredKeySet.value.has(k)),
)

function onSelectedKeysChange(nextFiltered) {
  const incoming = Array.isArray(nextFiltered) ? nextFiltered : []
  const kept = selectedList.value.filter((k) => !filteredKeySet.value.has(k))
  const merged = [...new Set([...kept, ...incoming])]
  const unchanged =
    merged.length === selectedList.value.length &&
    merged.every((k, i) => k === selectedList.value[i])
  if (!unchanged) selectedList.value = merged
}

function clearSelection() {
  selectedList.value = []
}

const tableColumns = computed(() => {
  const cols = Array.isArray(props.columns) ? props.columns : []
  if (!props.showMemberColumn) return cols
  return [{ key: '__member', label: resolvedMemberLabel.value }, ...cols]
})

function displayNameOf(item) {
  return item?.name || item?.open_id || item?.id || '—'
}

const hasLeftFilters = computed(() => Boolean(slots.filters))
const showToolbar = computed(
  () => props.searchable || props.refreshable || hasLeftFilters.value || Boolean(slots['toolbar-right']),
)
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
          :placeholder="resolvedSearchPlaceholder"
          :aria-label="resolvedSearchPlaceholder"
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
            :placeholder="resolvedSearchPlaceholder"
            :aria-label="resolvedSearchPlaceholder"
          />
        </template>
        <button
          v-if="refreshable"
          type="button"
          class="ge-icon-btn sm"
          :disabled="refreshing || loading"
          :title="locale.table.refresh"
          :aria-label="locale.table.refresh"
          @click="emit('refresh')"
        >
          <span class="ms" :class="{ 'ge-mt-spin': refreshing || loading }" aria-hidden="true">refresh</span>
        </button>
      </template>
    </FilterBar>

    <div
      v-if="selectable && selectedItems.length > 0"
      class="ge-mt-bulk"
      role="region"
      :aria-label="locale.common.selectedCount(selectedItems.length)"
    >
      <div class="ge-mt-bulk-info">
        <span class="ge-mt-bulk-cnt ge-mono-num">{{ locale.common.selectedCount(selectedItems.length) }}</span>
        <button type="button" class="ge-btn text sm" @click="clearSelection">
          {{ locale.common.clear }}
        </button>
      </div>
      <div class="ge-mt-bulk-acts">
        <slot name="bulk-actions" :selected="selectedItems" :keys="selectedList" :clear="clearSelection" />
      </div>
    </div>

    <DataTable
      ref="tableRef"
      :items="filteredItems"
      :row-key="keyOf"
      :columns="tableColumns"
      :loading="loading && !items.length"
      :page-size="pageSize"
      :page-size-options="pageSizeOptions"
      :show-pagination="showPagination"
      :selectable="selectable"
      :selected-keys="visibleSelectedKeys"
      :row-selectable="rowSelectable"
      :compact="compact"
      :row-clickable="rowClickable"
      :row-class="rowClass"
      :empty-icon="emptyIcon || 'group'"
      :empty-title="items.length || hasActiveFilter ? resolvedEmptyFilteredTitle : resolvedEmptyTitle"
      :empty-description="emptyDescription"
      @update:selected-keys="onSelectedKeysChange"
      @row-click="(item, idx) => emit('row-click', item, idx)"
    >
      <template v-if="showMemberColumn" #cell-__member="{ item }">
        <div class="ge-mt-user">
          <Avatar :src="item?.avatar" :name="displayNameOf(item)" :size="32" />
          <div class="ge-mt-meta">
            <div class="ge-mt-name-row">
              <span class="ge-mt-name">{{ displayNameOf(item) }}</span>
              <slot name="member-badges" :item="item" />
            </div>
            <div v-if="$slots['member-sub'] || item?.sub" class="ge-mt-sub">
              <slot name="member-sub" :item="item">{{ item.sub }}</slot>
            </div>
          </div>
        </div>
      </template>

      <template v-for="col in columns" :key="col.key" #[`cell-${col.key}`]="slotProps">
        <slot :name="`cell-${col.key}`" v-bind="slotProps">{{ slotProps.item?.[col.key] ?? '' }}</slot>
      </template>

      <template v-if="$slots.empty" #empty>
        <slot name="empty" />
      </template>

      <template v-if="$slots.footer" #footer>
        <slot name="footer" />
      </template>
    </DataTable>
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
  border-radius: var(--ge-radius-lg);
  border: 1px solid var(--ge-border-strong);
  background: var(--ge-surface-low);
}
.ge-mt-bulk-info {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.ge-mt-bulk-cnt {
  font-size: 13px;
  font-weight: 600;
  color: var(--ge-fg);
}
.ge-mt-bulk-acts {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.ge-mt :deep(tr.is-dimmed) {
  opacity: 0.54;
}
.ge-mt-user {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 170px;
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
  color: var(--ge-fg);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ge-mt-sub {
  font-size: 12px;
  color: var(--ge-fg-faint);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ge-mt-spin {
  animation: ge-mt-spin 0.9s linear infinite;
}
@keyframes ge-mt-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
