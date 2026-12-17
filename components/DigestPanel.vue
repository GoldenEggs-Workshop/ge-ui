<script setup>
import { computed, ref, useId, watch } from 'vue'
import DatePicker from './DatePicker.vue'
import Dialog from './Dialog.vue'
import DigestCard from './DigestCard.vue'
import EmptyState from './EmptyState.vue'
import { useLocale } from '../utils/locale.js'
import { toast } from '../utils/toast.js'

const props = defineProps({
  reports: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  canEdit: { type: Boolean, default: false },
  ready: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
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
  sourceLabels: { type: Object, default: () => ({}) },
  statusLabels: { type: Object, default: undefined },
  versionLabels: { type: Object, default: undefined },
  sourcesSummary: { type: [Array, Function], default: null },
})

const emit = defineEmits(['generate', 'revise', 'refresh'])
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
  revFeedback.value = saved && saved.version === report?.currentVersion ? saved.text : ''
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
  if (props.busy || !revTarget.value) return
  const fb = revFeedback.value.trim()
  if (!fb) {
    toast(locale.value.digest.reviseRequired, 'error')
    return
  }
  const target = revTarget.value
  revDrafts.set(target.id, { version: target.currentVersion, text: fb })
  pendingRevise = { id: target.id, version: target.currentVersion }
  // Keep dialog open while async revision runs so failed submits never discard user draft.
  emit('revise', { report: target, feedback: fb })
}

watch(
  () => props.reports,
  (list) => {
    if (!pendingRevise || !Array.isArray(list)) return
    const updated = list.find((r) => r?.id === pendingRevise.id)
    if (updated && Number(updated.currentVersion) > Number(pendingRevise.version)) {
      revDrafts.delete(pendingRevise.id)
      pendingRevise = null
      revFeedback.value = ''
      revOpen.value = false
    }
  },
  { deep: true },
)

watch(
  () => props.busy,
  (isBusy, wasBusy) => {
    if (wasBusy && !isBusy && pendingRevise) {
      // Revision settled without version bump (failed) — keep dialog & draft open for instant retry.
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
          v-if="canEdit"
          type="button"
          class="ge-btn filled sm"
          :disabled="!ready || busy"
          @click="openGenerate"
        >
          <span class="ms sm" aria-hidden="true">auto_awesome</span>
          <span>{{ busy ? locale.digest.generatingLabel : resolvedGenerateLabel }}</span>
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
        :ready="ready"
        :busy="busy"
        :load-versions="loadVersions"
        :source-labels="sourceLabels"
        :status-labels="statusLabels"
        :version-labels="versionLabels"
        :sources-summary="sourcesSummary"
        :generate-label="resolvedGenerateLabel"
        :revise-label="resolvedReviseLabel"
        @generate="handleCardGenerate"
        @revise="openRevise"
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
          :disabled="busy || !revFeedback.trim()"
        >
          {{ busy ? locale.digest.revisingLabel : isEn ? 'Submit' : '提交修订' }}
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
@keyframes ge-dgp-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
