<script setup>
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'
import DatePicker from './DatePicker.vue'
import Dialog from './Dialog.vue'
import DigestCard from './DigestCard.vue'
import EmptyState from './EmptyState.vue'
import { formatElapsedDuration } from '../utils/activityHeatmap.js'
import { useLocale } from '../utils/locale.js'
import { toast } from '../utils/toast.js'

const props = defineProps({
  reports: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  canEdit: { type: Boolean, default: false },
  allowGenerate: { type: Boolean, default: true },
  ready: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  activeRun: { type: Object, default: null },
  activeRuns: { type: Array, default: () => [] },
  today: { type: String, default: '' },
  loadVersions: { type: Function, default: null },
  initialVisible: { type: Number, default: 1 },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  emptyTitle: { type: String, default: '' },
  emptyDescription: { type: String, default: '' },
  generateLabel: { type: String, default: '' },
  generateHint: { type: String, default: '' },
  reviseLabel: { type: String, default: '' },
  reviseHint: { type: String, default: '' },
  sourceLabels: { type: Object, default: () => ({}) },
  statusLabels: { type: Object, default: undefined },
  versionLabels: { type: Object, default: undefined },
  sourcesSummary: { type: [Array, Function], default: null },
})

const emit = defineEmits(['generate', 'revise', 'cancel-pending', 'refresh'])
const locale = useLocale()
const uid = useId()
const genFormId = `ge-dgp-gen-${uid}`
const revFormId = `ge-dgp-rev-${uid}`

function defaultToday() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function shiftYmd(ymd, delta) {
  const d = new Date(`${ymd}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return ymd
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}

const effectiveToday = computed(() => props.today || defaultToday())
const resolvedTitle = computed(() => props.title || locale.value.digest.title)
const resolvedEmptyTitle = computed(() => props.emptyTitle || locale.value.digest.emptyTitle)
const resolvedGenerateLabel = computed(() => props.generateLabel || locale.value.digest.generateLabel)
const resolvedReviseLabel = computed(() => props.reviseLabel || locale.value.digest.reviseLabel)
const isEn = computed(() => locale.value.code === 'en-US')

const expanded = ref(false)
const genOpen = ref(false)
const genDate = ref(defaultToday())
const revOpen = ref(false)
const revTarget = ref(null)
const revFeedback = ref('')
const revDrafts = new Map()
let pendingRevise = null

const normalizedActiveRuns = computed(() => {
  const list = Array.isArray(props.activeRuns) ? props.activeRuns.filter(Boolean) : []
  if (props.activeRun) {
    const exists = props.activeRun.id && list.some((r) => r.id === props.activeRun.id)
    if (!exists) return [props.activeRun, ...list]
  }
  return list
})

const hasActiveRuns = computed(() => normalizedActiveRuns.value.length > 0)
const effectiveBusy = computed(() => Boolean(props.busy || hasActiveRuns.value))
const revTargetBusy = computed(() =>
  Boolean(props.busy || (revTarget.value?.reportDate && hasActiveRunForDate(revTarget.value.reportDate))),
)

const nowTick = ref(Date.now())
let tickTimer = null
watch(
  hasActiveRuns,
  (active) => {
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
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
  }
})

function activeRunForReport(r) {
  if (!r?.reportDate) return null
  return normalizedActiveRuns.value.find((run) => (run.date || run.reportDate) === r.reportDate) || null
}

function formatRunBannerLine(run) {
  const isQueued = run?.status === 'queued' || run?.stage === 'queued'
  const stageMap = locale.value.digest.stages || {}
  const stageText =
    run?.label ||
    (run?.stage && stageMap[run.stage]) ||
    (isQueued ? locale.value.digest.queuedLabel : locale.value.digest.runningLabel)
  const datePart = run?.date || run?.reportDate || ''
  const startRaw = run?.startedAt || run?.createdAt || null
  const startMs = startRaw ? Date.parse(startRaw) : NaN
  const elapsedPart = Number.isFinite(startMs)
    ? locale.value.digest.elapsedLabel(formatElapsedDuration(Math.max(0, Math.floor((nowTick.value - startMs) / 1000)), locale.value.code))
    : ''
  return {
    queued: isQueued,
    datePart,
    stageText,
    elapsedPart,
  }
}

const formattedActiveRuns = computed(() =>
  normalizedActiveRuns.value.map((run, rIdx) => ({
    key: run.id || `${run.date || run.reportDate || ''}-${rIdx}`,
    ...formatRunBannerLine(run),
  })),
)

function hasActiveRunForDate(dateStr) {
  if (!dateStr) return false
  return normalizedActiveRuns.value.some((run) => (run.date || run.reportDate) === dateStr)
}

function cardBusyForReport(r) {
  if (normalizedActiveRuns.value.length > 0) return false
  if (pendingRevise && r?.id) return Boolean(props.busy && pendingRevise.id === r.id)
  return Boolean(props.busy && props.reports.length <= 1)
}

const safeInitialVisible = computed(() => Math.max(1, Number(props.initialVisible) || 1))
const visibleReports = computed(() =>
  expanded.value ? props.reports : props.reports.slice(0, safeInitialVisible.value),
)

function openGenerate() {
  genDate.value = effectiveToday.value
  genOpen.value = true
}

function submitGenerate() {
  if (props.busy) return
  genOpen.value = false
  emit('generate', { date: genDate.value })
}

function handleCardGenerate(payload) {
  if (props.busy) return
  emit('generate', { date: payload?.date || effectiveToday.value })
}

function openRevise(report) {
  revTarget.value = report
  const saved = revDrafts.get(report?.id)
  if (saved && saved.version === report?.currentVersion) {
    revFeedback.value = saved.text
  } else {
    revFeedback.value = report?.pendingRevision?.feedback || ''
  }
  revOpen.value = true
}

function closeRevise() {
  if (props.busy) return
  if (revTarget.value?.id) {
    const trimmed = revFeedback.value.trim()
    if (trimmed) {
      revDrafts.set(revTarget.value.id, { version: revTarget.value.currentVersion, text: revFeedback.value })
    } else {
      revDrafts.delete(revTarget.value.id)
    }
  }
  revOpen.value = false
}

function submitRevise() {
  if (revTargetBusy.value || !revTarget.value) return
  const fb = revFeedback.value.trim()
  if (!fb) {
    toast(locale.value.digest.reviseRequired, 'error')
    return
  }
  const target = revTarget.value
  revDrafts.set(target.id, { version: target.currentVersion, text: fb })
  pendingRevise = {
    id: target.id,
    date: target.reportDate || '',
    version: target.currentVersion,
    pendingUpdatedAt: target.pendingRevision?.updatedAt || '',
    pendingFeedback: target.pendingRevision?.feedback || '',
  }
  // Keep dialog open while async revision runs so failed submits never discard user draft.
  emit('revise', { report: target, feedback: fb })
}

function finishPendingRevise() {
  if (!pendingRevise) return
  revDrafts.delete(pendingRevise.id)
  pendingRevise = null
  revFeedback.value = ''
  revOpen.value = false
}

watch(
  () => props.reports,
  (list) => {
    if (!pendingRevise || !Array.isArray(list)) return
    const updated = list.find((r) => r?.id === pendingRevise.id)
    if (!updated) return
    if (Number(updated.currentVersion) > Number(pendingRevise.version)) {
      finishPendingRevise()
      return
    }
    const nextPending = updated.pendingRevision
    if (
      nextPending?.feedback &&
      (nextPending.updatedAt !== pendingRevise.pendingUpdatedAt ||
        nextPending.feedback !== pendingRevise.pendingFeedback)
    ) {
      finishPendingRevise()
    }
  },
  { deep: true },
)

watch(
  () => [props.busy, normalizedActiveRuns.value.length],
  ([isBusy], [wasBusy]) => {
    if (!pendingRevise) return
    // Async worker accepted (202 queued/running): close dialog cleanly & clear submitted draft.
    if (hasActiveRunForDate(pendingRevise.date)) {
      finishPendingRevise()
      return
    }
    if (wasBusy && !isBusy) {
      // Revision settled without version bump or queued run (failed) — keep dialog & draft open for instant retry.
      pendingRevise = null
    }
  },
)
</script>

<template>
  <div class="ge-dgp">
    <div class="ge-dgp-head">
      <div class="ge-dgp-title">
        <h3>{{ resolvedTitle }}</h3>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
      <div class="ge-dgp-acts">
        <button
          v-if="canEdit && allowGenerate"
          type="button"
          class="ge-btn filled sm"
          :disabled="!ready || effectiveBusy"
          @click="openGenerate"
        >
          <span v-if="effectiveBusy" class="ge-dgp-spinner" aria-hidden="true" />
          <span v-else class="ms sm" aria-hidden="true">auto_awesome</span>
          <span>{{ effectiveBusy ? locale.digest.generatingLabel : resolvedGenerateLabel }}</span>
        </button>
        <button
          type="button"
          class="ge-icon-btn sm"
          :aria-label="locale.common.refresh"
          :title="locale.common.refresh"
          :disabled="loading"
          @click="emit('refresh')"
        >
          <span class="ms" :class="{ 'ge-dgp-spin': loading }" aria-hidden="true">refresh</span>
        </button>
      </div>
    </div>

    <div
      v-for="item in formattedActiveRuns"
      :key="item.key"
      class="ge-dgp-run-banner"
      :class="{ 'is-queued': item.queued }"
      role="status"
      aria-live="polite"
    >
      <span class="ge-dgp-spinner" aria-hidden="true" />
      <span v-if="item.datePart" class="ge-dgp-run-date ge-mono-num">
        {{ item.datePart }}
      </span>
      <span class="ge-dgp-run-text">{{ item.stageText }}</span>
      <span v-if="item.elapsedPart" class="ge-dgp-run-elapsed ge-mono-num">
        · {{ item.elapsedPart }}
      </span>
    </div>

    <div v-if="loading && !reports.length" class="ge-card ge-dgp-skel" aria-busy="true">
      <span class="ge-skel" style="width: 32%; height: 16px" />
      <span class="ge-skel" style="width: 82%; height: 14px; margin-top: 10px" />
      <span class="ge-skel" style="width: 100%; height: 56px; margin-top: 12px" />
    </div>

    <EmptyState
      v-else-if="!reports.length"
      icon="edit_note"
      :title="resolvedEmptyTitle"
      :description="emptyDescription"
      compact
    />

    <div v-else class="ge-dgp-list">
      <DigestCard
        v-for="r in visibleReports"
        :key="r.id"
        :report="r"
        :show-header="false"
        :can-edit="canEdit"
        :allow-generate="allowGenerate"
        :ready="ready"
        :busy="cardBusyForReport(r)"
        :active-run="activeRunForReport(r)"
        :load-versions="loadVersions"
        :source-labels="sourceLabels"
        :status-labels="statusLabels"
        :version-labels="versionLabels"
        :sources-summary="sourcesSummary"
        :generate-label="resolvedGenerateLabel"
        :revise-label="resolvedReviseLabel"
        @generate="handleCardGenerate"
        @revise="openRevise"
        @cancel-pending="emit('cancel-pending', $event)"
      />
      <button
        v-if="reports.length > safeInitialVisible"
        type="button"
        class="ge-btn outlined sm ge-dgp-more"
        @click="expanded = !expanded"
      >
        {{ expanded ? locale.digest.showLess : locale.digest.showMore(reports.length - safeInitialVisible) }}
      </button>
    </div>

    <Dialog
      v-if="genOpen"
      :title="locale.digest.generateDialogTitle"
      width="440px"
      :closable="!busy"
      @close="genOpen = false"
    >
      <form :id="genFormId" class="ge-dgp-dlg-form" @submit.prevent="submitGenerate">
        <div class="ge-field">
          <span class="ge-label">{{ locale.digest.dateLabel }}</span>
          <DatePicker
            v-model="genDate"
            :max="effectiveToday"
            :min="shiftYmd(effectiveToday, -30)"
            :disabled="busy"
            :aria-label="locale.digest.dateLabel"
          />
        </div>
        <p v-if="generateHint" class="ge-dgp-dlg-hint">
          {{ generateHint }}
        </p>
      </form>
      <template #foot>
        <button type="button" class="ge-btn outlined sm" :disabled="busy" @click="genOpen = false">
          {{ locale.common.cancel }}
        </button>
        <button type="submit" :form="genFormId" class="ge-btn filled sm" :disabled="busy">
          {{ busy ? locale.digest.generatingLabel : resolvedGenerateLabel }}
        </button>
      </template>
    </Dialog>

    <Dialog
      v-if="revOpen && revTarget"
      :title="locale.digest.reviseDialogTitle"
      width="500px"
      :closable="!busy"
      @close="closeRevise"
    >
      <form :id="revFormId" class="ge-dgp-dlg-form" @submit.prevent="submitRevise">
        <p class="ge-dgp-dlg-hint ge-mono-num">
          {{ revTarget.reportDate }} · v{{ revTarget.currentVersion }}
        </p>
        <p v-if="reviseHint" class="ge-dgp-dlg-hint">
          {{ reviseHint }}
        </p>
        <div class="ge-field">
          <span class="ge-label">{{ resolvedReviseLabel }}</span>
          <textarea
            v-model="revFeedback"
            class="ge-textarea ge-dgp-dlg-area"
            rows="4"
            maxlength="600"
            :placeholder="locale.digest.revisePlaceholder"
            :disabled="busy"
          />
        </div>
      </form>
      <template #foot>
        <button type="button" class="ge-btn outlined sm" :disabled="busy" @click="closeRevise">
          {{ locale.common.cancel }}
        </button>
        <button
          type="submit"
          :form="revFormId"
          class="ge-btn filled sm"
          :disabled="revTargetBusy || !revFeedback.trim()"
        >
          {{ revTargetBusy ? locale.digest.revisingLabel : isEn ? 'Submit' : '提交修订' }}
        </button>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.ge-dgp {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ge-dgp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.ge-dgp-title {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ge-dgp-title h3 {
  margin: 0;
  font-size: 15.5px;
  font-weight: 600;
  color: var(--ge-fg);
}
.ge-dgp-title p {
  margin: 0;
  font-size: 12.5px;
  color: var(--ge-fg-muted);
}
.ge-dgp-acts {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.ge-dgp-skel {
  padding: 20px;
  display: flex;
  flex-direction: column;
}
.ge-dgp-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ge-dgp-more {
  align-self: flex-start;
}
.ge-dgp-dlg-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ge-dgp-dlg-hint {
  margin: 0;
  font-size: 12.5px;
  color: var(--ge-fg-muted);
  line-height: 1.55;
}
.ge-dgp-dlg-area {
  font-family: var(--ge-font-sans);
  font-size: 13px;
  line-height: 1.55;
}
.ge-dgp-spin {
  animation: ge-dgp-spin 0.9s linear infinite;
}
.ge-dgp-spinner {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  border: 1.75px solid color-mix(in srgb, currentColor 24%, transparent);
  border-top-color: currentColor;
  display: inline-block;
  flex: none;
  animation: ge-dgp-spin 0.75s linear infinite;
}
.ge-dgp-run-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 13px;
  border-radius: var(--ge-radius-md);
  background: var(--ge-info-soft, var(--ge-surface-low));
  color: var(--ge-info, var(--ge-fg));
  font-size: 12.5px;
  line-height: 1.4;
}
.ge-dgp-run-banner.is-queued {
  background: var(--ge-surface-low);
  color: var(--ge-fg-muted);
}
.ge-dgp-run-date {
  font-weight: 600;
}
.ge-dgp-run-text {
  font-weight: 500;
}
.ge-dgp-run-elapsed {
  font-size: 12px;
  opacity: 0.85;
}
@keyframes ge-dgp-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
