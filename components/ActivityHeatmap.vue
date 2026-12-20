<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { buildActivityHeatmapGrid, computeAutoHeatmapWeeks } from '../utils/activityHeatmap.js'
import { useLocale } from '../utils/locale.js'

const props = defineProps({
  activeDates: { type: Array, default: () => [] },
  endDate: { type: String, default: '' },
  weeks: { type: Number, default: 16 },
  autoWeeks: { type: Boolean, default: false },
  minWeeks: { type: Number, default: 12 },
  maxWeeks: { type: Number, default: 52 },
  fluid: { type: Boolean, default: false },
  selectedDate: { type: String, default: '' },
  clickable: { type: Boolean, default: true },
  title: { type: String, default: '' },
  activeLabel: { type: String, default: '' },
  inactiveLabel: { type: String, default: '' },
  showLegend: { type: Boolean, default: true },
  showSummary: { type: Boolean, default: true },
  compact: { type: Boolean, default: false },
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['select'])
const locale = useLocale()

const scrollRef = ref(null)
const measuredWidth = ref(0)
let resizeObserver = null

function updateWidth(el) {
  if (!el) return
  const w = Math.floor(el.clientWidth || el.getBoundingClientRect?.().width || 0)
  if (w > 0 && w !== measuredWidth.value) {
    measuredWidth.value = w
  }
}

function attachObserver() {
  detachObserver()
  if (!props.autoWeeks || !scrollRef.value) return
  updateWidth(scrollRef.value)
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]
      const w = Math.floor(entry?.contentRect?.width || scrollRef.value?.clientWidth || 0)
      if (w > 0 && w !== measuredWidth.value) measuredWidth.value = w
    })
    resizeObserver.observe(scrollRef.value)
  }
}

function detachObserver() {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
}

onMounted(() => attachObserver())
onBeforeUnmount(() => detachObserver())
watch(() => props.autoWeeks, () => attachObserver())

const isFluid = computed(() => props.fluid || props.autoWeeks)

const resolvedWeeks = computed(() => {
  if (!props.autoWeeks) return props.weeks
  return computeAutoHeatmapWeeks({
    containerWidth: measuredWidth.value,
    compact: props.compact,
    minWeeks: props.minWeeks,
    maxWeeks: props.maxWeeks,
    fallbackWeeks: props.weeks,
  })
})

const resolvedActiveLabel = computed(() => props.activeLabel || locale.value.heatmap.activeLabel)
const resolvedInactiveLabel = computed(() => props.inactiveLabel || locale.value.heatmap.inactiveLabel)
const weekdayLabels = computed(() => locale.value.heatmap.weekdays)

const grid = computed(() =>
  buildActivityHeatmapGrid({
    activeDates: props.activeDates,
    endDate: props.endDate,
    weeks: resolvedWeeks.value,
    monthNames: locale.value.heatmap.months,
  }),
)

const summaryText = computed(() =>
  locale.value.heatmap.summary(grid.value.activeCount, grid.value.weeks),
)

const matrixStyle = computed(() => ({
  '--ge-hm-weeks': String(grid.value.weeks),
}))

function cellLabel(day) {
  const stateText = day.active ? resolvedActiveLabel.value : resolvedInactiveLabel.value
  return `${day.date} · ${stateText}`
}

function onSelectDay(day) {
  if (!props.clickable || day.isFuture) return
  emit('select', day.date)
}
</script>

<template>
  <div
    class="ge-hm"
    :class="{ 'is-compact': compact, 'is-fluid': isFluid }"
    role="region"
    :aria-label="ariaLabel || title || locale.heatmap.ariaLabel"
  >
    <div v-if="title || showSummary || showLegend" class="ge-hm-head">
      <div class="ge-hm-head-left">
        <span v-if="title" class="ge-hm-title">{{ title }}</span>
        <span v-if="showSummary" class="ge-hm-summary ge-mono-num">{{ summaryText }}</span>
      </div>
      <div v-if="showLegend" class="ge-hm-legend" aria-hidden="true">
        <span class="ge-hm-leg-item">
          <span class="ge-hm-swatch is-empty" />
          <span>{{ resolvedInactiveLabel }}</span>
        </span>
        <span class="ge-hm-leg-item">
          <span class="ge-hm-swatch is-active" />
          <span>{{ resolvedActiveLabel }}</span>
        </span>
      </div>
    </div>

    <div ref="scrollRef" class="ge-hm-scroll">
      <div class="ge-hm-matrix" :style="matrixStyle">
        <div class="ge-hm-weekdays" aria-hidden="true">
          <span class="ge-hm-month-spacer" />
          <span
            v-for="(wd, idx) in weekdayLabels"
            :key="idx"
            class="ge-hm-wd"
            :class="{ 'is-visible': idx === 0 || idx === 2 || idx === 4 }"
          >
            {{ idx === 0 || idx === 2 || idx === 4 ? wd : '' }}
          </span>
        </div>

        <div class="ge-hm-cols">
          <div v-for="col in grid.columns" :key="col.weekIndex" class="ge-hm-col">
            <span class="ge-hm-month" aria-hidden="true">{{ col.monthLabel }}</span>
            <template v-for="day in col.days" :key="day.date">
              <span v-if="day.isFuture" class="ge-hm-cell is-future" aria-hidden="true" />
              <button
                v-else-if="clickable"
                type="button"
                class="ge-hm-cell is-clickable"
                :class="{
                  'is-active': day.active,
                  'is-empty': !day.active,
                  'is-selected': selectedDate === day.date,
                }"
                :title="cellLabel(day)"
                :aria-label="cellLabel(day)"
                :aria-pressed="selectedDate === day.date"
                @click="onSelectDay(day)"
              />
              <span
                v-else
                role="img"
                class="ge-hm-cell"
                :class="{
                  'is-active': day.active,
                  'is-empty': !day.active,
                  'is-selected': selectedDate === day.date,
                }"
                :title="cellLabel(day)"
                :aria-label="cellLabel(day)"
              />
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ge-hm {
  --ge-hm-cell: 12px;
  --ge-hm-gap: 3px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.ge-hm.is-compact {
  --ge-hm-cell: 10px;
  --ge-hm-gap: 2.5px;
  gap: 6px;
}
.ge-hm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.ge-hm-head-left {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}
.ge-hm-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--ge-fg);
}
.ge-hm-summary {
  font-size: 12px;
  color: var(--ge-fg-muted);
}
.ge-hm-legend {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-size: 11.5px;
  color: var(--ge-fg-muted);
}
.ge-hm-leg-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.ge-hm-swatch {
  width: 10px;
  height: 10px;
  border-radius: 2.5px;
  display: inline-block;
  flex: none;
}
.ge-hm-swatch.is-empty {
  background: var(--ge-surface-high);
  box-shadow: inset 0 0 0 1px var(--ge-border);
}
.ge-hm-swatch.is-active {
  background: var(--ge-success);
}
.ge-hm-scroll {
  overflow-x: auto;
  padding: 3px 4px 4px;
}
.ge-hm.is-fluid .ge-hm-scroll {
  overflow-x: hidden;
  padding: 3px 4px 4px;
}
.ge-hm-matrix {
  display: inline-flex;
  align-items: stretch;
  gap: 6px;
}
.ge-hm.is-fluid .ge-hm-matrix {
  display: flex;
  width: 100%;
  padding-right: 0;
  box-sizing: border-box;
}
.ge-hm-weekdays {
  display: grid;
  grid-template-rows: 15px repeat(7, 1fr);
  gap: var(--ge-hm-gap);
  flex: none;
  width: 18px;
}
.ge-hm-month-spacer,
.ge-hm-month {
  height: 15px;
  line-height: 15px;
  font-size: 10.5px;
  color: var(--ge-fg-faint);
  white-space: nowrap;
}
.ge-hm-wd {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  font-size: 10px;
  line-height: 1;
  color: var(--ge-fg-faint);
}
.ge-hm-cols {
  display: flex;
  gap: var(--ge-hm-gap);
}
.ge-hm.is-fluid .ge-hm-cols {
  display: grid;
  flex: 1;
  min-width: 0;
  grid-template-columns: repeat(var(--ge-hm-weeks, 16), minmax(0, 1fr));
  gap: var(--ge-hm-gap);
}
.ge-hm-col {
  display: flex;
  flex-direction: column;
  gap: var(--ge-hm-gap);
  width: var(--ge-hm-cell);
  flex: none;
}
.ge-hm.is-fluid .ge-hm-col {
  width: auto;
  min-width: 0;
}
.ge-hm-month {
  overflow: visible;
}
.ge-hm-cell {
  width: var(--ge-hm-cell);
  height: var(--ge-hm-cell);
  padding: 0;
  border: 0;
  border-radius: 3px;
  display: block;
  flex: none;
  box-sizing: border-box;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.ge-hm.is-fluid .ge-hm-cell {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
}
.ge-hm-cell.is-empty {
  background: var(--ge-surface-high);
  box-shadow: inset 0 0 0 1px var(--ge-border);
}
.ge-hm-cell.is-active {
  background: var(--ge-success);
}
.ge-hm-cell.is-future {
  visibility: hidden;
  pointer-events: none;
}
.ge-hm-cell.is-clickable {
  cursor: pointer;
}
.ge-hm-cell.is-clickable:hover {
  transform: scale(1.14);
  box-shadow: 0 0 0 1.5px var(--ge-border-strong);
}
.ge-hm-cell.is-clickable:focus-visible {
  outline: 2px solid var(--ge-fg);
  outline-offset: 1px;
}
.ge-hm-cell.is-selected,
.ge-hm-cell.is-clickable.is-selected:hover {
  box-shadow: 0 0 0 1.5px var(--ge-surface-lowest), 0 0 0 2.5px var(--ge-fg);
}
</style>
