<script setup>
import { computed, ref, watch } from 'vue'
import Checkbox from './Checkbox.vue'
import Pagination from './Pagination.vue'
import Skeleton from './Skeleton.vue'
import EmptyState from './EmptyState.vue'
import { paginateItems } from '../utils/pagination.js'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  items: { type: Array, default: () => [] },
  rowKey: { type: [String, Function], default: 'id' },
  columns: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  pageSize: { type: Number, default: 0 },
  pageSizeOptions: { type: Array, default: () => [10, 20, 50] },
  showPagination: { type: Boolean, default: true },
  selectable: { type: Boolean, default: false },
  selectedKeys: { type: Array, default: () => [] },
  rowSelectable: { type: Function, default: null },
  compact: { type: Boolean, default: false },
  rowClickable: { type: Boolean, default: false },
  rowClass: { type: Function, default: null },
  emptyIcon: { type: String, default: 'inbox' },
  emptyTitle: { type: String, default: '' },
  emptyDescription: { type: String, default: '' },
})

const emit = defineEmits(['update:selectedKeys', 'row-click'])

const locale = useLocale()

const currentPage = ref(1)
const currentSize = ref(props.pageSize > 0 ? Math.max(1, Math.floor(Number(props.pageSize))) : 0)
const localSelected = ref(Array.isArray(props.selectedKeys) ? [...props.selectedKeys] : [])

watch(
  () => props.pageSize,
  (val) => {
    const next = val > 0 ? Math.max(1, Math.floor(Number(val))) : 0
    if (next !== currentSize.value) {
      currentSize.value = next
      currentPage.value = 1
    }
  },
)

watch(
  () => props.selectedKeys,
  (val) => {
    localSelected.value = Array.isArray(val) ? [...val] : []
  },
  { deep: true },
)

const selectedSet = computed(() => new Set(localSelected.value))

function updateSelection(next) {
  localSelected.value = next
  emit('update:selectedKeys', next)
}

function keyOf(item, index = 0) {
  if (typeof props.rowKey === 'function') return props.rowKey(item, index)
  return item?.[props.rowKey] ?? item?.id ?? index
}

function canSelectRow(item) {
  if (!props.selectable) return false
  if (typeof props.rowSelectable === 'function') return Boolean(props.rowSelectable(item))
  return true
}

const safeItems = computed(() => (Array.isArray(props.items) ? props.items : []))
const isPaginated = computed(() => props.showPagination && currentSize.value > 0)

const paged = computed(() => {
  if (!isPaginated.value) {
    return {
      page: 1,
      pageSize: Math.max(1, safeItems.value.length),
      total: safeItems.value.length,
      totalPages: 1,
      start: safeItems.value.length ? 1 : 0,
      end: safeItems.value.length,
      slice: safeItems.value,
    }
  }
  return paginateItems(safeItems.value, currentPage.value, currentSize.value)
})

const pageOffset = computed(() => Math.max(0, paged.value.start - 1))

watch(
  () => [safeItems.value.length, currentSize.value],
  () => {
    if (!isPaginated.value) {
      currentPage.value = 1
      return
    }
    const maxPage = Math.max(1, Math.ceil(safeItems.value.length / Math.max(1, currentSize.value)))
    if (currentPage.value > maxPage) currentPage.value = maxPage
  },
)

// Prune stale selections when underlying items change
watch(
  () => props.items,
  (list) => {
    if (!props.selectable || !localSelected.value.length) return
    const valid = new Set()
    const rows = Array.isArray(list) ? list : []
    for (let i = 0; i < rows.length; i += 1) {
      if (canSelectRow(rows[i])) valid.add(keyOf(rows[i], i))
    }
    const next = localSelected.value.filter((k) => valid.has(k))
    if (next.length !== localSelected.value.length) updateSelection(next)
  },
)

const pageSelectableKeys = computed(() => {
  if (!props.selectable) return []
  return paged.value.slice
    .map((item, idx) => ({ item, key: keyOf(item, pageOffset.value + idx) }))
    .filter(({ item }) => canSelectRow(item))
    .map(({ key }) => key)
})

const allPageSelected = computed(
  () =>
    pageSelectableKeys.value.length > 0 &&
    pageSelectableKeys.value.every((k) => selectedSet.value.has(k)),
)

const somePageSelected = computed(
  () =>
    pageSelectableKeys.value.some((k) => selectedSet.value.has(k)) && !allPageSelected.value,
)

function toggleSelectAllPage() {
  if (!pageSelectableKeys.value.length) return
  const next = new Set(localSelected.value)
  if (allPageSelected.value) {
    for (const k of pageSelectableKeys.value) next.delete(k)
  } else {
    for (const k of pageSelectableKeys.value) next.add(k)
  }
  updateSelection([...next])
}

function toggleSelectRow(item, index) {
  if (!canSelectRow(item)) return
  const key = keyOf(item, index)
  const next = new Set(localSelected.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  updateSelection([...next])
}

const minPageSizeOption = computed(() => {
  const nums = (props.pageSizeOptions || []).map(Number).filter((n) => n > 0)
  return nums.length ? Math.min(...nums) : currentSize.value
})

const showPagerFooter = computed(
  () =>
    isPaginated.value &&
    !props.loading &&
    paged.value.total > 0 &&
    (paged.value.totalPages > 1 || paged.value.total > minPageSizeOption.value),
)

function onRowClick(item, index) {
  if (!props.rowClickable) return
  emit('row-click', item, index)
}

function resetPage() {
  currentPage.value = 1
}

defineExpose({ resetPage })
</script>

<template>
  <div class="ge-dt" :class="{ 'is-compact': compact }">
    <div v-if="loading && !safeItems.length" class="ge-dt-skel" aria-busy="true">
      <Skeleton v-for="i in 5" :key="i" variant="rect" height="44px" />
    </div>

    <div v-else-if="!safeItems.length" class="ge-dt-empty">
      <slot name="empty">
        <EmptyState
          :icon="emptyIcon || 'inbox'"
          :title="emptyTitle || locale.table.emptyTitle"
          :description="emptyDescription"
          compact
        />
      </slot>
    </div>

    <div v-else class="ge-table-wrap ge-dt-wrap" :class="{ 'is-flat': compact }">
      <table class="ge-table ge-dt-table">
        <thead>
          <tr>
            <th v-if="selectable" class="ge-dt-chk-col">
              <Checkbox
                size="sm"
                :model-value="allPageSelected"
                :indeterminate="somePageSelected"
                :disabled="!pageSelectableKeys.length"
                :aria-label="locale.table.selectAll"
                @update:model-value="toggleSelectAllPage"
              />
            </th>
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
            @click="onRowClick(item, pageOffset + idx)"
          >
            <td v-if="selectable" class="ge-dt-chk-col" @click.stop>
              <Checkbox
                size="sm"
                :model-value="selectedSet.has(keyOf(item, pageOffset + idx))"
                :disabled="!canSelectRow(item)"
                :aria-label="locale.table.selectRow"
                @update:model-value="toggleSelectRow(item, pageOffset + idx)"
              />
            </td>
            <td
              v-for="col in columns"
              :key="col.key"
              :class="col.align ? `align-${col.align}` : undefined"
            >
              <slot :name="`cell-${col.key}`" :item="item" :index="pageOffset + idx">
                {{ item?.[col.key] ?? '' }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Pagination
      v-if="showPagerFooter"
      v-model:page="currentPage"
      v-model:page-size="currentSize"
      :total="paged.total"
      :page-size-options="pageSizeOptions"
      :show-size-changer="pageSizeOptions.length > 1"
      :compact="compact"
    />

    <div v-if="$slots.footer" class="ge-dt-footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.ge-dt {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.ge-dt-skel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ge-dt-wrap.is-flat {
  box-shadow: none;
}

.ge-dt.is-compact .ge-dt-table th {
  padding: 9px 12px;
}

.ge-dt.is-compact .ge-dt-table td {
  padding: 9px 12px;
}

.ge-dt-chk-col {
  width: 40px;
  padding-right: 0 !important;
  text-align: center;
}

.ge-dt-table th.align-right,
.ge-dt-table td.align-right {
  text-align: right;
}

.ge-dt-table th.align-center,
.ge-dt-table td.align-center {
  text-align: center;
}

.ge-dt-table tbody tr.is-dimmed {
  opacity: 0.54;
}

.ge-dt-table tbody tr.is-selected {
  background: color-mix(in srgb, var(--ge-primary) 5%, transparent);
}

.ge-dt-table tbody tr.is-clickable {
  cursor: pointer;
}

.ge-dt-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
