<script setup>
import { computed, ref } from 'vue'
import {
  ActivityHeatmap,
  Button,
  ContextNotesCard,
  DetailHero,
  DigestCard,
  DigestPanel,
  PriorityCard,
  SegmentedTabs,
  StageRail,
  StatusBadge,
  Switch,
  toast,
} from '../../index.js'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'

defineProps({
  section: { type: String, required: true },
  theme: { type: String, default: 'light' },
  accent: { type: String, default: 'mono' },
  locale: { type: String, default: 'zh-CN' },
})

defineEmits(['navigate', 'open-palette', 'update:locale'])

// ── 1. DetailHero & StageRail (Unified 0-based) ─────────────────────────────
const heroVariant = ref('flat')
const heroCurrentStep = ref(2) // 0-based: 第 3 阶段「核心研发」
const heroActiveStep = ref(2)

const HERO_VARIANT_TABS = [
  { value: 'flat', label: 'flat 扁平模式' },
  { value: 'card', label: 'card 卡片模式' },
]

const HERO_STAGES = [
  {
    key: 'proposal',
    label: '立项评审',
    title: '历史阶段：已完成立项与资源确认',
    selectable: true,
    deliverable: '立项评审纪要、范围说明与核心成员名单已归档。',
  },
  {
    key: 'prototype',
    label: '原型验证',
    title: '历史阶段：已完成核心链路原型',
    selectable: true,
    deliverable: '核心架构原型与关键基准测试已通过。',
  },
  {
    key: 'dev',
    label: '核心研发',
    title: '当前阶段：主力研发与模块联调',
    selectable: true,
    deliverable: '正在推进增量构建优化与无障碍焦点矩阵验证（进度 64%）。',
  },
  {
    key: 'qa',
    label: '集成测试',
    title: '未来阶段：可提前预览测试计划',
    selectable: true,
    deliverable: '预计下周进入多端回归测试与暗色对比度复核窗口。',
  },
  {
    key: 'release',
    label: '正式发布',
    title: '未来阶段：可提前预览发布清单',
    selectable: true,
    deliverable: '待完成灰度验证与变更日志核对后正式发布 v1.0.0。',
  },
]

const heroSelectedStage = computed(() => HERO_STAGES[heroActiveStep.value] || HERO_STAGES[0])

const heroStageRelation = computed(() => {
  if (heroActiveStep.value < heroCurrentStep.value) {
    return { label: '历史归档视图', tone: 'success', hint: '正在回看已完成阶段的历史记录（只读归档态）。' }
  }
  if (heroActiveStep.value === heroCurrentStep.value) {
    return { label: '当前进行中', tone: 'info', hint: '正在查看当前活跃阶段，可执行推进与交付操作。' }
  }
  return { label: '未来规划预览', tone: 'warning', hint: '正在提前浏览后续阶段的排期与前置清单。' }
})

function advanceHeroStage() {
  const next = heroCurrentStep.value < HERO_STAGES.length - 1 ? heroCurrentStep.value + 1 : 0
  heroCurrentStep.value = next
  heroActiveStep.value = next
  toast(`当前阶段已切换至（0-based index=${next}）：${HERO_STAGES[next].label}`, 'success')
}

const railDashed = ref(true)
const railActiveIndex = ref(2) // 0-based: index 2 => 显示序号 3「测试验收」

const STANDALONE_RAIL_ITEMS = [
  { key: 'design', label: '方案设计', state: 'done', selectable: true, title: '已完成方案评审' },
  { key: 'impl', label: '功能实现', state: 'done', selectable: true, title: '已完成代码合入' },
  { key: 'verify', label: '测试验收', state: 'current', selectable: true, title: '当前所处阶段' },
  { key: 'canary', label: '灰度放量', state: 'future', selectable: true, title: '可点击预览灰度计划' },
  { key: 'ga', label: '全量发布', state: 'future', selectable: false, title: '前置未完成，暂不可选' },
]

const railSelectedItem = computed(
  () => STANDALONE_RAIL_ITEMS[railActiveIndex.value] || STANDALONE_RAIL_ITEMS[2],
)

function onRailSelect({ item, index, key }) {
  railActiveIndex.value = index
  toast(`已选中阶段 index=${index}（序号 ${index + 1} / key=${key}）：${item.label}`, 'info')
}

const codeDetailHero = `<DetailHero
  title="星辰组件体系 v1.0"
  kicker="核心研发管线"
  icon="rocket_launch"
  subtitle="统一设计 Token、CSS @layer 样式分层与无障碍交互规范"
  :variant="variant"
  badge-label="核心研发"
  badge-tone="info"
  status-label="推进正常"
  status-tone="success"
  :steps="stages"
  :current-step="2"
  :active-step="activeStep"
  interactive-steps
  :progress="64"
  @select-step="(idx) => (activeStep = idx)"
>
  <template #meta>
    <span class="ge-meta-chip"><span class="ge-meta-k">负责人</span><strong>林然</strong></span>
    <span class="ge-meta-chip"><span class="ge-meta-k">里程碑</span><span class="ge-mono">2026-06-30</span></span>
  </template>
  <template #actions>
    <Button variant="filled" size="sm" @click="advanceStage">推进阶段</Button>
  </template>
</DetailHero>`

const codeStageRail = `<!-- 全面统一 0-based：currentStep=2 表示第 3 步，@select 统一回传 { item, index, key } -->
<StageRail
  :items="[
    { key: 'design', label: '方案设计', state: 'done', selectable: true },
    { key: 'impl', label: '功能实现', state: 'done', selectable: true },
    { key: 'verify', label: '测试验收', state: 'current', selectable: true },
    { key: 'canary', label: '灰度放量', state: 'future', selectable: true },
    { key: 'ga', label: '全量发布', state: 'future', selectable: false },
  ]"
  :current-step="2"
  :active-step="activeIndex"
  :dashed-future="dashedFuture"
  @select="({ index }) => (activeIndex = index)"
/>`

const detailHeroPropsRows = [
  { name: 'title', type: 'string', default: '必填', desc: '详情页主标题。' },
  { name: 'subtitle', type: 'string', default: "''", desc: '一句话摘要或简介。' },
  { name: 'icon / kicker', type: 'string', default: "''", desc: '标题旁（flat）或上方（card）的分类图标与文案。' },
  { name: 'variant', type: "'flat' | 'card'", default: "'card'", desc: '扁平无框模式（内置 StageRail）或卡片包裹模式（支持 #meta 与 progress）。' },
  { name: 'badgeLabel / badgeTone / badgeDot', type: 'string / BadgeTone / boolean', default: "'' / 'success' / true", desc: '主状态徽标配置。' },
  { name: 'statusLabel / statusTone / statusDot', type: 'string / BadgeTone / boolean', default: "'' / 'neutral' / true", desc: '次状态徽标配置。' },
  { name: 'steps', type: 'Array<string | DetailHeroStep>', default: '[]', desc: '阶段列表；未显式提供 selectable 时默认允许点击 idx <= currentStep。' },
  { name: 'currentStep', type: 'number', default: '-1', desc: '当前实际推进到的阶段索引（0-based）。' },
  { name: 'activeStep', type: 'number', default: '-1', desc: '当前正在查看的阶段索引（0-based），用于高亮回看视图。' },
  { name: 'interactiveSteps', type: 'boolean', default: 'false', desc: 'card 模式下是否允许点击阶段胶囊切换视图（flat 模式下由项的 selectable 决定）。' },
  { name: 'progress', type: 'number | null', default: 'null', desc: 'card 模式底部 3px 进度条百分比（0–100）。' },
  { name: 'ariaLabel', type: 'string', default: "''", desc: '容器无障碍标签。' },
]

const detailHeroEventsRows = [
  { name: 'select-step', params: '(index: number)', desc: '点击可选阶段时触发，回传 0-based 阶段索引。' },
]

const detailHeroSlotsRows = [
  { name: 'kicker / badges / actions', desc: '扩展分类按钮、前置自定义徽标与右侧操作按钮区。' },
  { name: 'alert', desc: '紧跟标题栏下方插入内联告警或横幅。' },
  { name: 'meta', desc: '仅 card 模式生效，展示 .ge-meta-chip 元信息胶囊行。' },
  { name: 'rail', desc: '仅 flat 模式生效，替换默认内置 StageRail。' },
]

const stageRailPropsRows = [
  { name: 'items', type: 'Array<string | StageRailItem>', default: '[]', desc: '阶段项数组；state 支持 done / current / future，step 可选（同样 0-based），selectable 为 false 时渲染禁用态。' },
  { name: 'currentStep', type: 'number', default: '0', desc: '当前阶段 0-based 索引；项未声明 state 时按此自动推导 done / current / future。' },
  { name: 'activeStep', type: 'number', default: '-1', desc: '当前浏览中的阶段 0-based 索引，用于显示 is-viewing 高亮态（-1 时自动跟随 current）。' },
  { name: 'activeKey', type: 'string | number', default: "''", desc: '按 key 或 label 匹配高亮浏览态（优先级高于 activeStep）。' },
  { name: 'dashedFuture', type: 'boolean', default: 'true', desc: '未来阶段之间的连线是否显示虚线样式。' },
  { name: 'ariaLabel', type: 'string', default: "''", desc: '导航地标 aria-label。' },
]

const stageRailEventsRows = [
  { name: 'select', params: '({ item, index, key })', desc: '点击 selectable 为 true 的阶段按钮时触发，统一回传原始项、0-based 下标与唯一 key。' },
]

// ── 2. PriorityCard (tone: 'neutral' | 'info' | 'error') ────────────────────
const ERROR_THUMB_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 92">' +
      '<rect width="144" height="92" rx="10" fill="#27272a"/>' +
      '<rect x="14" y="16" width="52" height="10" rx="5" fill="#71717a"/>' +
      '<rect x="14" y="34" width="116" height="8" rx="4" fill="#52525b"/>' +
      '<rect x="14" y="50" width="90" height="8" rx="4" fill="#52525b"/>' +
      '<circle cx="118" cy="68" r="10" fill="#ef4444"/>' +
      '</svg>',
  )

const codePriorityCard = `<PriorityCard
  tone="neutral"
  kicker="下一步行动"
  title="提交 v1.0.0 候选构建包"
  description="核心组件与交互文档已完成验收，上传构建产物后即可进入最终发布确认。"
  icon="rocket_launch"
  action-label="发起构建"
  @action="onTriggerBuild"
/>

<PriorityCard
  tone="info"
  kicker="评审进展"
  title="等待跨组接口契约确认"
  description="文档已同步至协作团队，预计今日 18:00 前完成定稿。"
  icon="info"
  action-label="查看评审单"
  action-tone="outlined"
  @action="onInspect"
/>

<PriorityCard
  tone="error"
  kicker="阻塞告警"
  title="3 个高优回归缺陷待排查"
  description="弱网重连偶发状态不同步，需先修复后再开启灰度放量。"
  :thumbnail="previewImg"
  alert-badge
  action-label="立即排查"
  @action="onInspectError"
/>`

const priorityPropsRows = [
  { name: 'tone', type: "'neutral' | 'info' | 'error'", default: "'neutral'", desc: '语义语气：neutral（常规行动）、info（同步信息）、error（左红条阻塞告警）。' },
  { name: 'kicker', type: 'string', default: "''", desc: '标题上方的简短引导标签。' },
  { name: 'title', type: 'string', default: '必填', desc: '重点卡片主标题。' },
  { name: 'description', type: 'string', default: "''", desc: '说明正文。' },
  { name: 'actionLabel', type: 'string', default: "''", desc: '右侧主操作按钮文案。' },
  { name: 'actionTone', type: "'primary' | 'danger' | 'outlined' | ''", default: "''", desc: '操作按钮样式；留空时 error 默认 danger，其余默认 primary。' },
  { name: 'icon', type: 'string', default: "''", desc: '左侧 44×44 图标槽内的 Material Symbols 名称（未传 thumbnail 时展示）。' },
  { name: 'thumbnail / thumbnailAlt', type: 'string', default: "''", desc: '左侧 72×46 缩略图 URL 与替代文案。' },
  { name: 'alertBadge', type: 'boolean', default: 'false', desc: '缩略图右上角是否叠加红色「!」角标。' },
  { name: 'role', type: 'string', default: "'status'", desc: 'ARIA role 属性，可按需覆盖或置空。' },
]

const priorityEventsRows = [
  { name: 'action', params: '()', desc: '点击内置右侧操作按钮时触发。' },
]

const prioritySlotsRows = [
  { name: 'leading', desc: '完全自定义左侧图标/缩略图区域。' },
  { name: 'meta', desc: '在说明正文下方追加元信息或状态徽标。' },
  { name: 'action', desc: '自定义右侧按钮组（覆盖内置 actionLabel 按钮）。' },
]

// ── 3. DigestCard & DigestPanel (100% Domain-Neutral Release Digest) ────────
const RELEASE_SOURCE_LABELS = {
  pr: '合并请求',
  issue: '缺陷修复',
  build: '构建产物',
  doc: '变更文档',
}

const RELEASE_STATUS_LABELS = {
  done: '已完成',
  in_progress: '验证中',
  planned: '待排期',
  discussed: '评审中',
  blocked: '已阻塞',
}

const RELEASE_VERSION_LABELS = {
  auto: '自动汇总',
  manual: '手动生成',
  revision: '人工修订',
}

function formatReleaseSources(ver) {
  const stats = ver?.sourceStats || {}
  return [
    stats.pr ? { key: 'pr', label: '合并请求', value: `${stats.pr} 项` } : null,
    stats.issue ? { key: 'issue', label: '缺陷修复', value: `${stats.issue} 项` } : null,
    stats.build ? { key: 'build', label: '构建产物', value: `${stats.build} 个` } : null,
    stats.doc ? { key: 'doc', label: '变更文档', value: `${stats.doc} 篇` } : null,
  ].filter(Boolean)
}

const SINGLE_DIGEST_VERSIONS = [
  {
    version: 2,
    source: 'revision',
    createdAt: '2026-05-18T11:30:00.000Z',
    revisionNote: '补充 CSS @layer 渐进接入说明，并将 Safari Top-Layer 回归项标为阻塞待核验',
    headline: 'v1.0.0 候选发布摘要：53 个组件 API 定稿，待完成移动端回归验证',
    summary: '本轮版本发布聚焦单命名空间 Token 收口、13 个基础原语补齐与中/英双语 ConfigProvider，核心自动化测试已全量通过。',
    contributors: [
      { id: 'u1', name: '林然' },
      { id: 'u2', name: '陈默' },
      { id: 'u3', name: '苏禾' },
      { id: 'u4', name: '周屿' },
    ],
    items: [
      {
        id: 'dg-1',
        group: '核心变更',
        title: 'CSS @layer 样式分层与 --ge-* 单命名空间定稿',
        status: 'done',
        actors: ['林然', '陈默'],
        detail: '拆分 tokens / reset / base / patterns 四层，宿主应用可直接覆写变量或跳过 reset.css 渐进接入。',
      },
      {
        id: 'dg-2',
        group: '核心变更',
        title: '新增 Tooltip / Popover / DropdownMenu Top-Layer 套件',
        status: 'in_progress',
        actors: ['苏禾'],
        detail: '已完成键盘漫游焦点与视口避界翻转逻辑，正在补齐移动端触控关闭测试。',
      },
      {
        id: 'dg-3',
        group: '风险与兼容性',
        title: 'Safari 嵌套弹窗 Top-Layer 层叠回退检查',
        status: 'blocked',
        actors: ['陈默', '周屿'],
        detail: '旧版浏览器降级 fixed 定位时偶发 z-index 被局部层压住，等待实机复核。',
      },
      {
        id: 'dg-4',
        group: '风险与兼容性',
        title: '自动生成迁移脚本（codemod）评估',
        status: 'planned',
        confidence: 'low',
        actors: ['林然'],
        detail: '待确认是否纳入 v1.1 迭代，当前提供人工对照清单。',
      },
    ],
    gaps: ['确认旧版浏览器降级定位用例覆盖率', '冻结最终发布窗口与变更日志文案'],
    sourceStats: { pr: 14, issue: 5, build: 3, doc: 2 },
    model: 'release-summarizer-v1',
    promptTokens: 4800,
    cachedTokens: 3360,
  },
  {
    version: 1,
    source: 'auto',
    createdAt: '2026-05-18T09:05:00.000Z',
    headline: '完成 v1.0.0-rc.1 候选构建并汇总主干变更',
    summary: '自动提炼当日合并请求、构建流水线与文档变更记录。',
    contributors: [
      { id: 'u1', name: '林然' },
      { id: 'u2', name: '陈默' },
      { id: 'u3', name: '苏禾' },
    ],
    items: [
      {
        id: 'dg-v1-1',
        group: '核心变更',
        title: 'CSS @layer 样式分层与 --ge-* 单命名空间定稿',
        status: 'done',
        actors: ['林然', '陈默'],
        detail: '主干已完成四层拆分与冒烟验证。',
      },
      {
        id: 'dg-v1-2',
        group: '核心变更',
        title: 'Top-Layer 浮层套件联调',
        status: 'in_progress',
        actors: ['苏禾'],
        detail: '正在整理键盘导航单测。',
      },
    ],
    gaps: ['需人工核实旧版浏览器降级方案是否构成发布阻塞'],
    sourceStats: { pr: 11, issue: 4, build: 2 },
    model: 'release-summarizer-v1',
    promptTokens: 4120,
    cachedTokens: 2472,
  },
]

const singleDigest = {
  id: 'dig-single-1',
  title: '版本发布摘要 · v1.0.0-rc.2',
  subtitle: '发布通道：Public ESM',
  badge: [
    { label: '候选版', tone: 'info' },
    { label: '已验证', tone: 'success' },
  ],
  reportDate: '2026-05-18',
  currentVersion: 2,
  versionCount: 2,
  updatedAt: '2026-05-18T11:30:00.000Z',
  latest: SINGLE_DIGEST_VERSIONS[0],
  rawItems: [
    {
      id: 'raw-1',
      source: 'pr',
      title: 'feat(styles): split tokens/reset/base/patterns into explicit @layer',
      url: 'https://github.com/GoldenEggs-Workshop/ge-ui',
      actorName: '林然',
      time: '2026-05-18T02:20:00.000Z',
    },
    {
      id: 'raw-2',
      source: 'issue',
      title: 'fix(date-picker): support arrow-key calendar navigation across months',
      actorName: '陈默',
      time: '2026-05-18T06:45:00.000Z',
    },
    {
      id: 'raw-3',
      source: 'doc',
      title: 'docs: add ConfigProvider i18n and DataTable interactive examples',
      actorName: '苏禾',
      time: '2026-05-18T08:10:00.000Z',
    },
    {
      id: 'raw-4',
      source: 'build',
      title: 'release artifact v1.0.0-rc.2 verified (0 runtime deps)',
      actorName: '周屿',
      time: '2026-05-18T09:50:00.000Z',
    },
  ],
}

async function loadSingleVersions() {
  await new Promise((r) => setTimeout(r, 200))
  return SINGLE_DIGEST_VERSIONS
}

// DigestPanel interactive multi-day demo state
const panelBusy = ref(false)
const panelLoading = ref(false)

const panelVersionStore = ref({
  'rel-2026-05-18': [
    {
      version: 2,
      source: 'revision',
      createdAt: '2026-05-18T11:15:00.000Z',
      revisionNote: '补充构建产物体积下降数据',
      headline: 'v1.0.0-rc.2：图标子集压缩 32%，全量单测绿灯',
      summary: '今日完成离线图标子集重新裁剪与全量组件冒烟测试，文档站产物构建零告警。',
      contributors: [{ id: 'u1', name: '林然' }, { id: 'u2', name: '陈默' }],
      items: [
        {
          id: 'p18-1',
          title: '离线字体子集扫描器升级',
          status: 'done',
          actors: ['林然'],
          detail: '补全 Button / Input / DropdownMenu 图标静态提取，总产物体积控制在百 KB 级。',
        },
        {
          id: 'p18-2',
          title: 'DataTable 键盘选择与分页回归验证',
          status: 'in_progress',
          actors: ['陈默'],
          detail: '已完成半选态与失效 key 裁剪用例，补充窄屏滚动检查。',
        },
      ],
      gaps: [],
      sourceStats: { pr: 9, issue: 3, build: 1 },
      model: 'release-summarizer-v1',
      promptTokens: 3600,
      cachedTokens: 2520,
    },
    {
      version: 1,
      source: 'auto',
      createdAt: '2026-05-18T08:30:00.000Z',
      headline: '完成字体子集升级并推进 DataTable 回归检查',
      summary: '早间自动整理主干合并记录与构建结果。',
      contributors: [{ id: 'u1', name: '林然' }, { id: 'u2', name: '陈默' }],
      items: [
        {
          id: 'p18-v1-1',
          title: '离线字体子集扫描器升级',
          status: 'done',
          actors: ['林然'],
          detail: '已合入主干并通过基础校验。',
        },
      ],
      gaps: ['待补充最终产物体积实测数字'],
      sourceStats: { pr: 7, issue: 2 },
      model: 'release-summarizer-v1',
      promptTokens: 3100,
      cachedTokens: 1860,
    },
  ],
  'rel-2026-05-17': [
    {
      version: 1,
      source: 'auto',
      createdAt: '2026-05-17T10:00:00.000Z',
      headline: 'ConfigProvider 国际化与双语时间格式化合入主干',
      summary: '内置 zh-CN 与 en-US 两套完整语言包，并支持嵌套局部覆写。',
      contributors: [{ id: 'u3', name: '苏禾' }, { id: 'u4', name: '周屿' }],
      items: [
        {
          id: 'p17-1',
          title: '实现 ConfigProvider 与 useLocale 注入链',
          status: 'done',
          actors: ['苏禾'],
          detail: '所有选择器、分页器与通知中心自动响应语言切换。',
        },
        {
          id: 'p17-2',
          title: '补齐 TypeScript 类型声明（types/index.d.ts）',
          status: 'done',
          actors: ['周屿'],
          detail: '为全部 53 个组件与工具函数提供完整 Props / Events / Slots 补全。',
        },
      ],
      gaps: [],
      sourceStats: { pr: 8, issue: 4, doc: 2 },
      model: 'release-summarizer-v1',
      promptTokens: 3420,
      cachedTokens: 2394,
    },
  ],
  'rel-2026-05-16': [
    {
      version: 1,
      source: 'auto',
      createdAt: '2026-05-16T10:12:00.000Z',
      headline: '锁定 v1.0.0 公共 API 清单并移除领域耦合组件',
      summary: '确定 53 个领域无关组件清单，所有样式变量收口至 --ge-* 命名空间。',
      contributors: [{ id: 'u1', name: '林然' }, { id: 'u3', name: '苏禾' }],
      items: [
        {
          id: 'p16-1',
          title: 'v1.0.0 公共边界审计与命名统一',
          status: 'done',
          actors: ['林然', '苏禾'],
          detail: '完成全部导出清单与迁移文档定稿。',
        },
      ],
      gaps: [],
      sourceStats: { pr: 5, doc: 3 },
      model: 'release-summarizer-v1',
      promptTokens: 2800,
      cachedTokens: 1680,
    },
  ],
})

const panelReports = ref([
  {
    id: 'rel-2026-05-18',
    title: '版本发布摘要',
    reportDate: '2026-05-18',
    currentVersion: 2,
    versionCount: 2,
    updatedAt: '2026-05-18T11:15:00.000Z',
    latest: panelVersionStore.value['rel-2026-05-18'][0],
    rawItems: [
      { id: 'r1', source: 'pr', title: 'perf(icons): prune unused glyphs in subset builder', actorName: '林然', time: '2026-05-18T03:15:00.000Z' },
      { id: 'r2', source: 'issue', title: 'test(table): verify indeterminate checkbox across pages', actorName: '陈默', time: '2026-05-18T07:40:00.000Z' },
    ],
  },
  {
    id: 'rel-2026-05-17',
    title: '版本发布摘要',
    reportDate: '2026-05-17',
    currentVersion: 1,
    versionCount: 1,
    updatedAt: '2026-05-17T10:00:00.000Z',
    latest: panelVersionStore.value['rel-2026-05-17'][0],
    rawItems: [
      { id: 'r3', source: 'pr', title: 'feat(locale): add ConfigProvider and zhCN/enUS packs', actorName: '苏禾', time: '2026-05-17T04:10:00.000Z' },
    ],
  },
  {
    id: 'rel-2026-05-16',
    title: '版本发布摘要',
    reportDate: '2026-05-16',
    currentVersion: 1,
    versionCount: 1,
    updatedAt: '2026-05-16T10:12:00.000Z',
    latest: panelVersionStore.value['rel-2026-05-16'][0],
    rawItems: [],
  },
])

async function loadPanelVersions(reportId) {
  await new Promise((r) => setTimeout(r, 180))
  return panelVersionStore.value[reportId] || []
}

function onPanelRevise({ report, feedback }) {
  if (panelBusy.value || !report) return
  panelBusy.value = true
  setTimeout(() => {
    const nextVer = Number(report.currentVersion || 1) + 1
    const nowIso = new Date().toISOString()
    const newLatest = {
      ...report.latest,
      version: nextVer,
      source: 'revision',
      createdAt: nowIso,
      revisionNote: feedback,
      summary: `${report.latest?.summary || ''}（已按修订意见更新：${feedback.slice(0, 36)}）`,
    }
    const history = panelVersionStore.value[report.id] || []
    panelVersionStore.value = {
      ...panelVersionStore.value,
      [report.id]: [newLatest, ...history],
    }
    panelReports.value = panelReports.value.map((r) =>
      r.id === report.id
        ? {
            ...r,
            currentVersion: nextVer,
            versionCount: nextVer,
            updatedAt: nowIso,
            latest: newLatest,
          }
        : r,
    )
    panelBusy.value = false
    toast(`已生成 ${report.reportDate} 修订版本 v${nextVer}`, 'success')
  }, 420)
}

function onPanelGenerate({ date }) {
  if (panelBusy.value || !date) return
  panelBusy.value = true
  setTimeout(() => {
    const nowIso = new Date().toISOString()
    const existing = panelReports.value.find((r) => r.reportDate === date)
    if (existing) {
      const nextVer = Number(existing.currentVersion || 1) + 1
      const newLatest = {
        ...existing.latest,
        version: nextVer,
        source: 'manual',
        createdAt: nowIso,
        revisionNote: '',
        headline: `${existing.latest?.headline || '版本发布进展'}（已按最新变更重生成）`,
      }
      const history = panelVersionStore.value[existing.id] || []
      panelVersionStore.value = {
        ...panelVersionStore.value,
        [existing.id]: [newLatest, ...history],
      }
      panelReports.value = panelReports.value.map((r) =>
        r.id === existing.id
          ? { ...r, currentVersion: nextVer, versionCount: nextVer, updatedAt: nowIso, latest: newLatest }
          : r,
      )
      panelBusy.value = false
      toast(`已重新生成 ${date} 摘要（v${nextVer}）`, 'success')
      return
    }

    const newId = `rel-${date}`
    const freshVersion = {
      version: 1,
      source: 'manual',
      createdAt: nowIso,
      headline: `${date} 版本发布摘要：核心构建与文档校验通过`,
      summary: '基于当日合并请求、构建流水线与变更文档生成的通用发布摘要。',
      contributors: [{ id: 'u1', name: '林然' }, { id: 'u3', name: '苏禾' }],
      items: [
        {
          id: `${newId}-1`,
          title: '自动化回归用例补充',
          status: 'done',
          actors: ['林然'],
          detail: '新增 16 条关键交互路径测试，全部通过。',
        },
        {
          id: `${newId}-2`,
          title: '发布说明与迁移清单复核',
          status: 'in_progress',
          actors: ['苏禾'],
          detail: '核对全部导出组件 Props 与双语示例。',
        },
      ],
      gaps: [],
      sourceStats: { pr: 5, build: 2, doc: 1 },
      model: 'release-summarizer-v1',
      promptTokens: 2650,
      cachedTokens: 1590,
    }
    panelVersionStore.value = {
      ...panelVersionStore.value,
      [newId]: [freshVersion],
    }
    const created = {
      id: newId,
      title: '版本发布摘要',
      reportDate: date,
      currentVersion: 1,
      versionCount: 1,
      updatedAt: nowIso,
      latest: freshVersion,
      rawItems: [
        { id: `${newId}-raw-1`, source: 'pr', title: 'test(core): add release verification suite', actorName: '林然', time: nowIso },
      ],
    }
    panelReports.value = [created, ...panelReports.value].sort((a, b) => b.reportDate.localeCompare(a.reportDate))
    panelBusy.value = false
    toast(`已生成 ${date} 版本发布摘要（v1）`, 'success')
  }, 450)
}

function onPanelRefresh() {
  if (panelLoading.value) return
  panelLoading.value = true
  setTimeout(() => {
    panelLoading.value = false
    toast('版本发布摘要列表已刷新', 'info')
  }, 360)
}

const codeDigestCard = `<DigestCard
  :report="releaseDigest"
  can-open
  can-edit
  ready
  :load-versions="loadVersions"
  :source-labels="{ pr: '合并请求', issue: '缺陷修复', build: '构建产物', doc: '变更文档' }"
  :status-labels="{ done: '已完成', in_progress: '验证中', blocked: '已阻塞', planned: '待排期' }"
  :version-labels="{ auto: '自动汇总', manual: '手动生成', revision: '人工修订' }"
  :sources-summary="formatReleaseSources"
  @open="onOpen"
  @generate="onGenerate"
  @revise="onRevise"
/>`

const codeDigestPanel = `<DigestPanel
  title="版本发布摘要"
  subtitle="通过 sourceLabels / sourcesSummary 注入任意业务数据源，零领域硬编码"
  :reports="reports"
  :loading="loading"
  :busy="busy"
  today="2026-05-18"
  can-edit
  ready
  :initial-visible="2"
  :load-versions="loadVersions"
  :source-labels="sourceLabels"
  :status-labels="statusLabels"
  :version-labels="versionLabels"
  :sources-summary="formatReleaseSources"
  @generate="onGenerate"
  @revise="onRevise"
  @refresh="onRefresh"
/>`

const digestCardPropsRows = [
  { name: 'report', type: 'object | null', default: 'null', desc: '通用摘要对象（含 id、title、subtitle、badge、reportDate、currentVersion、versionCount、latest、rawItems）。' },
  { name: 'fallbackMeta', type: 'object | null', default: 'null', desc: '尚未生成摘要时的兜底元信息与原始活动条目（rawItems / contributors）。' },
  { name: 'date / showHeader / href / canOpen', type: 'string / boolean', default: "'' / true / '' / false", desc: '兜底日期、头部显隐、外链跳转地址与按钮点击打开控制。' },
  { name: 'canEdit / ready / busy', type: 'boolean', default: 'false / false / false', desc: '是否展示生成/修订按钮、后端服务是否就绪及异步进行中状态。' },
  { name: 'loadVersions', type: '(reportId: string) => Promise<Array>', default: 'null', desc: '异步加载历史版本列表函数；versionCount > 1 时启用版本下拉切换。' },
  { name: 'sourceLabels / statusLabels / versionLabels', type: 'Record<string, string>', default: '内置中文默认', desc: '100% 领域无关标签映射，由消费方按自身数据源、条目状态与版本来源注入。' },
  { name: 'sourcesSummary', type: 'DigestSourceSummaryItem[] | Function | null', default: 'null', desc: '底部来源统计摘要数组或格式化函数；留空时自动读取 sourceStats + sourceLabels。' },
  { name: 'generateLabel / reviseLabel / emptyTitle / emptyDescription', type: 'string', default: 'locale.digest.*', desc: '按钮与空态文案定制（默认跟随 ConfigProvider 双语切换）。' },
]

const digestCardEventsRows = [
  { name: 'open', params: '({ report, meta })', desc: 'canOpen 为 true 且点击卡片标题时触发。' },
  { name: 'generate', params: '({ report, date })', desc: '点击生成或重生成按钮时触发。' },
  { name: 'revise', params: '(report: object)', desc: '点击修订按钮时触发。' },
]

const digestCardSlotsRows = [
  { name: 'header-extra / meta / empty-actions', desc: '分别在标题行右侧、头部下方扩展元信息区、以及无摘要时覆写操作按钮。' },
]

const digestPanelPropsRows = [
  { name: 'reports', type: 'Array<object>', default: '[]', desc: '按日倒序排列的摘要列表；修订成功后若对应项 currentVersion 递增，面板会自动关闭修订弹窗并清空草稿。' },
  { name: 'loading / canEdit / ready / busy', type: 'boolean', default: 'false', desc: '列表骨架态、编辑开关、服务就绪态与异步锁定态。' },
  { name: 'today / initialVisible', type: 'string / number', default: '本地当日 / 1', desc: '生成弹窗可选日期上限基准（YYYY-MM-DD）与默认可见份数。' },
  { name: 'loadVersions / sourceLabels / statusLabels / versionLabels / sourcesSummary', type: '透传配置', default: '见 DigestCard', desc: '全量透传至每张 DigestCard，支持任意业务域定制。' },
  { name: 'title / subtitle / generateHint / generateLabel / reviseLabel / emptyTitle / emptyDescription', type: 'string', default: 'locale.digest.*', desc: '面板标题、说明及弹窗提示文案。' },
]

const digestPanelEventsRows = [
  { name: 'generate', params: '({ date: string })', desc: '在生成弹窗确认日期或点击单卡重生成时触发。' },
  { name: 'revise', params: '({ report: object, feedback: string })', desc: '提交修订意见时触发；若异步失败未提升版本号，弹窗保留草稿以便直接重试。' },
  { name: 'refresh', params: '()', desc: '点击面板右上角刷新按钮时触发。' },
]
</script>

<template>
  <!-- 1. DetailHero & StageRail -->
  <template v-if="section === 'detail-hero'">
    <DemoBlock
      title="DetailHero 详情头部与 0-based 阶段轨联动"
      description="支持 flat（扁平嵌入 StageRail）与 card（卡片包裹 #meta 与进度条）两种变体；current-step 与 active-step 全量统一为 0-based 下标。"
      :code="codeDetailHero"
    >
      <template #controls>
        <SegmentedTabs
          v-model="heroVariant"
          :items="HERO_VARIANT_TABS"
          size="sm"
          aria-label="切换 DetailHero 变体"
        />
      </template>

      <div class="doc-col">
        <DetailHero
          title="星辰组件体系 v1.0"
          kicker="核心研发管线"
          icon="rocket_launch"
          subtitle="统一设计 Token、CSS @layer 样式分层与无障碍交互规范"
          :variant="heroVariant"
          :badge-label="HERO_STAGES[heroCurrentStep].label"
          badge-tone="info"
          status-label="推进正常"
          status-tone="success"
          :steps="HERO_STAGES"
          :current-step="heroCurrentStep"
          :active-step="heroActiveStep"
          interactive-steps
          :progress="Math.round(((heroCurrentStep + 1) / HERO_STAGES.length) * 100)"
          @select-step="heroActiveStep = $event"
        >
          <template #meta>
            <span class="ge-meta-chip">
              <span class="ge-meta-k">负责人</span>
              <strong>林然</strong>
            </span>
            <span class="ge-meta-chip">
              <span class="ge-meta-k">目标节点</span>
              <span class="ge-mono">2026-06-30</span>
            </span>
            <span class="ge-meta-chip">
              <span class="ge-meta-k">代码仓</span>
              <span class="ge-mono">acme/design-system</span>
            </span>
          </template>

          <template #actions>
            <Button variant="outlined" size="sm" @click="toast('已复制详情链接', 'success')">分享</Button>
            <Button variant="filled" size="sm" @click="advanceHeroStage">推进阶段</Button>
          </template>
        </DetailHero>

        <div class="dw-stage-panel">
          <div class="dw-stage-panel-head">
            <div class="doc-row">
              <strong class="dw-stage-name">
                阶段 {{ heroActiveStep + 1 }}（index={{ heroActiveStep }}）：{{ heroSelectedStage.label }}
              </strong>
              <StatusBadge :tone="heroStageRelation.tone" dot size="sm">
                {{ heroStageRelation.label }}
              </StatusBadge>
            </div>
            <Button
              v-if="heroActiveStep !== heroCurrentStep"
              variant="text"
              size="sm"
              @click="heroActiveStep = heroCurrentStep"
            >
              回到当前阶段
            </Button>
          </div>
          <p class="doc-note">{{ heroSelectedStage.deliverable }}</p>
          <span class="dw-stage-hint">{{ heroStageRelation.hint }}</span>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="StageRail 独立阶段进度轨（统一 0-based）"
      description="v1.0.0 将 StageRail 与 DetailHero 完全统一为 0-based 索引（圆圈内自动渲染 index + 1），@select 回传 { item, index, key }；第 5 步演示不可选禁用态。"
      :code="codeStageRail"
    >
      <template #controls>
        <Switch v-model="railDashed" size="sm" label="未来虚线 dashed-future" />
      </template>

      <div class="doc-col">
        <StageRail
          :items="STANDALONE_RAIL_ITEMS"
          :current-step="2"
          :active-step="railActiveIndex"
          :dashed-future="railDashed"
          @select="onRailSelect"
        />
        <div class="doc-row">
          <span class="doc-state-pill">activeStep (0-based) = {{ railActiveIndex }}</span>
          <span class="doc-state-pill">key={{ railSelectedItem.key }}</span>
          <span class="doc-state-pill">state={{ railSelectedItem.state }}</span>
          <span class="doc-note">{{ railSelectedItem.title }}</span>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="DetailHero Props" kind="props" :rows="detailHeroPropsRows" />
    <ApiTable title="DetailHero Events" kind="events" :rows="detailHeroEventsRows" />
    <ApiTable title="DetailHero Slots" kind="slots" :rows="detailHeroSlotsRows" />
    <ApiTable title="StageRail Props" kind="props" :rows="stageRailPropsRows" />
    <ApiTable title="StageRail Events" kind="events" :rows="stageRailEventsRows" />
  </template>

  <!-- 2. PriorityCard -->
  <template v-else-if="section === 'priority-card'">
    <DemoBlock
      title="PriorityCard 三种语气（neutral / info / error）与告警角标"
      description="v1.0.0 统一语义色命名为 neutral（常规行动）、info（信息同步）与 error（左红条阻塞告警 + thumbnail + alert-badge）。"
      :code="codePriorityCard"
    >
      <div class="doc-col">
        <PriorityCard
          tone="neutral"
          kicker="下一步行动"
          title="提交 v1.0.0 候选构建包"
          description="核心组件与交互文档已完成验收，上传构建产物后即可进入最终发布确认。"
          icon="rocket_launch"
          action-label="发起构建"
          @action="toast('已触发候选构建流水线', 'success')"
        />

        <PriorityCard
          tone="info"
          kicker="评审进展"
          title="等待跨组接口契约确认"
          description="接口变更文档已同步至协作团队，预计今日 18:00 前完成定稿。"
          icon="info"
          action-label="查看评审单"
          action-tone="outlined"
          @action="toast('已打开跨组接口评审单', 'info')"
        />

        <PriorityCard
          tone="error"
          kicker="阻塞告警"
          title="3 个高优回归缺陷待处理"
          description="弱网重连场景偶发状态不同步，需先完成修复验证后再开启灰度放量。"
          :thumbnail="ERROR_THUMB_SVG"
          thumbnail-alt="阻塞告警预览图"
          alert-badge
          action-label="立即排查"
          @action="toast('已定位到 3 条高优阻塞缺陷清单', 'error')"
        />
      </div>
    </DemoBlock>

    <ApiTable title="PriorityCard Props" kind="props" :rows="priorityPropsRows" />
    <ApiTable title="PriorityCard Events" kind="events" :rows="priorityEventsRows" />
    <ApiTable title="PriorityCard Slots" kind="slots" :rows="prioritySlotsRows" />
  </template>

  <!-- 3. DigestCard & DigestPanel -->
  <template v-else>
    <DemoBlock
      title="DigestCard 领域无关结构化摘要卡片（版本发布摘要示例）"
      description="通过 sourceLabels / statusLabels / versionLabels / sourcesSummary 注入任意数据源，支持分组条目、贡献者头像栈、可折叠原始明细与历史版本切换。"
      :code="codeDigestCard"
      surface="subtle"
    >
      <DigestCard
        :report="singleDigest"
        can-open
        can-edit
        ready
        :load-versions="loadSingleVersions"
        :source-labels="RELEASE_SOURCE_LABELS"
        :status-labels="RELEASE_STATUS_LABELS"
        :version-labels="RELEASE_VERSION_LABELS"
        :sources-summary="formatReleaseSources"
        @open="({ meta }) => toast(`打开摘要详情：${meta.title}`, 'info')"
        @generate="({ date }) => toast(`触发重生成：${date}`, 'info')"
        @revise="(r) => toast(`打开 ${r.title} (${r.reportDate}) 修订弹窗`, 'info')"
      />
    </DemoBlock>

    <DemoBlock
      title="DigestPanel 完整摘要面板（按日生成 / 版本历史 / 修订草稿保护）"
      description="内置日期生成弹窗、修订意见草稿保护（修订成功提升版本号后自动关闭弹窗）与超过 initial-visible 时的折叠展开。点击「修订」「历史版本」或「生成报告」实测。"
      :code="codeDigestPanel"
      surface="subtle"
    >
      <DigestPanel
        title="版本发布摘要"
        subtitle="每日自动汇总合并请求、缺陷修复、构建产物与变更文档；原始活动默认折叠在底栏"
        generate-hint="选择目标日期后将自动拉取当日变更并生成新版摘要。"
        :reports="panelReports"
        :loading="panelLoading"
        :busy="panelBusy"
        today="2026-05-18"
        can-edit
        ready
        :initial-visible="2"
        :load-versions="loadPanelVersions"
        :source-labels="RELEASE_SOURCE_LABELS"
        :status-labels="RELEASE_STATUS_LABELS"
        :version-labels="RELEASE_VERSION_LABELS"
        :sources-summary="formatReleaseSources"
        @generate="onPanelGenerate"
        @revise="onPanelRevise"
        @refresh="onPanelRefresh"
      />
    </DemoBlock>

    <DemoBlock
      title="ActivityHeatmap 纯二元按日活跃热力图"
      description="仅区分「有记录」与「无记录」两态，不做深浅工作量色阶；点击任意日期格子即可定位查看当日摘要。"
      code="<ActivityHeatmap :active-dates='dates' end-date='2026-05-18' :weeks='16' :selected-date='selectedDay' @select='d => selectedDay = d' />"
      surface="subtle"
    >
      <div class="ge-card" style="padding: 16px 20px">
        <ActivityHeatmap
          title="近期活跃记录"
          :active-dates="['2026-05-18', '2026-05-15', '2026-05-14', '2026-05-12', '2026-05-08', '2026-05-05', '2026-04-28', '2026-04-21']"
          end-date="2026-05-18"
          :weeks="16"
          selected-date="2026-05-18"
          @select="(d) => toast(`定位到日期：${d}`, 'info')"
        />
      </div>
    </DemoBlock>

    <DemoBlock
      title="ContextNotesCard 折叠式只读背景与零自由输入反馈"
      description="默认折叠不打扰主视图；展开查看只读客观条目，点击反馈仅提供预设单选，杜绝自由文本工单化。"
      code="<ContextNotesCard title='工作背景' :items='notes' :flag-options='reasons' @flag='onFlag' />"
      surface="subtle"
    >
      <ContextNotesCard
        title="参考背景"
        subtitle="默认折叠，仅展示客观摘要条目"
        :items="[
          { id: 'n1', tag: '近期主攻', text: '主攻渲染管线合批与打包体积极限优化', pinned: true, meta: '2026-05-18' },
          { id: 'n2', tag: '外部依赖', text: '等待第三方接口联调文档确认回调签名字段', flagged: true, meta: '2026-05-16' },
        ]"
        :flag-options="[
          { value: 'outdated', label: '已过时', description: '事项已完成或不再适用' },
          { value: 'wrong_scope', label: '归属有误', description: '该条目不属于当前项目或成员' },
          { value: 'inaccurate', label: '事实不准', description: '表述与实际情况存在偏差' },
        ]"
        @flag="({ id, reason }) => toast(`已提交预设反馈：${id} (${reason})`, 'info')"
      />
    </DemoBlock>

    <ApiTable title="DigestCard Props" kind="props" :rows="digestCardPropsRows" />
    <ApiTable title="DigestCard Events" kind="events" :rows="digestCardEventsRows" />
    <ApiTable title="DigestCard Slots" kind="slots" :rows="digestCardSlotsRows" />
    <ApiTable title="DigestPanel Props" kind="props" :rows="digestPanelPropsRows" />
    <ApiTable title="DigestPanel Events" kind="events" :rows="digestPanelEventsRows" />
  </template>
</template>

<style scoped>
.dw-stage-panel {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
}

.dw-stage-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.dw-stage-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--ge-fg);
}

.dw-stage-hint {
  font-size: 12px;
  color: var(--ge-fg-faint);
}
</style>
