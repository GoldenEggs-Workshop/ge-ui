<script setup>
import { computed, ref, watch } from 'vue'
import EmptyState from './EmptyState.vue'
import M3DatePicker from './M3DatePicker.vue'
import M3Dialog from './M3Dialog.vue'
import ProjectReportCard from './ProjectReportCard.vue'
import { toast } from '../utils/toast.js'

const props = defineProps({
  reports: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  canEdit: { type: Boolean, default: false },
  modelReady: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  today: { type: String, default: '' },
  loadVersions: { type: Function, default: null },
  initialVisible: { type: Number, default: 7 },
  title: { type: String, default: '项目日报' },
  subtitle: { type: String, default: 'AI 每日汇总代码提交、任务完成与版本发布；原始提交记录默认折叠在底栏' },
})

const emit = defineEmits(['generate', 'revise', 'refresh'])

function defaultToday() {
  return new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10)
}
function shiftYmd(ymd, delta) {
  const d = new Date(`${ymd}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}

const effectiveToday = computed(() => props.today || defaultToday())
const expanded = ref(false)
const genOpen = ref(false)
const genDate = ref(defaultToday())
const revOpen = ref(false)
const revTarget = ref(null)
const revFeedback = ref('')
const revDrafts = new Map()
let pendingRevise = null

const visibleReports = computed(() =>
  expanded.value ? props.reports : props.reports.slice(0, Math.max(1, props.initialVisible)),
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
    toast('请填写修订意见', 'error')
    return
  }
  const target = revTarget.value
  revDrafts.set(target.id, { version: target.currentVersion, text: fb })
  pendingRevise = { id: target.id, version: target.currentVersion }
  // Keep dialog open while async revision runs so failures preserve user's 600-char draft in place.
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
  <div class="ge-pdp">
    <div class="ge-pdp-head">
      <div class="ge-pdp-title">
        <h3>{{ title }}</h3>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
      <div class="ge-pdp-acts">
        <button
          v-if="canEdit"
          type="button"
          class="m3-btn filled sm"
          :disabled="!modelReady || busy"
          @click="openGenerate"
        >
          <span class="ms sm" aria-hidden="true">auto_awesome</span>
          <span>{{ busy ? '生成中…' : '生成日报' }}</span>
        </button>
        <button
          type="button"
          class="m3-icon-btn sm"
          aria-label="刷新项目日报"
          title="刷新"
          :disabled="loading"
          @click="emit('refresh')"
        >
          <span class="ms" :class="{ spin: loading }">refresh</span>
        </button>
      </div>
    </div>

    <div v-if="loading && !reports.length" class="m3-card ge-pdp-skel" aria-busy="true">
      <span class="m3-skel" style="width: 32%; height: 16px" />
      <span class="m3-skel" style="width: 82%; height: 14px; margin-top: 10px" />
      <span class="m3-skel" style="width: 100%; height: 56px; margin-top: 12px" />
    </div>

    <EmptyState
      v-else-if="!reports.length"
      icon="edit_note"
      title="暂无项目日报"
      :description="canEdit ? '系统会在有代码提交、任务完成或版本发布的次日自动汇总；也可点击右上角「生成日报」按日提炼。' : '系统会在有代码提交、任务完成或版本发布的次日自动汇总本项目进展。'"
      compact
    />

    <div v-else class="ge-pdp-list">
      <ProjectReportCard
        v-for="r in visibleReports"
        :key="r.id"
        :report="r"
        :show-project-header="false"
        :can-edit="canEdit"
        :model-ready="modelReady"
        :busy="busy"
        :load-versions="loadVersions"
        @generate="handleCardGenerate"
        @revise="openRevise"
      />
      <button
        v-if="reports.length > initialVisible"
        type="button"
        class="m3-btn outlined sm ge-pdp-more"
        @click="expanded = !expanded"
      >
        {{ expanded ? '收起更早日报' : `查看更早 ${reports.length - initialVisible} 份日报` }}
      </button>
    </div>

    <M3Dialog v-if="genOpen" title="生成项目日报" width="440px" :closable="!busy" @close="genOpen = false">
      <form id="ge-pdp-gen-form" class="ge-pdp-dlg-form" @submit.prevent="submitGenerate">
        <div class="m3-field">
          <span class="m3-label">目标日期（北京时间）</span>
          <M3DatePicker
            v-model="genDate"
            :max="effectiveToday"
            :min="shiftYmd(effectiveToday, -30)"
            :disabled="busy"
            aria-label="项目日报目标日期"
          />
        </div>
        <p class="ge-pdp-dlg-hint">
          将从该项目当日的 GitHub 提交、任务完成与版本发布中自动提炼；无实质动态时不会生成空白日报。
        </p>
      </form>
      <template #foot>
        <button type="button" class="m3-btn outlined sm" :disabled="busy" @click="genOpen = false">取消</button>
        <button type="submit" form="ge-pdp-gen-form" class="m3-btn filled sm" :disabled="busy">
          {{ busy ? '生成中…' : '开始生成' }}
        </button>
      </template>
    </M3Dialog>

    <M3Dialog
      v-if="revOpen && revTarget"
      title="修订项目日报"
      width="500px"
      :closable="!busy"
      @close="closeRevise"
    >
      <form id="ge-pdp-rev-form" class="ge-pdp-dlg-form" @submit.prevent="submitRevise">
        <p class="ge-pdp-dlg-hint">
          {{ revTarget.reportDate }} · 基于 v{{ revTarget.currentVersion }} 生成新版本
        </p>
        <div class="m3-field">
          <span class="m3-label">修订意见（最多 600 字）</span>
          <textarea
            v-model="revFeedback"
            class="m3-input ge-pdp-dlg-area"
            rows="4"
            maxlength="600"
            placeholder="例如：补充版本号；将第 2 条状态调整为阻塞。"
            :disabled="busy"
          />
        </div>
      </form>
      <template #foot>
        <button type="button" class="m3-btn outlined sm" :disabled="busy" @click="closeRevise">取消</button>
        <button
          type="submit"
          form="ge-pdp-rev-form"
          class="m3-btn filled sm"
          :disabled="busy || !revFeedback.trim()"
        >
          {{ busy ? '修订中…' : '提交修订' }}
        </button>
      </template>
    </M3Dialog>
  </div>
</template>

<style scoped>
.ge-pdp {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ge-pdp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.ge-pdp-title {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ge-pdp-title h3 {
  margin: 0;
  font-size: 15.5px;
  font-weight: 600;
}
.ge-pdp-title p {
  margin: 0;
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-pdp-acts {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.ge-pdp-skel {
  padding: 20px;
  display: flex;
  flex-direction: column;
}
.ge-pdp-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ge-pdp-more {
  align-self: flex-start;
}
.ge-pdp-dlg-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ge-pdp-dlg-hint {
  margin: 0;
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
  line-height: 1.55;
}
.ge-pdp-dlg-area {
  width: 100%;
  resize: vertical;
  padding: 8px 10px;
  font-family: var(--ss-font);
  font-size: 13px;
  line-height: 1.55;
}
</style>
