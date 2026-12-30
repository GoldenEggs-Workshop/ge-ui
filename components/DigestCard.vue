<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import Avatar from './Avatar.vue'
import GeSelect from './Select.vue'
import StatusBadge from './StatusBadge.vue'
import { formatElapsedDuration } from '../utils/activityHeatmap.js'
import { useLocale } from '../utils/locale.js'
import { toast } from '../utils/toast.js'
import { sanitizeHref } from '../utils/url.js'

const props = defineProps({
  report: { type: Object, default: null },
  fallbackMeta: { type: Object, default: null },
  date: { type: String, default: '' },
  showHeader: { type: Boolean, default: true },
  href: { type: String, default: '' },
  canOpen: { type: Boolean, default: false },
  canEdit: { type: Boolean, default: false },
  allowGenerate: { type: Boolean, default: true },
  ready: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  activeRun: { type: Object, default: null },
  loadVersions: { type: Function, default: null },
  sourceLabels: { type: Object, default: () => ({}) },
  statusLabels: {
    type: Object,
    default: () => ({
      done: '已完成',
      in_progress: '进行中',
      planned: '计划中',
      discussed: '讨论中',
      blocked: '阻塞',
      dropped: '已放弃',
    }),
  },
  versionLabels: {
    type: Object,
    default: () => ({
      auto: '自动生成',
      manual: '手动生成',
      revision: '修订',
    }),
  },
  sourcesSummary: { type: [Array, Function], default: null },
  generateLabel: { type: String, default: '' },
  reviseLabel: { type: String, default: '' },
  emptyTitle: { type: String, default: '' },
  emptyDescription: { type: String, default: '' },
})

const emit = defineEmits(['open', 'generate', 'revise', 'cancel-pending'])
const locale = useLocale()
const isEn = computed(() => locale.value.code === 'en-US')

const versions = ref(null)
const activeVersionNum = ref(null)
const loadingHistory = ref(false)
const rawOpen = ref(false)
const nowTick = ref(Date.now())
let tickTimer = null

const isBusy = computed(() => Boolean(props.busy || props.activeRun))

function syncTickTimer(active) {
  if (active) {
    nowTick.value = Date.now()
    if (!tickTimer) {
      tickTimer = setInterval(() => {
        nowTick.value = Date.now()
      }, 1000)
    }
  } else if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
  }
}

watch(
  () => Boolean(props.activeRun || props.busy),
  (active) => syncTickTimer(active),
  { immediate: true },
)

onBeforeUnmount(() => {
  if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
  }
})

const activeRunBanner = computed(() => {
  const run = props.activeRun
  if (!run && !props.busy) return null
  const isQueued = run?.status === 'queued' || run?.stage === 'queued'
  const stageKey = run?.stage || (isQueued ? 'queued' : '')
  const stageMap = locale.value.digest.stages || {}
  const stageText =
    run?.label ||
    (stageKey && stageMap[stageKey]) ||
    (isQueued ? locale.value.digest.queuedLabel : locale.value.digest.runningLabel)
  const startRaw = run?.startedAt || run?.createdAt || null
  const startMs = startRaw ? Date.parse(startRaw) : NaN
  const elapsedSec = Number.isFinite(startMs) ? Math.max(0, Math.floor((nowTick.value - startMs) / 1000)) : null
  const elapsedText =
    elapsedSec != null
      ? locale.value.digest.elapsedLabel(formatElapsedDuration(elapsedSec, locale.value.code))
      : ''
  return {
    queued: isQueued,
    stageText,
    elapsedText,
  }
})

watch(
  () => [props.report?.id, props.report?.currentVersion, props.report?.updatedAt],
  () => {
    versions.value = null
    activeVersionNum.value = null
  },
)

function versionSourceLabel(source) {
  if (!source) return ''
  return props.versionLabels?.[source] || source
}

const versionOptions = computed(() =>
  (versions.value || []).map((v) => ({
    value: v.version,
    label: `v${v.version}${v.source ? ` · ${versionSourceLabel(v.source)}` : ''}`,
  })),
)

const activeVersion = computed(() => {
  if (versions.value && activeVersionNum.value !== null) {
    const found = versions.value.find((v) => v.version === activeVersionNum.value)
    if (found) return found
  }
  return props.report?.latest || null
})

const resolvedMeta = computed(() => ({
  id: props.report?.id ?? props.fallbackMeta?.id ?? '',
  title: props.report?.title || props.fallbackMeta?.title || '',
  subtitle: props.report?.subtitle || props.fallbackMeta?.subtitle || '',
  badge: props.report?.badge ?? props.fallbackMeta?.badge ?? null,
  reportDate: props.report?.reportDate || props.date || '',
}))

const badgeList = computed(() => {
  const raw = resolvedMeta.value.badge
  const arr = Array.isArray(raw) ? raw : raw ? [raw] : []
  return arr
    .map((b) => (typeof b === 'string' ? { label: b, tone: 'neutral' } : b))
    .filter((b) => b && String(b.label || '').trim())
})

const contributors = computed(() => {
  const fromVer = Array.isArray(activeVersion.value?.contributors) ? activeVersion.value.contributors : []
  const fromFallback = Array.isArray(props.fallbackMeta?.contributors) ? props.fallbackMeta.contributors : []
  return fromVer.length ? fromVer : fromFallback
})

const rawItems = computed(() => {
  if (Array.isArray(props.fallbackMeta?.rawItems) && props.fallbackMeta.rawItems.length) {
    return props.fallbackMeta.rawItems
  }
  if (Array.isArray(props.report?.rawItems) && props.report.rawItems.length) {
    return props.report.rawItems
  }
  return []
})

const safeHref = computed(() => sanitizeHref(props.href))
const canJump = computed(() => Boolean((safeHref.value || props.canOpen) && resolvedMeta.value.title))

const activeCreatedAt = computed(() => activeVersion.value?.createdAt || activeVersion.value?.created_at || '')
const activeRevisionNote = computed(
  () => activeVersion.value?.revisionNote || activeVersion.value?.revision_note || '',
)

const resolvedGenerateLabel = computed(() => props.generateLabel || locale.value.digest.generateLabel)
const resolvedReviseLabel = computed(() => props.reviseLabel || locale.value.digest.reviseLabel)
const resolvedEmptySubtitle = computed(() => {
  if (props.emptyTitle) return props.emptyTitle
  if (resolvedMeta.value.reportDate) return locale.value.digest.noReportForDate(resolvedMeta.value.reportDate)
  return locale.value.digest.emptyTitle
})

async function fetchHistory() {
  if (loadingHistory.value || !props.report?.id || typeof props.loadVersions !== 'function') return
  const reqId = props.report.id
  const reqVersion = props.report.currentVersion
  loadingHistory.value = true
  try {
    const list = await props.loadVersions(reqId)
    if (props.report?.id !== reqId) return
    const arr = Array.isArray(list) ? list : Array.isArray(list?.versions) ? list.versions : []
    versions.value = arr.length ? arr : null
    if (arr.length) activeVersionNum.value = props.report?.currentVersion ?? reqVersion
  } catch (err) {
    if (props.report?.id === reqId) {
      toast(err?.message || locale.value.digest.loadVersionsFailed, 'error')
    }
  } finally {
    if (props.report?.id === reqId) loadingHistory.value = false
  }
}

function stripLeadingTitlePrefix(title, contextTitle) {
  const t = String(title || '').trim()
  const p = String(contextTitle || '').trim()
  if (!t || !p) return t
  const norm = t.replace(/^(?:【|\[)?/, '')
  if (norm.toLowerCase().startsWith(p.toLowerCase())) {
    const rest = norm
      .slice(p.length)
      .replace(/^(?:】|\])?[\s：:·\-—]+/, '')
      .trim()
    if (rest.length >= 4) return rest
  }
  return t
}

const sourceSummaryParts = computed(() => {
  let raw = null
  if (typeof props.sourcesSummary === 'function') {
    raw = props.sourcesSummary(activeVersion.value, props.report, props.fallbackMeta)
  } else if (Array.isArray(props.sourcesSummary)) {
    raw = props.sourcesSummary
  } else {
    const stats = activeVersion.value?.sourceStats || activeVersion.value?.source_stats || null
    if (stats && typeof stats === 'object') {
      raw = Object.entries(stats)
        .filter(([, val]) => Number(val) > 0)
        .map(([key, value]) => ({
          key,
          label: props.sourceLabels?.[key] || key,
          value,
        }))
    }
  }
  if (!Array.isArray(raw)) return []
  return raw
    .map((entry) => {
      if (typeof entry === 'string') return entry.trim()
      if (!entry || typeof entry !== 'object') return ''
      const label = String(entry.label || props.sourceLabels?.[entry.key] || entry.key || '').trim()
      if (!label) return ''
      if (entry.value === undefined || entry.value === null || entry.value === '') return label
      if (typeof entry.value === 'number' && entry.value <= 0) return ''
      return `${label} ${entry.value}`
    })
    .filter(Boolean)
})

const groupedItems = computed(() => {
  const list = Array.isArray(activeVersion.value?.items) ? activeVersion.value.items : []
  if (!list.length) return []
  const hasGroups = list.some((it) => Boolean(it?.group))
  if (!hasGroups) return [{ group: '', items: list }]
  const map = new Map()
  for (const it of list) {
    const g = String(it?.group || '')
    if (!map.has(g)) map.set(g, [])
    map.get(g).push(it)
  }
  return [...map.entries()].map(([group, items]) => ({ group, items }))
})

function statusLabel(status) {
  if (!status) return ''
  return props.statusLabels?.[status] || status
}

function formatGaps(gaps) {
  const sep = isEn.value ? '; ' : '；'
  return (Array.isArray(gaps) ? gaps : [])
    .map((g) => String(g || '').trim().replace(/[。；;]+$/, ''))
    .filter(Boolean)
    .join(sep)
}

function cacheRate(ver) {
  const prompt = ver?.promptTokens ?? ver?.prompt_tokens ?? 0
  const cached = ver?.cachedTokens ?? ver?.cached_tokens ?? 0
  if (!prompt || !cached) return 0
  return Math.min(100, Math.round((cached / prompt) * 100))
}

function fmtTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString(locale.value.code || 'zh-CN', { hour12: false })
}

function fmtClock(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

const versionMetaLine = computed(() => {
  if (!activeVersion.value) return ''
  const parts = []
  if (props.showHeader && resolvedMeta.value.reportDate) parts.push(resolvedMeta.value.reportDate)
  const src = versionSourceLabel(activeVersion.value.source)
  parts.push(src ? `v${activeVersion.value.version} (${src})` : `v${activeVersion.value.version}`)
  const ts = fmtTime(activeCreatedAt.value)
  if (ts) parts.push(ts)
  return parts.join(' · ')
})
</script>

<template>
  <section class="ge-card ge-dg-card">
    <div class="ge-dg-head">
      <div class="ge-dg-head-left">
        <template v-if="showHeader">
          <div class="ge-dg-title-row">
            <h3 v-if="resolvedMeta.title">
              <a
                v-if="safeHref && canJump"
                :href="safeHref"
                target="_blank"
                rel="noopener noreferrer"
                class="ge-dg-link"
              >
                <span>{{ resolvedMeta.title }}</span>
                <span class="ms sm ge-dg-ext" aria-hidden="true">arrow_outward</span>
              </a>
              <button
                v-else-if="canJump"
                type="button"
                class="ge-dg-link"
                @click="emit('open', { report, meta: resolvedMeta })"
              >
                {{ resolvedMeta.title }}
              </button>
              <template v-else>{{ resolvedMeta.title }}</template>
            </h3>
            <StatusBadge
              v-for="(b, idx) in badgeList"
              :key="`${b.label}-${idx}`"
              :tone="b.tone || 'neutral'"
              size="sm"
            >
              {{ b.label }}
            </StatusBadge>
            <StatusBadge v-if="resolvedMeta.subtitle" tone="neutral" size="sm">
              {{ resolvedMeta.subtitle }}
            </StatusBadge>
            <slot name="header-extra" :report="report" :version="activeVersion" />
          </div>
          <small v-if="activeVersion" class="ge-dg-sub ge-mono-num">
            {{ versionMetaLine }}
          </small>
          <small v-else class="ge-dg-sub">
            {{ resolvedEmptySubtitle }}
          </small>
        </template>
        <template v-else>
          <div class="ge-dg-title-row">
            <strong v-if="resolvedMeta.reportDate" class="ge-dg-date ge-mono-num">
              {{ resolvedMeta.reportDate }}
            </strong>
            <small v-if="activeVersion" class="ge-dg-sub ge-mono-num">
              {{ versionMetaLine }}
            </small>
            <slot name="header-extra" :report="report" :version="activeVersion" />
          </div>
        </template>
      </div>

      <div class="ge-dg-head-right">
        <div
          v-if="contributors.length"
          class="ge-dg-people"
          :title="`${locale.digest.contributorsLabel}: ${contributors.map((c) => c.name).join(', ')}`"
        >
          <Avatar
            v-for="c in contributors.slice(0, 5)"
            :key="c.id || c.name"
            :src="c.avatar"
            :name="c.name"
            :size="24"
            class="ge-dg-ava"
          />
          <span v-if="contributors.length > 5" class="ge-dg-more ge-mono-num">
            +{{ contributors.length - 5 }}
          </span>
        </div>

        <template v-if="activeVersion">
          <template v-if="(report?.versionCount || 0) > 1 && loadVersions">
            <GeSelect
              v-if="versions"
              inline
              size="sm"
              :aria-label="locale.digest.historyLabel"
              :model-value="activeVersionNum"
              :options="versionOptions"
              @update:model-value="activeVersionNum = Number($event)"
            />
            <button
              v-else
              type="button"
              class="ge-btn outlined sm"
              :disabled="loadingHistory"
              @click="fetchHistory"
            >
              {{ locale.digest.historyLabel }} ({{ report.versionCount }})
            </button>
          </template>
          <button
            v-if="canEdit && allowGenerate"
            type="button"
            class="ge-btn text sm"
            :disabled="!ready || isBusy"
            @click="emit('generate', { report, date: resolvedMeta.reportDate })"
          >
            <span v-if="isBusy" class="ge-dg-spinner" aria-hidden="true" />
            <span v-else class="ms sm" aria-hidden="true">refresh</span>
            <span>{{ isBusy ? locale.digest.generatingLabel : resolvedGenerateLabel }}</span>
          </button>
          <button
            v-if="canEdit"
            type="button"
            class="ge-btn tonal sm"
            :disabled="!ready || isBusy"
            @click="emit('revise', report)"
          >
            <span class="ms sm" aria-hidden="true">edit</span>
            <span>{{ report?.pendingRevision?.feedback ? locale.digest.pendingRevisionEdit : resolvedReviseLabel }}</span>
          </button>
        </template>
        <slot v-else name="empty-actions" :date="resolvedMeta.reportDate" :busy="isBusy" :ready="ready">
          <button
            v-if="canEdit && allowGenerate"
            type="button"
            class="ge-btn tonal sm"
            :disabled="!ready || isBusy"
            @click="emit('generate', { report, date: resolvedMeta.reportDate })"
          >
            <span v-if="isBusy" class="ge-dg-spinner" aria-hidden="true" />
            <span v-else class="ms sm" aria-hidden="true">auto_awesome</span>
            <span>{{ isBusy ? locale.digest.generatingLabel : resolvedGenerateLabel }}</span>
          </button>
        </slot>
      </div>
    </div>

    <div
      v-if="report?.pendingRevision?.feedback"
      class="ge-dg-pending-banner"
      role="status"
    >
      <div class="ge-dg-pending-main">
        <span class="ms sm" aria-hidden="true">schedule</span>
        <span class="ge-dg-pending-label">{{ locale.digest.pendingRevisionLabel }}{{ isEn ? ': ' : '：' }}</span>
        <span class="ge-dg-pending-text">{{ report.pendingRevision.feedback }}</span>
      </div>
      <div v-if="canEdit" class="ge-dg-pending-acts">
        <button
          type="button"
          class="ge-btn text sm"
          :disabled="isBusy"
          @click="emit('cancel-pending', report)"
        >
          {{ locale.digest.pendingRevisionCancel }}
        </button>
      </div>
    </div>

    <div
      v-if="activeRunBanner"
      class="ge-dg-run-banner"
      :class="{ 'is-queued': activeRunBanner.queued }"
      role="status"
      aria-live="polite"
    >
      <span class="ge-dg-spinner" aria-hidden="true" />
      <span class="ge-dg-run-text">{{ activeRunBanner.stageText }}</span>
      <span v-if="activeRunBanner.elapsedText" class="ge-dg-run-elapsed ge-mono-num">
        · {{ activeRunBanner.elapsedText }}
      </span>
    </div>

    <div v-if="$slots.meta" class="ge-dg-meta-slot">
      <slot name="meta" :report="report" :version="activeVersion" />
    </div>

    <template v-if="activeVersion">
      <p v-if="activeRevisionNote" class="ge-dg-rev-note">
        {{ activeRevisionNote }}
      </p>

      <div v-if="activeVersion.headline || activeVersion.summary" class="ge-dg-overview">
        <div v-if="activeVersion.headline" class="ge-dg-headline">{{ activeVersion.headline }}</div>
        <p
          v-if="activeVersion.summary && activeVersion.summary.trim() !== activeVersion.headline?.trim()"
          class="ge-dg-summary"
        >
          {{ activeVersion.summary }}
        </p>
      </div>

      <div v-if="groupedItems.length" class="ge-dg-groups">
        <div v-for="(grp, gIdx) in groupedItems" :key="grp.group || gIdx" class="ge-dg-group">
          <div v-if="grp.group" class="ge-dg-group-title">{{ grp.group }}</div>
          <ul class="ge-dg-item-list">
            <li v-for="(item, idx) in grp.items" :key="item.id ?? idx" class="ge-dg-item">
              <div class="ge-dg-item-head">
                <span
                  class="ge-dg-dot"
                  :class="`st-${item.status || 'in_progress'}`"
                  :title="statusLabel(item.status)"
                  aria-hidden="true"
                />
                <strong class="ge-dg-item-title">
                  {{ stripLeadingTitlePrefix(item.title, resolvedMeta.title) }}
                </strong>
                <span v-if="item.actors?.length" class="ge-dg-actors">
                  · {{ item.actors.join(isEn ? ', ' : '、') }}
                </span>
                <StatusBadge v-if="item.status === 'blocked'" tone="error" size="sm">
                  {{ statusLabel('blocked') }}
                </StatusBadge>
                <StatusBadge v-else-if="item.status === 'planned'" tone="neutral" size="sm">
                  {{ statusLabel('planned') }}
                </StatusBadge>
                <StatusBadge v-else-if="item.status === 'discussed'" tone="neutral" size="sm">
                  {{ statusLabel('discussed') }}
                </StatusBadge>
                <StatusBadge v-else-if="item.status === 'dropped'" tone="neutral" size="sm">
                  {{ statusLabel('dropped') }}
                </StatusBadge>
                <StatusBadge v-if="item.confidence === 'low'" tone="warning" size="sm">
                  {{ isEn ? 'Unverified' : '待核实' }}
                </StatusBadge>
                <StatusBadge v-if="item.badge" :tone="item.badgeTone || 'neutral'" size="sm">
                  {{ item.badge }}
                </StatusBadge>
              </div>
              <p v-if="item.detail" class="ge-dg-item-detail">{{ item.detail }}</p>
            </li>
          </ul>
        </div>
      </div>

      <p v-if="formatGaps(activeVersion.gaps)" class="ge-dg-gaps">
        <strong>{{ locale.digest.gapsLabel }}{{ isEn ? ': ' : '：' }}</strong>{{ formatGaps(activeVersion.gaps) }}
      </p>
    </template>

    <p v-else-if="emptyDescription" class="ge-dg-empty-desc">
      {{ emptyDescription }}
    </p>

    <div class="ge-dg-foot ge-mono-num">
      <div class="ge-dg-foot-left">
        <span v-if="sourceSummaryParts.length" class="ge-dg-sources">
          {{ sourceSummaryParts.join(' · ') }}
        </span>
        <span v-else>{{ activeVersion ? '' : locale.common.empty }}</span>
        <button
          v-if="rawItems.length"
          type="button"
          class="ge-dg-raw-toggle"
          :aria-expanded="rawOpen"
          @click="rawOpen = !rawOpen"
        >
          <span>{{ locale.digest.rawToggle(rawItems.length) }}</span>
          <span class="ms sm" aria-hidden="true">{{ rawOpen ? 'expand_less' : 'expand_more' }}</span>
        </button>
      </div>
      <span v-if="activeVersion?.model" class="ge-dg-model">
        {{ activeVersion.model }}
        <template v-if="cacheRate(activeVersion)">
          · {{ isEn ? `Cache ${cacheRate(activeVersion)}%` : `缓存 ${cacheRate(activeVersion)}%` }}
        </template>
      </span>
    </div>

    <div v-if="rawOpen && rawItems.length" class="ge-dg-raw-list">
      <div v-for="(it, idx) in rawItems" :key="it.id ?? idx" class="ge-dg-raw-row">
        <span v-if="it.source" class="ge-dg-raw-src">{{ sourceLabels[it.source] || it.source }}</span>
        <a
          v-if="sanitizeHref(it.url)"
          :href="sanitizeHref(it.url)"
          target="_blank"
          rel="noopener noreferrer"
          class="ge-dg-raw-link"
        >
          {{ it.title }}
        </a>
        <span v-else class="ge-dg-raw-title">{{ it.title }}</span>
        <span class="ge-dg-raw-meta ge-mono-num">
          <template v-if="it.actorName">{{ it.actorName }}</template>
          <template v-if="it.actorName && fmtClock(it.time)"> · </template>
          <template v-if="fmtClock(it.time)">{{ fmtClock(it.time) }}</template>
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ge-dg-card {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ge-dg-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.ge-dg-head-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1;
}
.ge-dg-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.ge-dg-title-row h3 {
  margin: 0;
  font-size: 15.5px;
  font-weight: 600;
  color: var(--ge-fg);
}
.ge-dg-date {
  font-size: 15px;
  font-weight: 600;
  color: var(--ge-fg);
}
.ge-dg-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-decoration: none;
  cursor: pointer;
}
.ge-dg-link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.ge-dg-ext {
  color: var(--ge-fg-faint);
}
.ge-dg-sub {
  font-size: 12px;
  color: var(--ge-fg-muted);
}
.ge-dg-head-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.ge-dg-people {
  display: inline-flex;
  align-items: center;
  margin-right: 4px;
}
.ge-dg-ava {
  box-shadow: 0 0 0 2px var(--ge-surface-lowest);
  margin-left: -6px;
}
.ge-dg-ava:first-child {
  margin-left: 0;
}
.ge-dg-more {
  margin-left: 6px;
  font-size: 11.5px;
  color: var(--ge-fg-muted);
}
.ge-dg-meta-slot {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.ge-dg-rev-note {
  margin: 0;
  padding: 8px 12px;
  border-radius: var(--ge-radius-md);
  background: var(--ge-surface-low);
  font-size: 12.5px;
  color: var(--ge-fg-muted);
}
.ge-dg-overview {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.ge-dg-headline {
  font-size: 15.5px;
  font-weight: 600;
  color: var(--ge-fg);
  line-height: 1.45;
}
.ge-dg-summary {
  margin: 0;
  font-size: 13.5px;
  color: var(--ge-fg-muted);
  line-height: 1.6;
}
.ge-dg-groups {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--ge-border);
}
.ge-dg-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ge-dg-group-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--ge-fg-muted);
}
.ge-dg-item-list {
  margin: 0;
  padding: 0 0 0 2px;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.ge-dg-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-left: 12px;
  border-left: 2px solid var(--ge-border);
}
.ge-dg-item-head {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  font-size: 13.5px;
}
.ge-dg-item-title {
  font-weight: 600;
  color: var(--ge-fg);
}
.ge-dg-actors {
  font-size: 12px;
  color: var(--ge-fg-muted);
}
.ge-dg-item-detail {
  margin: 0;
  font-size: 13px;
  color: var(--ge-fg-muted);
  line-height: 1.55;
}
.ge-dg-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
  background: var(--ge-info);
}
.ge-dg-dot.st-done {
  background: var(--ge-success);
}
.ge-dg-dot.st-blocked {
  background: var(--ge-error);
}
.ge-dg-dot.st-planned,
.ge-dg-dot.st-discussed,
.ge-dg-dot.st-dropped {
  background: var(--ge-fg-faint);
}
.ge-dg-gaps {
  margin: 0;
  font-size: 12.5px;
  color: var(--ge-fg-muted);
}
.ge-dg-empty-desc {
  margin: 0;
  font-size: 13px;
  color: var(--ge-fg-muted);
  line-height: 1.55;
}
.ge-dg-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding-top: 10px;
  border-top: 1px solid var(--ge-border);
  font-size: 12px;
  color: var(--ge-fg-faint);
}
.ge-dg-foot-left {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.ge-dg-sources {
  color: var(--ge-fg-faint);
}
.ge-dg-raw-toggle {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--ge-fg-muted);
  font-size: 12px;
  cursor: pointer;
}
.ge-dg-raw-toggle:hover {
  color: var(--ge-fg);
}
.ge-dg-raw-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: var(--ge-radius-md);
  background: var(--ge-surface-low);
}
.ge-dg-raw-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 12.5px;
  line-height: 1.45;
}
.ge-dg-raw-src {
  flex: none;
  font-size: 11px;
  font-weight: 600;
  color: var(--ge-fg-muted);
  min-width: 44px;
}
.ge-dg-raw-link {
  color: var(--ge-fg);
  text-decoration: none;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ge-dg-raw-link:hover {
  text-decoration: underline;
  text-underline-offset: 2px;
}
.ge-dg-raw-title {
  color: var(--ge-fg);
  flex: 1;
  min-width: 0;
}
.ge-dg-raw-meta {
  flex: none;
  font-size: 11.5px;
  color: var(--ge-fg-faint);
}
.ge-dg-spin {
  animation: ge-dg-spin 0.9s linear infinite;
}
.ge-dg-spinner {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  border: 1.75px solid color-mix(in srgb, currentColor 24%, transparent);
  border-top-color: currentColor;
  display: inline-block;
  flex: none;
  animation: ge-dg-spin 0.75s linear infinite;
}
.ge-dg-run-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: var(--ge-radius-md);
  background: var(--ge-info-soft, var(--ge-surface-low));
  color: var(--ge-info, var(--ge-fg));
  font-size: 12.5px;
  line-height: 1.4;
}
.ge-dg-run-banner.is-queued {
  background: var(--ge-surface-low);
  color: var(--ge-fg-muted);
}
.ge-dg-run-text {
  font-weight: 500;
}
.ge-dg-run-elapsed {
  font-size: 12px;
  opacity: 0.85;
}
.ge-dg-pending-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 12px;
  border-radius: var(--ge-radius-md);
  background: var(--ge-warning-soft, var(--ge-surface-low));
  color: var(--ge-fg);
  font-size: 12.5px;
  line-height: 1.45;
  flex-wrap: wrap;
}
.ge-dg-pending-main {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
  flex: 1;
}
.ge-dg-pending-main .ms {
  color: var(--ge-warning, var(--ge-fg-muted));
  flex: none;
  align-self: center;
}
.ge-dg-pending-label {
  font-weight: 500;
  color: var(--ge-fg);
  white-space: nowrap;
}
.ge-dg-pending-text {
  color: var(--ge-fg-muted);
  word-break: break-word;
}
.ge-dg-pending-acts {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
}
@keyframes ge-dg-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (max-width: 600px) {
  .ge-dg-card {
    padding: 16px;
  }
}
</style>
