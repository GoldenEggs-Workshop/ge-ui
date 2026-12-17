<script setup>
import { computed, ref } from 'vue'
import {
  DetailHero,
  M3Switch,
  PriorityCard,
  ProjectDailyPanel,
  ProjectReportCard,
  RepoChip,
  SegmentedTabs,
  StageRail,
  StatusBadge,
  toast,
} from '../../index.js'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'

defineProps({
  section: { type: String, required: true },
  theme: { type: String, default: 'light' },
  accent: { type: String, default: 'mono' },
})

defineEmits(['navigate', 'open-palette'])

// ── 1. DetailHero & StageRail ───────────────────────────────────────────────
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
    deliverable: '立项评审纪要、预算与核心团队名单已归档。',
  },
  {
    key: 'prototype',
    label: '原型验证',
    title: '历史阶段：已完成核心链路原型',
    selectable: true,
    deliverable: '渲染管线可运行 Demo 与基准帧耗测试已通过。',
  },
  {
    key: 'dev',
    label: '核心研发',
    title: '当前阶段：主力研发与模块联调',
    selectable: true,
    deliverable: '正在推进帧同步批处理合批与热更新差分包能力（进度 64%）。',
  },
  {
    key: 'qa',
    label: '集成测试',
    title: '未来阶段：可提前预览测试计划',
    selectable: true,
    deliverable: '预计 6 月初进入多端压测与弱网回归测试窗口。',
  },
  {
    key: 'release',
    label: '正式发布',
    title: '未来阶段：可提前预览发布清单',
    selectable: true,
    deliverable: '待完成灰度放量与线上监控告警核对后正式发布 v2.4。',
  },
]

const heroSelectedStage = computed(() => HERO_STAGES[heroActiveStep.value] || HERO_STAGES[0])

const heroStageRelation = computed(() => {
  if (heroActiveStep.value < heroCurrentStep.value) {
    return { label: '历史归档视图', tone: 'success', hint: '正在回看已完成阶段的历史记录（只读归档态）。' }
  }
  if (heroActiveStep.value === heroCurrentStep.value) {
    return { label: '当前进行中', tone: 'info', hint: '正在查看项目当前活跃阶段，可执行推进与交付操作。' }
  }
  return { label: '未来规划预览', tone: 'warning', hint: '正在提前浏览后续阶段的排期与交付前置清单。' }
})

function advanceHeroStage() {
  const next = heroCurrentStep.value < HERO_STAGES.length - 1 ? heroCurrentStep.value + 1 : 0
  heroCurrentStep.value = next
  heroActiveStep.value = next
  toast(`当前阶段已切换至：${HERO_STAGES[next].label}`, 'success')
}

const railDashed = ref(true)
const railActiveStep = ref(3) // 1-based for StageRail

const STANDALONE_RAIL_ITEMS = [
  { key: 'design', step: 1, label: '方案设计', state: 'done', selectable: true, title: '已完成方案评审' },
  { key: 'impl', step: 2, label: '功能实现', state: 'done', selectable: true, title: '已完成代码合入' },
  { key: 'verify', step: 3, label: '测试验收', state: 'current', selectable: true, title: '当前所处阶段' },
  { key: 'canary', step: 4, label: '灰度放量', state: 'future', selectable: true, title: '可点击预览灰度计划' },
  { key: 'ga', step: 5, label: '全量发布', state: 'future', selectable: false, title: '前置未完成，暂不可选' },
]

const railSelectedItem = computed(
  () => STANDALONE_RAIL_ITEMS.find((s) => s.step === railActiveStep.value) || STANDALONE_RAIL_ITEMS[2],
)

function onRailSelect(item) {
  railActiveStep.value = item.step
  toast(`已选中阶段 ${item.step}：${item.label}`, 'info')
}

const codeDetailHero = `<DetailHero
  title="星辰引擎 v2.4"
  kicker="核心研发管线"
  icon="rocket_launch"
  subtitle="跨平台轻量渲染与资源热更新框架，目标本季度完成公测验证"
  :variant="variant"
  badge-label="核心研发"
  badge-tone="info"
  status-label="推进正常"
  status-tone="success"
  :steps="stages"
  :current-step="currentStep"
  :active-step="activeStep"
  interactive-steps
  :progress="64"
  @select-step="(idx) => (activeStep = idx)"
>
  <template #meta>
    <span class="ge-meta-chip"><span class="ge-meta-k">负责人</span><strong>林然</strong></span>
    <span class="ge-meta-chip"><span class="ge-meta-k">里程碑</span><span class="mono">2026-06-30</span></span>
  </template>
  <template #actions>
    <button type="button" class="m3-btn filled sm" @click="advanceStage">推进阶段</button>
  </template>
</DetailHero>`

const codeStageRail = `<StageRail
  :items="[
    { key: 'design', step: 1, label: '方案设计', state: 'done', selectable: true },
    { key: 'impl', step: 2, label: '功能实现', state: 'done', selectable: true },
    { key: 'verify', step: 3, label: '测试验收', state: 'current', selectable: true },
    { key: 'canary', step: 4, label: '灰度放量', state: 'future', selectable: true },
    { key: 'ga', step: 5, label: '全量发布', state: 'future', selectable: false },
  ]"
  :current-step="3"
  :active-step="activeStep"
  :dashed-future="dashedFuture"
  @select="(item) => (activeStep = item.step)"
/>`

const detailHeroPropsRows = [
  { name: 'title', type: 'string', default: '必填', desc: '详情页主标题。' },
  { name: 'subtitle', type: 'string', default: "''", desc: '一句话摘要或项目简介。' },
  { name: 'icon / kicker', type: 'string', default: "''", desc: '标题旁（flat）或上方（card）的管线图标与分类文案。' },
  { name: 'variant', type: "'flat' | 'card'", default: "'card'", desc: '扁平无框模式（内置 StageRail）或卡片包裹模式（支持 #meta 与 progress）。' },
  { name: 'badgeLabel / badgeTone / badgeDot', type: 'string / string / boolean', default: "'' / 'success' / true", desc: '主状态徽标配置。' },
  { name: 'statusLabel / statusTone / statusDot', type: 'string / string / boolean', default: "'' / 'neutral' / true", desc: '次状态徽标配置。' },
  { name: 'steps', type: 'Array<string | { key?, step?, label, title?, state?, selectable? }>', default: '[]', desc: '阶段列表；未显式提供 selectable 时默认允许点击 idx <= currentStep。' },
  { name: 'currentStep', type: 'number', default: '-1', desc: '当前实际推进到的阶段索引（0-based）。' },
  { name: 'activeStep', type: 'number', default: '-1', desc: '当前正在查看的阶段索引（0-based），用于高亮回看视图。' },
  { name: 'interactiveSteps', type: 'boolean', default: 'false', desc: 'card 模式下是否允许点击阶段胶囊切换视图（flat 模式下由项的 selectable 决定）。' },
  { name: 'progress', type: 'number | null', default: 'null', desc: 'card 模式底部 3px 进度条百分比（0–100）。' },
  { name: 'ariaLabel', type: 'string', default: "'详情概览'", desc: '容器无障碍标签。' },
]

const detailHeroEventsRows = [
  { name: 'select-step', params: '(index: number)', desc: '点击可选阶段时触发，回传 0-based 阶段索引。' },
]

const detailHeroSlotsRows = [
  { name: 'kicker', desc: '扩展分类/管线区域（可放可点击筛选按钮）。' },
  { name: 'badges', desc: '在内置 badgeLabel / statusLabel 之前追加自定义徽标。' },
  { name: 'actions', desc: '右侧操作按钮区。' },
  { name: 'alert', desc: '紧跟标题栏下方插入内联告警或横幅。' },
  { name: 'meta', desc: '仅 card 模式生效，展示 .ge-meta-chip 元信息胶囊行。' },
  { name: 'rail', desc: '仅 flat 模式生效，替换默认内置 StageRail。' },
]

const stageRailPropsRows = [
  { name: 'items', type: 'Array<string | { key?, step?, label, title?, state?, selectable? }>', default: '[]', desc: '阶段项数组；state 支持 done / current / future，selectable 为 false 时渲染禁用态。' },
  { name: 'currentStep', type: 'number', default: '0', desc: '当前阶段序号（1-based）；项未声明 state 时按此自动推导 done / current / future。' },
  { name: 'activeStep', type: 'number', default: '0', desc: '当前浏览中的阶段序号（1-based），用于显示 is-viewing 高亮态。' },
  { name: 'activeKey', type: 'string | number', default: "''", desc: '按 key 或 label 匹配高亮浏览态（优先级高于 activeStep）。' },
  { name: 'dashedFuture', type: 'boolean', default: 'true', desc: '未来阶段之间的连线是否显示虚线样式。' },
  { name: 'ariaLabel', type: 'string', default: "'阶段进度'", desc: '导航地标 aria-label。' },
]

const stageRailEventsRows = [
  { name: 'select', params: '(item: object | string, index: number)', desc: '点击 selectable 为 true 的阶段按钮时触发，回传原始项与 0-based 下标。' },
]

// ── 2. PriorityCard & RepoChip ──────────────────────────────────────────────
const ALERT_THUMB_SVG =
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

const demoRepoBound = ref(false)

function toggleDemoRepoBind() {
  demoRepoBound.value = !demoRepoBound.value
  toast(
    demoRepoBound.value ? '已关联示例仓库 acme/project-alpha' : '已解除仓库关联，恢复未绑定态',
    demoRepoBound.value ? 'success' : 'info',
  )
}

const codePriorityCard = `<PriorityCard
  tone="default"
  kicker="下一步行动"
  title="提交 Beta 候选构建包"
  description="渲染与音频模块已完成自测，上传构建包后即可进入全量回归。"
  icon="rocket_launch"
  action-label="发起构建"
  @action="onTriggerBuild"
/>

<PriorityCard
  tone="alert"
  kicker="阻塞告警"
  title="3 个高优回归缺陷待排查"
  description="弱网重连偶发状态不同步，需先修复后再开启灰度放量。"
  :thumbnail="previewImg"
  alert-badge
  action-label="立即排查"
  @action="onInspectAlert"
/>`

const codeRepoChip = `<!-- 已绑定代码仓库 -->
<RepoChip
  slug="acme/star-engine"
  icon="code"
  branch="main"
  status-label="构建通过"
  status-tone="success"
  meta-text="12 分钟前提交"
  :extra-count="2"
  action-label="管理"
  @action="openRepoModal"
/>

<!-- 未绑定状态（可一键绑定） -->
<RepoChip
  icon="link"
  can-bind
  bind-label="关联代码仓库"
  @bind="bindRepo"
/>`

const priorityPropsRows = [
  { name: 'tone', type: "'default' | 'info' | 'alert'", default: "'default'", desc: '语义语气：default（下一步行动）、info（同步提示）、alert（左红条阻塞告警）。' },
  { name: 'kicker', type: 'string', default: "''", desc: '标题上方的简短引导标签。' },
  { name: 'title', type: 'string', default: '必填', desc: '重点卡片主标题。' },
  { name: 'description', type: 'string', default: "''", desc: '说明正文。' },
  { name: 'actionLabel', type: 'string', default: "''", desc: '右侧主操作按钮文案。' },
  { name: 'actionTone', type: "'primary' | 'danger' | 'outlined' | ''", default: "''", desc: '操作按钮样式；留空时 alert 默认 danger，其余默认 primary。' },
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

const repoChipPropsRows = [
  { name: 'slug', type: 'string', default: "''", desc: '仓库标识（如 owner/repo）；非空时展示仓库芯片，为空且 canBind 为 true 时展示绑定按钮。' },
  { name: 'href', type: 'string', default: "''", desc: '自定义外链地址；留空时自动拼接 https://github.com/<slug>。' },
  { name: 'icon', type: 'string', default: "''", desc: '前置图标名称（如 code / link）。' },
  { name: 'branch', type: 'string', default: "''", desc: '分支胶囊文案（等宽字体）。' },
  { name: 'statusLabel / statusTone / statusDot', type: 'string / string / boolean', default: "'' / 'neutral' / true", desc: '内嵌 StatusBadge 状态配置。' },
  { name: 'metaText', type: 'string', default: "''", desc: '次要说明文本（如最近提交时间）。' },
  { name: 'extraCount', type: 'number', default: '0', desc: '多仓库场景的额外计数徽章（> 0 时展示 +N）。' },
  { name: 'actionLabel', type: 'string', default: "''", desc: '右侧轻量文本操作按钮文案（如「管理」「解绑」）。' },
  { name: 'canBind / bindLabel', type: 'boolean / string', default: "false / '关联 GitHub 仓库'", desc: '未绑定状态下是否展示可点击绑定按钮及其文案。' },
]

const repoChipEventsRows = [
  { name: 'action', params: '()', desc: '点击已绑定芯片右侧操作按钮时触发。' },
  { name: 'bind', params: '()', desc: '点击未绑定状态的绑定按钮时触发。' },
]

// ── 3. ProjectReportCard & ProjectDailyPanel ────────────────────────────────
const SINGLE_REPORT_VERSIONS = [
  {
    version: 2,
    source: 'ai_revision',
    created_at: '2026-05-18T11:30:00.000Z',
    revision_note: '补充跨平台 Shader 预热验证进展，并将大场景贴图 OOM 排查项标为阻塞',
    headline: '渲染管线帧同步合批已上线，大场景贴图流式加载 OOM 仍待解',
    summary: '今日重点推进星辰引擎渲染与资源模块联调：静态合批已合并主干并带来约 18% DrawCall 下降，同时定位到高分贴图切换时的内存峰值问题。',
    contributors: [
      { id: 'u1', name: '林然' },
      { id: 'u2', name: '陈默' },
      { id: 'u3', name: '苏禾' },
      { id: 'u4', name: '周屿' },
    ],
    items: [
      {
        id: 'sr-1',
        title: '帧同步批处理合批上线',
        status: 'done',
        actors: ['林然', '陈默'],
        detail: '按材质键合并静态网格渲染批次，桌面与移动端基准场景平均帧耗降低 2.4ms。',
      },
      {
        id: 'sr-2',
        title: '跨平台 Shader 预热缓存验证',
        status: 'in_progress',
        actors: ['苏禾'],
        detail: '已完成 Metal 与 Vulkan 离线管线缓存生成，剩余中端安卓机型首帧卡顿采样对比。',
      },
      {
        id: 'sr-3',
        title: '大场景贴图流式加载 OOM 排查',
        status: 'blocked',
        actors: ['陈默', '周屿'],
        detail: '连续切图时未及时回收 mipmap 暂存缓冲，等待内存分析器抓取完整引用链。',
      },
      {
        id: 'sr-4',
        title: '下周 Beta 打包脚本改造方案',
        status: 'planned',
        confidence: 'low',
        actors: ['林然'],
        detail: '计划引入增量资源哈希清单，待确认是否纳入本轮发布冻结范围。',
      },
    ],
    gaps: ['确认低内存移动设备的贴图降级阈值', '明确 Beta 版本发布冻结时间点'],
    source_stats: {
      githubCommitCount: 14,
      projectTaskCount: 5,
      projectFileCount: 3,
      projectReleaseCount: 1,
    },
    model: 'demo-llm-v2',
    prompt_tokens: 4800,
    cached_tokens: 3360,
  },
  {
    version: 1,
    source: 'auto',
    created_at: '2026-05-18T09:05:00.000Z',
    headline: '完成渲染合批主干合入并启动 Shader 缓存验证',
    summary: '自动汇总当日主干提交与任务完成记录，渲染与资源两条线均按计划推进。',
    contributors: [
      { id: 'u1', name: '林然' },
      { id: 'u2', name: '陈默' },
      { id: 'u3', name: '苏禾' },
    ],
    items: [
      {
        id: 'sr-v1-1',
        title: '帧同步批处理合批上线',
        status: 'done',
        actors: ['林然', '陈默'],
        detail: '核心合批代码已合并至 main 分支并通过冒烟测试。',
      },
      {
        id: 'sr-v1-2',
        title: 'Shader 预热缓存联调',
        status: 'in_progress',
        actors: ['苏禾'],
        detail: '正在整理多平台缓存命中率指标。',
      },
    ],
    gaps: ['需人工核实大场景贴图内存峰值是否构成阻塞'],
    source_stats: {
      githubCommitCount: 11,
      projectTaskCount: 4,
      projectFileCount: 2,
    },
    model: 'demo-llm-v2',
    prompt_tokens: 4120,
    cached_tokens: 2472,
  },
]

const singleReport = {
  id: 'rep-single-1',
  pipelineSlug: 'engine',
  pipelineName: '核心研发',
  projectId: 'proj-alpha',
  projectName: '项目 Alpha',
  stage: '核心开发',
  reportDate: '2026-05-18',
  currentVersion: 2,
  versionCount: 2,
  updatedAt: '2026-05-18T11:30:00.000Z',
  latest: SINGLE_REPORT_VERSIONS[0],
  rawItems: [
    {
      source: 'github',
      title: 'feat(render): batch static meshes by material key',
      url: 'https://github.com/acme/star-engine',
      actorName: '林然',
      time: '2026-05-18T02:20:00.000Z',
    },
    {
      source: 'task',
      title: '完成渲染帧耗基准测试报告并归档对比数据',
      actorName: '陈默',
      time: '2026-05-18T06:45:00.000Z',
    },
    {
      source: 'file',
      title: 'shader-cache-benchmark-v2.4.pdf',
      actorName: '苏禾',
      time: '2026-05-18T08:10:00.000Z',
    },
    {
      source: 'release',
      title: '发布内部预览构建 v2.4.0-rc1',
      actorName: '周屿',
      time: '2026-05-18T09:50:00.000Z',
    },
  ],
}

async function loadSingleVersions() {
  await new Promise((r) => setTimeout(r, 220))
  return SINGLE_REPORT_VERSIONS
}

// Panel multi-day interactive demo state
const panelBusy = ref(false)
const panelLoading = ref(false)

const panelVersionStore = ref({
  'p-2026-05-18': [
    {
      version: 2,
      source: 'ai_revision',
      created_at: '2026-05-18T11:15:00.000Z',
      revision_note: '突出资源热更差分包体积压缩成果',
      headline: '资源热更差分包体积压缩 38%，并完成主干合批优化',
      summary: '今日完成资源差分算法替换与主干合批压测，整体构建包体与首帧耗时均达标。',
      contributors: [{ id: 'u1', name: '林然' }, { id: 'u2', name: '陈默' }],
      items: [
        {
          id: 'p18-1',
          title: '资源热更差分算法升级',
          status: 'done',
          actors: ['林然'],
          detail: '补丁包平均体积从 42MB 降至 26MB，弱网下载耗时减少约三分之一。',
        },
        {
          id: 'p18-2',
          title: '粒子系统内存池复用改造',
          status: 'in_progress',
          actors: ['陈默'],
          detail: '已完成发射器对象池重构，明日补充长时间挂机压测。',
        },
      ],
      gaps: [],
      source_stats: { githubCommitCount: 9, projectTaskCount: 3, projectReleaseCount: 1 },
      model: 'demo-llm-v2',
      prompt_tokens: 3600,
      cached_tokens: 2520,
    },
    {
      version: 1,
      source: 'auto',
      created_at: '2026-05-18T08:30:00.000Z',
      headline: '完成热更差分算法替换并推进粒子内存池重构',
      summary: '早间自动提炼当日代码与任务变更。',
      contributors: [{ id: 'u1', name: '林然' }, { id: 'u2', name: '陈默' }],
      items: [
        {
          id: 'p18-v1-1',
          title: '资源热更差分算法升级',
          status: 'done',
          actors: ['林然'],
          detail: '已合入主干并跑通自动化回归。',
        },
      ],
      gaps: ['待补充压缩率实测数字'],
      source_stats: { githubCommitCount: 7, projectTaskCount: 2 },
      model: 'demo-llm-v2',
      prompt_tokens: 3100,
      cached_tokens: 1860,
    },
  ],
  'p-2026-05-17': [
    {
      version: 1,
      source: 'auto',
      created_at: '2026-05-17T10:00:00.000Z',
      headline: '完成音频混音器跨端适配与关键路径埋点接入',
      summary: '音频子系统在桌面与移动端行为对齐，性能监控面板已开始回传帧率分布。',
      contributors: [{ id: 'u3', name: '苏禾' }, { id: 'u4', name: '周屿' }],
      items: [
        {
          id: 'p17-1',
          title: '音频混音器多声道降噪联调',
          status: 'done',
          actors: ['苏禾'],
          detail: '解决移动端切后台恢复偶发破音问题。',
        },
        {
          id: 'p17-2',
          title: '关键启动路径耗时埋点',
          status: 'done',
          actors: ['周屿'],
          detail: '细化至资源解压、脚本初始化与首屏渲染三段指标。',
        },
      ],
      gaps: [],
      source_stats: { githubCommitCount: 8, projectTaskCount: 4, projectFileCount: 1 },
      model: 'demo-llm-v2',
      prompt_tokens: 3420,
      cached_tokens: 2394,
    },
  ],
  'p-2026-05-16': [
    {
      version: 1,
      source: 'auto',
      created_at: '2026-05-16T10:12:00.000Z',
      headline: '确定 v2.4 里程碑范围并完成依赖工具链升级',
      summary: '锁定本迭代 12 项核心交付物，构建脚本统一升级至 Node 22。',
      contributors: [{ id: 'u1', name: '林然' }, { id: 'u3', name: '苏禾' }],
      items: [
        {
          id: 'p16-1',
          title: 'v2.4 范围评审与排期冻结',
          status: 'done',
          actors: ['林然', '苏禾'],
          detail: '各子系统负责人已确认 6 月底里程碑交付节点。',
        },
      ],
      gaps: [],
      source_stats: { projectStageCount: 1, projectScheduleCount: 3 },
      model: 'demo-llm-v2',
      prompt_tokens: 2800,
      cached_tokens: 1680,
    },
  ],
})

const panelReports = ref([
  {
    id: 'p-2026-05-18',
    pipelineSlug: 'engine',
    pipelineName: '核心研发',
    projectId: 'star-engine',
    projectName: '星辰引擎',
    reportDate: '2026-05-18',
    currentVersion: 2,
    versionCount: 2,
    updatedAt: '2026-05-18T11:15:00.000Z',
    latest: panelVersionStore.value['p-2026-05-18'][0],
    rawItems: [
      { source: 'github', title: 'perf(patch): switch delta encoding to zstd dictionary', actorName: '林然', time: '2026-05-18T03:15:00.000Z' },
      { source: 'task', title: '完成粒子系统对象池压测脚本编写', actorName: '陈默', time: '2026-05-18T07:40:00.000Z' },
    ],
  },
  {
    id: 'p-2026-05-17',
    pipelineSlug: 'engine',
    pipelineName: '核心研发',
    projectId: 'star-engine',
    projectName: '星辰引擎',
    reportDate: '2026-05-17',
    currentVersion: 1,
    versionCount: 1,
    updatedAt: '2026-05-17T10:00:00.000Z',
    latest: panelVersionStore.value['p-2026-05-17'][0],
    rawItems: [
      { source: 'github', title: 'fix(audio): reset gain ramp after background resume', actorName: '苏禾', time: '2026-05-17T04:10:00.000Z' },
    ],
  },
  {
    id: 'p-2026-05-16',
    pipelineSlug: 'engine',
    pipelineName: '核心研发',
    projectId: 'star-engine',
    projectName: '星辰引擎',
    reportDate: '2026-05-16',
    currentVersion: 1,
    versionCount: 1,
    updatedAt: '2026-05-16T10:12:00.000Z',
    latest: panelVersionStore.value['p-2026-05-16'][0],
    rawItems: [],
  },
])

async function loadPanelVersions(reportId) {
  await new Promise((r) => setTimeout(r, 200))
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
      source: 'ai_revision',
      created_at: nowIso,
      revision_note: feedback,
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
  }, 450)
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
        created_at: nowIso,
        revision_note: '',
        headline: `${existing.latest?.headline || '项目进展更新'}（已按最新动态重生成）`,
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
      toast(`已重新生成 ${date} 日报（v${nextVer}）`, 'success')
      return
    }

    const newId = `p-${date}`
    const freshVersion = {
      version: 1,
      source: 'manual',
      created_at: nowIso,
      headline: `${date} 手动提炼：星辰引擎当日代码与任务进展汇总`,
      summary: '基于当日代码仓库提交与任务看板流转记录生成的模拟项目日报。',
      contributors: [{ id: 'u1', name: '林然' }, { id: 'u3', name: '苏禾' }],
      items: [
        {
          id: `${newId}-1`,
          title: '模块集成测试脚本补充',
          status: 'done',
          actors: ['林然'],
          detail: '新增 16 条自动化回归用例，覆盖主要异常路径。',
        },
        {
          id: `${newId}-2`,
          title: '交互细节体验走查',
          status: 'in_progress',
          actors: ['苏禾'],
          detail: '梳理空状态、骨架加载与窄屏响应式表现。',
        },
      ],
      gaps: [],
      source_stats: { githubCommitCount: 5, projectTaskCount: 2 },
      model: 'demo-llm-v2',
      prompt_tokens: 2650,
      cached_tokens: 1590,
    }
    panelVersionStore.value = {
      ...panelVersionStore.value,
      [newId]: [freshVersion],
    }
    const created = {
      id: newId,
      pipelineSlug: 'engine',
      pipelineName: '核心研发',
      projectId: 'star-engine',
      projectName: '星辰引擎',
      reportDate: date,
      currentVersion: 1,
      versionCount: 1,
      updatedAt: nowIso,
      latest: freshVersion,
      rawItems: [
        { source: 'github', title: 'test(core): add edge-case regression suite', actorName: '林然', time: nowIso },
      ],
    }
    panelReports.value = [created, ...panelReports.value].sort((a, b) => b.reportDate.localeCompare(a.reportDate))
    panelBusy.value = false
    toast(`已生成 ${date} 项目日报（v1）`, 'success')
  }, 480)
}

function onPanelRefresh() {
  if (panelLoading.value) return
  panelLoading.value = true
  setTimeout(() => {
    panelLoading.value = false
    toast('项目日报列表已同步最新状态', 'info')
  }, 360)
}

const codeReportCard = `<ProjectReportCard
  :report="report"
  can-open-project
  can-edit
  model-ready
  :load-versions="loadVersions"
  @open-project="onOpenProject"
  @generate="onGenerate"
  @revise="onRevise"
/>`

const codeDailyPanel = `<ProjectDailyPanel
  :reports="reports"
  :loading="loading"
  :busy="busy"
  today="2026-05-18"
  can-edit
  model-ready
  :initial-visible="2"
  :load-versions="loadVersions"
  @generate="onGenerate"
  @revise="onRevise"
  @refresh="onRefresh"
/>`

const reportCardPropsRows = [
  {
    name: 'report',
    type: 'object | null',
    default: 'null',
    desc: '结构化日报对象（含 id、projectName、pipelineName、stage、reportDate、currentVersion、versionCount、latest、rawItems）。',
  },
  { name: 'rawProject', type: 'object | null', default: 'null', desc: '可选原始信号对象，在尚未生成 AI 日报时补充项目元信息、统计计数与原始动态列表。' },
  { name: 'date', type: 'string', default: "''", desc: '兜底展示日期（report.reportDate 缺失时使用）。' },
  { name: 'showProjectHeader', type: 'boolean', default: 'true', desc: '是否显示项目标题、管线与阶段徽标；嵌在项目详情页内时可设为 false 仅显示日期。' },
  { name: 'projectHref', type: 'string', default: "''", desc: '项目外链 URL，设置后标题渲染为新窗口链接。' },
  { name: 'canOpenProject', type: 'boolean', default: 'false', desc: '无 projectHref 时允许点击标题触发 open-project 事件。' },
  { name: 'canEdit', type: 'boolean', default: 'false', desc: '是否展示「重生成 / 反馈修订 / 生成项目日报」操作按钮。' },
  { name: 'modelReady', type: 'boolean', default: 'false', desc: 'AI 模型是否就绪，为 false 时禁用生成与修订按钮。' },
  { name: 'busy', type: 'boolean', default: 'false', desc: '异步生成/修订进行中状态，触发图标旋转并防重提交。' },
  { name: 'loadVersions', type: '(reportId: string) => Promise<Array>', default: 'null', desc: '异步加载历史版本列表函数；当 report.versionCount > 1 时启用版本切换器。' },
]

const reportCardEventsRows = [
  { name: 'open-project', params: '({ pipeline_slug, id })', desc: 'canOpenProject 为 true 且点击项目标题按钮时触发。' },
  { name: 'generate', params: '({ pipelineSlug, projectId, date })', desc: '点击「重生成」或「生成项目日报」按钮时触发。' },
  { name: 'revise', params: '(report: object)', desc: '点击「反馈修订」按钮时触发。' },
]

const dailyPanelPropsRows = [
  { name: 'reports', type: 'Array<object>', default: '[]', desc: '按日倒序排列的项目日报列表；修订成功后若对应项 currentVersion 递增，面板会自动关闭修订弹窗并清空草稿。' },
  { name: 'loading', type: 'boolean', default: 'false', desc: '列表加载态；为空时显示骨架屏，并驱动右上角刷新图标旋转。' },
  { name: 'canEdit', type: 'boolean', default: 'false', desc: '是否允许在面板内触发按日生成与反馈修订。' },
  { name: 'modelReady', type: 'boolean', default: 'false', desc: 'AI 模型就绪状态，透传给顶部与各张卡片操作按钮。' },
  { name: 'busy', type: 'boolean', default: 'false', desc: '生成/修订执行中状态，锁定弹窗关闭与提交按钮。' },
  { name: 'today', type: 'string', default: "''", desc: '可选 YYYY-MM-DD 当日基准日期（用于限定生成日期选择范围，默认取北京时间当日）。' },
  { name: 'loadVersions', type: '(reportId: string) => Promise<Array>', default: 'null', desc: '透传给每张 ProjectReportCard 的历史版本加载函数。' },
  { name: 'initialVisible', type: 'number', default: '7', desc: '默认折叠展示的日报份数，超出时底部显示展开/收起按钮。' },
  { name: 'title / subtitle', type: 'string', default: "'项目日报' / 默认说明", desc: '面板顶部标题与副标题。' },
]

const dailyPanelEventsRows = [
  { name: 'generate', params: '({ date: string })', desc: '在生成弹窗确认日期或点击单卡「重生成」时触发。' },
  { name: 'revise', params: '({ report: object, feedback: string })', desc: '提交修订意见时触发；若异步失败未提升版本号，弹窗自动保留用户的 600 字草稿以便重试。' },
  { name: 'refresh', params: '()', desc: '点击面板右上角刷新按钮时触发。' },
]
</script>

<template>
  <!-- 1. DetailHero & StageRail -->
  <template v-if="section === 'detail-hero'">
    <DemoBlock
      title="DetailHero 详情头部与阶段轨联动"
      description="支持 flat（扁平嵌入 StageRail）与 card（卡片包裹 #meta 与进度条）两种变体；点击任意阶段可在历史归档、当前活跃与未来预览视图间切换。"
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
          title="星辰引擎 v2.4"
          kicker="核心研发管线"
          icon="rocket_launch"
          subtitle="跨平台轻量渲染与资源热更新框架，目标本季度完成公测验证"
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
              <span class="mono">2026-06-30</span>
            </span>
            <span class="ge-meta-chip">
              <span class="ge-meta-k">代码仓</span>
              <span class="mono">acme/star-engine</span>
            </span>
          </template>

          <template #actions>
            <button
              type="button"
              class="m3-btn outlined sm"
              @click="toast('已复制项目详情链接', 'success')"
            >
              分享
            </button>
            <button type="button" class="m3-btn filled sm" @click="advanceHeroStage">
              推进阶段
            </button>
          </template>
        </DetailHero>

        <div class="dw-stage-panel">
          <div class="dw-stage-panel-head">
            <div class="doc-row">
              <strong class="dw-stage-name">
                阶段 {{ heroActiveStep + 1 }}：{{ heroSelectedStage.label }}
              </strong>
              <StatusBadge :tone="heroStageRelation.tone" dot size="sm">
                {{ heroStageRelation.label }}
              </StatusBadge>
            </div>
            <button
              v-if="heroActiveStep !== heroCurrentStep"
              type="button"
              class="m3-btn text sm"
              @click="heroActiveStep = heroCurrentStep"
            >
              回到当前阶段
            </button>
          </div>
          <p class="doc-note">{{ heroSelectedStage.deliverable }}</p>
          <span class="dw-stage-hint">{{ heroStageRelation.hint }}</span>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="StageRail 独立阶段进度轨"
      description="支持 1-based current-step / active-step、虚线未来连线 dashed-future，以及按项配置可预览或禁用锁定状态（第 5 步演示不可选禁用态）。"
      :code="codeStageRail"
    >
      <template #controls>
        <div class="dw-toggle-item">
          <span class="dw-toggle-lbl">未来虚线 dashed-future</span>
          <M3Switch v-model="railDashed" size="sm" aria-label="切换未来阶段虚线样式" />
        </div>
      </template>

      <div class="doc-col">
        <StageRail
          :items="STANDALONE_RAIL_ITEMS"
          :current-step="3"
          :active-step="railActiveStep"
          :dashed-future="railDashed"
          @select="onRailSelect"
        />
        <div class="doc-row">
          <span class="doc-state-pill">activeStep={{ railActiveStep }}</span>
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

  <!-- 2. PriorityCard & RepoChip -->
  <template v-else-if="section === 'priority-repo'">
    <DemoBlock
      title="PriorityCard 三种语气与告警角标"
      description="用于在详情页顶部醒目呈现下一步行动（default）、同步说明（info）或阻塞告警（alert + thumbnail + alert-badge）。"
      :code="codePriorityCard"
    >
      <div class="doc-col">
        <PriorityCard
          tone="default"
          kicker="下一步行动"
          title="提交 Beta 候选构建包"
          description="渲染与音频模块已完成自测，上传构建包后即可进入全量回归测试。"
          icon="rocket_launch"
          action-label="发起构建"
          @action="toast('已触发 Beta 候选构建流水线', 'success')"
        />

        <PriorityCard
          tone="info"
          kicker="评审进展"
          title="等待跨组接口方案确认"
          description="接口变更文档已同步至客户端与设计体验组，预计今日 18:00 前完成定稿。"
          icon="info"
          action-label="查看评审单"
          action-tone="outlined"
          @action="toast('已打开跨组接口评审单', 'info')"
        />

        <PriorityCard
          tone="alert"
          kicker="阻塞告警"
          title="3 个高优回归缺陷待处理"
          description="弱网重连场景偶发状态不同步，需先完成修复验证后再开启灰度放量。"
          :thumbnail="ALERT_THUMB_SVG"
          thumbnail-alt="阻塞告警预览图"
          alert-badge
          action-label="立即排查"
          @action="toast('已定位到 3 条高优阻塞缺陷清单', 'error')"
        />
      </div>
    </DemoBlock>

    <DemoBlock
      title="RepoChip 已绑定与未绑定交互状态"
      description="展示代码仓库标识、分支胶囊、CI 状态徽标、元信息与附加仓库数；未绑定时配合 can-bind 渲染一键关联按钮。"
      :code="codeRepoChip"
      surface="subtle"
    >
      <div class="doc-col">
        <div class="doc-row">
          <RepoChip
            slug="acme/star-engine"
            icon="code"
            branch="main"
            status-label="构建通过"
            status-tone="success"
            meta-text="12 分钟前提交"
            :extra-count="2"
            action-label="管理"
            @action="toast('打开 acme/star-engine 仓库配置', 'info')"
          />

          <RepoChip
            slug="acme/render-tools"
            icon="code"
            branch="release/2.4"
            status-label="检查失败"
            status-tone="error"
            meta-text="2 小时前"
            action-label="查看日志"
            @action="toast('正在查看 render-tools 检查日志', 'info')"
          />
        </div>

        <div class="dw-repo-toggle-box">
          <span class="dw-repo-toggle-label">互动演示（点击体验绑定 / 解除关联切换）：</span>
          <RepoChip
            :slug="demoRepoBound ? 'acme/project-alpha' : ''"
            :icon="demoRepoBound ? 'code' : 'link'"
            branch="develop"
            status-label="已同步"
            status-tone="success"
            meta-text="刚刚关联"
            action-label="解除关联"
            bind-label="关联代码仓库"
            can-bind
            @bind="toggleDemoRepoBind"
            @action="toggleDemoRepoBind"
          />
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="PriorityCard Props" kind="props" :rows="priorityPropsRows" />
    <ApiTable title="PriorityCard Events" kind="events" :rows="priorityEventsRows" />
    <ApiTable title="PriorityCard Slots" kind="slots" :rows="prioritySlotsRows" />
    <ApiTable title="RepoChip Props" kind="props" :rows="repoChipPropsRows" />
    <ApiTable title="RepoChip Events" kind="events" :rows="repoChipEventsRows" />
  </template>

  <!-- 3. ProjectReportCard & ProjectDailyPanel -->
  <template v-else-if="section === 'daily-reports'">
    <DemoBlock
      title="ProjectReportCard 单条结构化日报"
      description="呈现日报摘要、分状态条目（已完成 / 进行中 / 阻塞 / 计划中 + 低置信待核实）、待确认缺口、来源统计、可折叠原始动态与历史版本切换。"
      :code="codeReportCard"
      surface="subtle"
    >
      <ProjectReportCard
        :report="singleReport"
        can-open-project
        can-edit
        model-ready
        :load-versions="loadSingleVersions"
        @open-project="(p) => toast(`打开项目：${p.pipeline_slug}/${p.id}`, 'info')"
        @generate="(p) => toast(`触发重生成：${p.date}`, 'info')"
        @revise="(r) => toast(`打开 ${r.projectName} (${r.reportDate}) 修订弹窗`, 'info')"
      />
    </DemoBlock>

    <DemoBlock
      title="ProjectDailyPanel 完整日报面板（版本历史 / 修订 / 按日生成）"
      description="内置日期生成弹窗、修订意见草稿保护（修订成功提升版本号后自动关闭弹窗）与超过 initial-visible 时的折叠展开。试试点击「反馈修订」「历史版本」或右上角「生成日报」。"
      :code="codeDailyPanel"
      surface="subtle"
    >
      <ProjectDailyPanel
        title="星辰引擎 · 项目日报"
        subtitle="每日自动提炼代码提交、任务流转与版本发布；原始记录默认折叠在底栏"
        :reports="panelReports"
        :loading="panelLoading"
        :busy="panelBusy"
        today="2026-05-18"
        can-edit
        model-ready
        :initial-visible="2"
        :load-versions="loadPanelVersions"
        @generate="onPanelGenerate"
        @revise="onPanelRevise"
        @refresh="onPanelRefresh"
      />
    </DemoBlock>

    <ApiTable title="ProjectReportCard Props" kind="props" :rows="reportCardPropsRows" />
    <ApiTable title="ProjectReportCard Events" kind="events" :rows="reportCardEventsRows" />
    <ApiTable title="ProjectDailyPanel Props" kind="props" :rows="dailyPanelPropsRows" />
    <ApiTable title="ProjectDailyPanel Events" kind="events" :rows="dailyPanelEventsRows" />
  </template>
</template>

<style scoped>
.dw-toggle-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.dw-toggle-lbl {
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
  white-space: nowrap;
}

.dw-stage-panel {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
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
  color: var(--md-sys-color-on-surface);
}

.dw-stage-hint {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-faint);
}

.dw-repo-toggle-box {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 12px 14px;
  border-radius: var(--ss-radius-md);
  border: 1px dashed var(--ss-line-strong);
  background: var(--md-sys-color-surface);
}

.dw-repo-toggle-label {
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
}
</style>
