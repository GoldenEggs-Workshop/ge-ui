<script setup>
import { computed, ref, watch } from 'vue'
import M3Select from './M3Select.vue'
import StatusBadge from './StatusBadge.vue'
import { toast } from '../utils/toast.js'

const props = defineProps({
  report: { type: Object, default: null },
  rawProject: { type: Object, default: null },
  date: { type: String, default: '' },
  showProjectHeader: { type: Boolean, default: true },
  projectHref: { type: String, default: '' },
  canOpenProject: { type: Boolean, default: false },
  canEdit: { type: Boolean, default: false },
  modelReady: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  loadVersions: { type: Function, default: null },
})

const emit = defineEmits(['open-project', 'generate', 'revise'])

const STATUS_TONE = {
  done: { label: '已完成' },
  in_progress: { label: '进行中' },
  planned: { label: '计划中' },
  discussed: { label: '讨论中' },
  blocked: { label: '阻塞' },
}
const VER_SOURCE_LABELS = { auto: '自动汇总', manual: '手动生成', ai_revision: 'AI 修订' }
const RAW_SOURCE_LABELS = {
  stage: '阶段交付',
  schedule: '排期',
  task: '任务',
  file: '文件',
  mark: '批注',
  release: '版本',
  link: '外链',
  github: 'GitHub',
  studio_hub: 'Studio Hub',
}

const versions = ref(null)
const activeVersionNum = ref(null)
const loadingHistory = ref(false)
const rawOpen = ref(false)

watch(
  () => [props.report?.id, props.report?.currentVersion, props.report?.updatedAt],
  () => {
    versions.value = null
    activeVersionNum.value = null
  },
)

const versionOptions = computed(() =>
  (versions.value || []).map((v) => ({
    value: v.version,
    label: `v${v.version} · ${VER_SOURCE_LABELS[v.source] || v.source}`,
  })),
)

const activeVersion = computed(() => {
  if (versions.value && activeVersionNum.value) {
    const found = versions.value.find((v) => v.version === activeVersionNum.value)
    if (found) return found
  }
  return props.report?.latest || null
})

const meta = computed(() => ({
  pipelineSlug: props.report?.pipelineSlug || props.rawProject?.pipelineSlug || '',
  pipelineName: props.report?.pipelineName || props.rawProject?.pipelineName || '',
  projectId: props.report?.projectId || props.rawProject?.projectId || '',
  projectName: props.report?.projectName || props.rawProject?.projectName || '',
  stage: props.report?.stage || props.rawProject?.stage || '',
  reportDate: props.report?.reportDate || props.date || '',
}))

const contributors = computed(() => {
  const fromVer = Array.isArray(activeVersion.value?.contributors) ? activeVersion.value.contributors : []
  const fromRaw = Array.isArray(props.rawProject?.contributors) ? props.rawProject.contributors : []
  return fromVer.length ? fromVer : fromRaw
})

const rawItems = computed(() => {
  if (Array.isArray(props.rawProject?.items) && props.rawProject.items.length) return props.rawProject.items
  if (Array.isArray(props.report?.rawItems) && props.report.rawItems.length) return props.report.rawItems
  return []
})

const canJumpProject = computed(() =>
  Boolean(
    (props.projectHref || props.canOpenProject) &&
      meta.value.projectId &&
      meta.value.pipelineSlug &&
      !String(props.rawProject?.key || '').startsWith('custom:'),
  ),
)

async function fetchHistory() {
  if (loadingHistory.value || !props.report?.id || typeof props.loadVersions !== 'function') return
  loadingHistory.value = true
  try {
    const list = await props.loadVersions(props.report.id)
    versions.value = Array.isArray(list) ? list : Array.isArray(list?.versions) ? list.versions : []
    activeVersionNum.value = props.report.currentVersion
  } catch (err) {
    toast(err?.message || '加载历史版本失败', 'error')
  } finally {
    loadingHistory.value = false
  }
}

function stripLeadingProjectPrefix(title, projectName) {
  const t = String(title || '').trim()
  const p = String(projectName || '').trim()
  if (!t || !p) return t
  const norm = t.replace(/^(?:【|\[)?(?:项目\s*)?/, '')
  if (norm.toLowerCase().startsWith(p.toLowerCase())) {
    const rest = norm.slice(p.length).replace(/^(?:】|\])?[\s：:·\-—]+/, '').trim()
    if (rest.length >= 4) return rest
  }
  return t
}

function sourceSummaryParts() {
  const s = activeVersion.value?.source_stats || null
  const c = props.rawProject?.counts || null
  const parts = []
  const commits = s ? s.githubCommitCount : c?.commits || 0
  const stages = s ? s.projectStageCount : c?.stages || 0
  const schedules = s ? s.projectScheduleCount : c?.schedules || 0
  const tasks = s ? s.projectTaskCount : c?.tasks || 0
  const files = s ? s.projectFileCount : c?.files || 0
  const marks = s ? s.projectMarkCount : c?.marks || 0
  const releases = s ? s.projectReleaseCount : c?.releases || 0
  const links = s ? s.projectLinkCount : c?.links || 0
  const hub = s ? s.studioHubRequestCount : c?.hubRequests || 0
  if (commits) parts.push(`GitHub ${commits} 次提交`)
  if (stages) parts.push(`阶段交付 ${stages}`)
  if (schedules) parts.push(`排期 ${schedules}`)
  if (tasks) parts.push(`任务完成 ${tasks}`)
  if (files) parts.push(`文件 ${files}`)
  if (marks) parts.push(`批注 ${marks}`)
  if (releases) parts.push(`版本 ${releases}`)
  if (links) parts.push(`外链 ${links}`)
  if (hub) parts.push(`Studio Hub ${hub} 次`)
  return parts
}

function formatGaps(gaps) {
  return (Array.isArray(gaps) ? gaps : [])
    .map((g) => String(g || '').trim().replace(/[。；;]+$/, ''))
    .filter(Boolean)
    .join('；')
}

function cacheRate(ver) {
  if (!ver || !ver.prompt_tokens || !ver.cached_tokens) return 0
  return Math.min(100, Math.round((ver.cached_tokens / ver.prompt_tokens) * 100))
}

function fmtTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('zh-CN', { hour12: false })
}

function fmtClock(iso) {
  if (!iso) return ''
  const ms = Date.parse(iso)
  if (!Number.isFinite(ms)) return ''
  return new Date(ms + 8 * 3_600_000).toISOString().slice(11, 16)
}
</script>

<template>
  <section class="m3-card ge-pr-card">
    <div class="ge-pr-head">
      <div class="ge-pr-head-left">
        <template v-if="showProjectHeader">
          <div class="ge-pr-title-row">
            <h3>
              <a
                v-if="projectHref && canJumpProject"
                :href="projectHref"
                target="_blank"
                rel="noopener noreferrer"
                class="ge-pr-proj-link"
              >
                <span>{{ meta.projectName }}</span>
                <span class="ms sm ge-pr-ext" aria-hidden="true">arrow_outward</span>
              </a>
              <button
                v-else-if="canJumpProject"
                type="button"
                class="ge-pr-proj-link"
                @click="emit('open-project', { pipeline_slug: meta.pipelineSlug, id: meta.projectId })"
              >
                {{ meta.projectName }}
              </button>
              <template v-else>{{ meta.projectName }}</template>
            </h3>
            <StatusBadge v-if="meta.pipelineName" tone="neutral" size="sm">{{ meta.pipelineName }}</StatusBadge>
            <StatusBadge v-if="meta.stage" tone="neutral" size="sm">{{ meta.stage }}</StatusBadge>
          </div>
          <small v-if="activeVersion" class="ge-pr-sub mono-num">
            {{ meta.reportDate }} · v{{ activeVersion.version }}（{{ VER_SOURCE_LABELS[activeVersion.source] || activeVersion.source }}）· {{ fmtTime(activeVersion.created_at) }}
          </small>
          <small v-else class="ge-pr-sub">
            {{ meta.reportDate }} · 尚未生成 AI 项目日报
          </small>
        </template>
        <template v-else>
          <div class="ge-pr-title-row">
            <strong class="ge-pr-date mono-num">{{ meta.reportDate }}</strong>
            <small v-if="activeVersion" class="ge-pr-sub mono-num">
              v{{ activeVersion.version }}（{{ VER_SOURCE_LABELS[activeVersion.source] || activeVersion.source }}）· {{ fmtTime(activeVersion.created_at) }}
            </small>
          </div>
        </template>
      </div>

      <div class="ge-pr-head-right">
        <div
          v-if="contributors.length"
          class="ge-pr-people"
          :title="contributors.map((c) => c.name).join('、')"
        >
          <template v-for="c in contributors.slice(0, 5)" :key="c.id || c.name">
            <img v-if="c.avatar" :src="c.avatar" referrerpolicy="no-referrer" :alt="c.name" class="ge-pr-ava" />
            <span v-else class="ge-pr-ava ph">{{ (c.name || '?').slice(0, 1) }}</span>
          </template>
          <span v-if="contributors.length > 5" class="ge-pr-more mono-num">+{{ contributors.length - 5 }}</span>
        </div>

        <template v-if="activeVersion">
          <template v-if="report.versionCount > 1 && loadVersions">
            <M3Select
              v-if="versions"
              inline
              size="sm"
              aria-label="切换项目日报历史版本"
              :model-value="activeVersionNum"
              :options="versionOptions"
              @update:model-value="activeVersionNum = Number($event)"
            />
            <button v-else type="button" class="m3-btn outlined sm" :disabled="loadingHistory" @click="fetchHistory">
              历史版本 ({{ report.versionCount }})
            </button>
          </template>
          <button
            v-if="canEdit"
            type="button"
            class="m3-btn text sm"
            :disabled="!modelReady || busy"
            title="基于最新信号重新生成一版"
            @click="emit('generate', { pipelineSlug: meta.pipelineSlug, projectId: meta.projectId, date: meta.reportDate })"
          >
            <span class="ms sm" :class="{ spin: busy }" aria-hidden="true">refresh</span>
            <span>重生成</span>
          </button>
          <button
            v-if="canEdit"
            type="button"
            class="m3-btn tonal sm"
            :disabled="!modelReady || busy"
            @click="emit('revise', report)"
          >
            <span class="ms sm" aria-hidden="true">edit</span>
            <span>反馈修订</span>
          </button>
        </template>
        <button
          v-else-if="canEdit && meta.projectId"
          type="button"
          class="m3-btn tonal sm"
          :disabled="!modelReady || busy"
          @click="emit('generate', { pipelineSlug: meta.pipelineSlug, projectId: meta.projectId, date: meta.reportDate })"
        >
          <span class="ms sm" aria-hidden="true">auto_awesome</span>
          <span>{{ busy ? '生成中…' : '生成项目日报' }}</span>
        </button>
      </div>
    </div>

    <template v-if="activeVersion">
      <p v-if="activeVersion.revision_note" class="ge-pr-rev-note">
        修订依据：{{ activeVersion.revision_note }}
      </p>

      <div class="ge-pr-overview">
        <div class="ge-pr-headline">{{ activeVersion.headline }}</div>
        <p
          v-if="activeVersion.summary && activeVersion.summary.trim() !== activeVersion.headline?.trim()"
          class="ge-pr-summary"
        >
          {{ activeVersion.summary }}
        </p>
      </div>

      <ul v-if="activeVersion.items?.length" class="ge-pr-item-list">
        <li v-for="item in activeVersion.items" :key="item.id" class="ge-pr-item">
          <div class="ge-pr-item-head">
            <span
              class="ge-pr-dot"
              :class="`st-${item.status || 'in_progress'}`"
              :title="STATUS_TONE[item.status]?.label || item.status"
              aria-hidden="true"
            />
            <strong class="ge-pr-item-title">{{ stripLeadingProjectPrefix(item.title, meta.projectName) }}</strong>
            <span v-if="item.actors?.length" class="ge-pr-actors">· {{ item.actors.join('、') }}</span>
            <StatusBadge v-if="item.status === 'blocked'" tone="error" size="sm">阻塞</StatusBadge>
            <StatusBadge v-else-if="item.status === 'planned'" tone="neutral" size="sm">计划中</StatusBadge>
            <StatusBadge v-else-if="item.status === 'discussed'" tone="neutral" size="sm">讨论中</StatusBadge>
            <StatusBadge v-if="item.confidence === 'low'" tone="warning" size="sm">待核实</StatusBadge>
          </div>
          <p v-if="item.detail" class="ge-pr-item-detail">{{ item.detail }}</p>
        </li>
      </ul>

      <p v-if="formatGaps(activeVersion.gaps)" class="ge-pr-gaps">
        <strong>待确认：</strong>{{ formatGaps(activeVersion.gaps) }}
      </p>
    </template>

    <div class="ge-pr-foot mono-num">
      <div class="ge-pr-foot-left">
        <span>
          <template v-if="sourceSummaryParts().length">依据：{{ sourceSummaryParts().join(' · ') }}</template>
          <template v-else>{{ activeVersion ? '已生成' : '暂无动态' }}</template>
        </span>
        <button
          v-if="rawItems.length"
          type="button"
          class="ge-pr-raw-toggle"
          @click="rawOpen = !rawOpen"
        >
          <span>{{ rawOpen ? '收起原始动态' : `查看原始动态 (${rawItems.length})` }}</span>
          <span class="ms sm" aria-hidden="true">{{ rawOpen ? 'expand_less' : 'expand_more' }}</span>
        </button>
      </div>
      <span v-if="activeVersion?.model">
        {{ activeVersion.model }}
        <template v-if="cacheRate(activeVersion)"> · 缓存 {{ cacheRate(activeVersion) }}%</template>
      </span>
    </div>

    <div v-if="rawOpen && rawItems.length" class="ge-pr-raw-list">
      <div v-for="(it, idx) in rawItems" :key="idx" class="ge-pr-raw-row">
        <span class="ge-pr-raw-src">{{ RAW_SOURCE_LABELS[it.source] || it.source }}</span>
        <a
          v-if="it.url"
          :href="it.url"
          target="_blank"
          rel="noopener noreferrer"
          class="ge-pr-raw-link"
        >
          {{ it.title }}
        </a>
        <span v-else class="ge-pr-raw-title">{{ it.title }}</span>
        <span class="ge-pr-raw-meta mono-num">
          <template v-if="it.actorName">{{ it.actorName }}</template>
          <template v-if="it.actorName && fmtClock(it.time)"> · </template>
          <template v-if="fmtClock(it.time)">{{ fmtClock(it.time) }}</template>
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ge-pr-card {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ge-pr-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.ge-pr-head-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1;
}
.ge-pr-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.ge-pr-title-row h3 {
  margin: 0;
  font-size: 15.5px;
  font-weight: 600;
}
.ge-pr-date {
  font-size: 15px;
  font-weight: 600;
}
.ge-pr-proj-link {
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
.ge-pr-proj-link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.ge-pr-ext {
  color: var(--md-sys-color-on-surface-faint);
}
.ge-pr-sub {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-pr-head-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.ge-pr-people {
  display: inline-flex;
  align-items: center;
  margin-right: 4px;
}
.ge-pr-ava {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--md-sys-color-surface-container-lowest);
  margin-left: -6px;
}
.ge-pr-ava:first-child {
  margin-left: 0;
}
.ge-pr-ava.ph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10.5px;
  font-weight: 600;
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
}
.ge-pr-more {
  margin-left: 5px;
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-pr-rev-note {
  margin: 0;
  padding: 8px 12px;
  border-radius: var(--ss-radius-md);
  background: var(--md-sys-color-surface-container-low);
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-pr-overview {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.ge-pr-headline {
  font-size: 15.5px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
  line-height: 1.45;
}
.ge-pr-summary {
  margin: 0;
  font-size: 13.5px;
  color: var(--md-sys-color-on-surface-variant);
  line-height: 1.6;
}
.ge-pr-item-list {
  margin: 0;
  padding: 10px 0 0 2px;
  border-top: 1px solid var(--ss-line);
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.ge-pr-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-left: 12px;
  border-left: 2px solid var(--ss-line);
}
.ge-pr-item-head {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  font-size: 13.5px;
}
.ge-pr-item-title {
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}
.ge-pr-actors {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-pr-item-detail {
  margin: 0;
  font-size: 13px;
  color: var(--md-sys-color-on-surface-variant);
  line-height: 1.55;
}
.ge-pr-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
  background: #2563eb;
}
.ge-pr-dot.st-done {
  background: var(--ss-success, #16a34a);
}
.ge-pr-dot.st-blocked {
  background: var(--md-sys-color-error);
}
.ge-pr-dot.st-planned,
.ge-pr-dot.st-discussed {
  background: var(--md-sys-color-outline);
}
.ge-pr-gaps {
  margin: 0;
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-pr-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding-top: 10px;
  border-top: 1px solid var(--ss-line);
  font-size: 12px;
  color: var(--md-sys-color-on-surface-faint);
}
.ge-pr-foot-left {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.ge-pr-raw-toggle {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  font-size: 12px;
  cursor: pointer;
}
.ge-pr-raw-toggle:hover {
  color: var(--md-sys-color-on-surface);
}
.ge-pr-raw-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: var(--ss-radius-md);
  background: var(--md-sys-color-surface-container-low);
}
.ge-pr-raw-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 12.5px;
  line-height: 1.45;
}
.ge-pr-raw-src {
  flex: none;
  font-size: 11px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface-variant);
  min-width: 44px;
}
.ge-pr-raw-link {
  color: var(--md-sys-color-on-surface);
  text-decoration: none;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ge-pr-raw-link:hover {
  text-decoration: underline;
  text-underline-offset: 2px;
}
.ge-pr-raw-title {
  color: var(--md-sys-color-on-surface);
  flex: 1;
  min-width: 0;
}
.ge-pr-raw-meta {
  flex: none;
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-faint);
}
@media (max-width: 600px) {
  .ge-pr-card {
    padding: 16px;
  }
}
</style>
