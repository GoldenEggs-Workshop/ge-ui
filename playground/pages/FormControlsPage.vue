<script setup>
import { computed, ref } from 'vue'
import {
  Button,
  DatePicker,
  EmptyState,
  FilterBar,
  FilterChips,
  InlineBanner,
  SearchInput,
  Select,
  StatusBadge,
  Switch,
  TimePicker,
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

// ---------------------------------------------------------------------------
// 1. Select demos & API
// ---------------------------------------------------------------------------
const STAGE_OPTIONS = [
  { value: 'proposal', label: '立项评审', sub: '需求澄清与范围确认' },
  { value: 'design', label: '交互设计', sub: '信息架构与设计规范' },
  { value: 'dev', label: '研发实现', sub: '核心功能迭代中' },
  { value: 'qa', label: '集成测试', sub: '回归测试与无障碍核验' },
  { value: 'release', label: '正式发布', sub: '等待上线审批（暂不可选）', disabled: true },
]

const MEMBER_OPTIONS = [
  { value: 'u-01', label: '林然', sub: '前端架构 · 核心组件' },
  { value: 'u-02', label: '陈默', sub: '设计系统 · 视觉规范' },
  { value: 'u-03', label: '周予安', sub: '工程效率 · 构建流水线' },
  { value: 'u-04', label: '沈知微', sub: '交互设计 · 动效与可用性' },
  { value: 'u-05', label: '许嘉明', sub: '后端服务 · 数据接口' },
  { value: 'u-06', label: '陆星河', sub: '质量保障 · 自动化回归' },
  { value: 'u-07', label: '苏清浅', sub: '产品经理 · 迭代规划' },
  { value: 'u-08', label: '顾明远', sub: '全栈开发 · 协作工作台' },
  { value: 'u-09', label: '程景行', sub: '基础设施 · 边缘部署' },
  { value: 'u-10', label: '温书瑶', sub: '技术文档 · 示例站维护' },
  { value: 'u-11', label: '江鹤鸣', sub: '安全合规 · 边界审计' },
  { value: 'u-12', label: '唐思齐', sub: '前端开发 · 表单引擎' },
  { value: 'u-13', label: '叶明轩', sub: '移动端适配 · 触控体验' },
  { value: 'u-14', label: '韩若琳', sub: '数据分析 · 指标看板' },
  { value: 'u-15', label: '傅云深', sub: '研发运维 · 可观测性' },
  { value: 'u-16', label: '宋清禾', sub: '客户成功 · 接入支持' },
]

const ENV_OPTIONS = [
  { value: 'prod', label: '生产环境' },
  { value: 'staging', label: '预发环境' },
  { value: 'dev', label: '开发环境' },
]

const selectStage = ref('dev')
const selectChangeCount = ref(0)
const selectMember = ref('u-01')
const selectSizeLg = ref('prod')
const selectSizeMd = ref('prod')
const selectSizeSm = ref('staging')
const selectSizeXs = ref('dev')
const selectInlineVal = ref('prod')

function onSelectStageChange(val) {
  selectChangeCount.value += 1
  const hit = STAGE_OPTIONS.find((o) => o.value === val)
  toast(`已切换阶段：${hit?.label || val}`, 'info')
}

const SELECT_BASIC_CODE = `<script setup>
import { ref } from 'vue'
import { Select } from '@goldeneggs/ui'

const stage = ref('dev')
const options = [
  { value: 'proposal', label: '立项评审', sub: '需求澄清与范围确认' },
  { value: 'dev', label: '研发实现', sub: '核心功能迭代中' },
  { value: 'release', label: '正式发布', sub: '暂不可选', disabled: true },
]
<\/script>

<template>
  <Select v-model="stage" :options="options" placeholder="请选择项目阶段" />
</template>`

const SELECT_ADV_CODE = `<!-- 选项超过 10 条自动启用搜索（也可通过 :searchable="true" 强制开启） -->
<Select v-model="member" :options="members" search-placeholder="按姓名或岗位搜索…" />

<!-- 四档尺寸与 inline / disabled -->
<Select v-model="env" :options="envs" size="lg" />
<Select v-model="env" :options="envs" size="md" />
<Select v-model="env" :options="envs" size="sm" inline />
<Select v-model="env" :options="envs" size="xs" inline />
<Select v-model="env" :options="envs" size="sm" inline disabled />`

const SELECT_PROPS = [
  { name: 'modelValue', type: 'string | number | boolean', default: "''", desc: '当前选中值（配合 v-model 使用）' },
  { name: 'options', type: 'Array<SelectOption | string | number | boolean>', default: '[]', desc: '选项数组；对象格式支持 { value, label, sub?, disabled? }' },
  { name: 'placeholder', type: 'string', default: 'locale.select.placeholder', desc: '未选中任何有效选项时显示的占位文本（随 ConfigProvider 双语切换）' },
  { name: 'searchPlaceholder', type: 'string', default: 'locale.select.searchPlaceholder', desc: '面板搜索框占位文本' },
  { name: 'emptyText', type: 'string', default: 'locale.select.empty', desc: '搜索结果为空时的提示文本' },
  { name: 'disabled', type: 'boolean', default: 'false', desc: '禁用选择器并自动关闭已展开菜单' },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", default: "'md'", desc: '触发器高度：xs（28px）、sm（32px 筛选栏对齐）、md（36px/38px）、lg（40px）' },
  { name: 'inline', type: 'boolean', default: 'false', desc: '设为 true 时宽度随内容自适应（默认占满 100%）' },
  { name: 'ariaLabel', type: 'string', default: "''", desc: '触发器与下拉 listbox 的无障碍标签' },
  { name: 'searchable', type: 'boolean | null', default: 'null', desc: '是否显示搜索框；null 时选项数超过 10 自动开启' },
  { name: 'id', type: 'string', default: "''", desc: '绑定到触发器按钮的 DOM id，用于与 <label for> 关联' },
]

const SELECT_EVENTS = [
  { name: 'update:modelValue', params: '(value: string | number | boolean)', desc: '选择任意可用选项时触发' },
  { name: 'change', params: '(value: string | number | boolean)', desc: '仅当选中值发生实际变更时触发' },
]

// ---------------------------------------------------------------------------
// 2. DatePicker demos & API
// ---------------------------------------------------------------------------
function formatOffsetDate(offsetDays = 0) {
  const d = new Date(Date.now() + 8 * 3_600_000 + offsetDays * 86_400_000)
  return d.toISOString().slice(0, 10)
}

const todayStr = formatOffsetDate(0)
const minBoundStr = formatOffsetDate(-7)
const maxBoundStr = formatOffsetDate(30)

const dateBasic = ref(todayStr)
const dateBounded = ref(formatOffsetDate(3))
const dateSm = ref(todayStr)
const dateInline = ref('')

const DATE_BASIC_CODE = `<DatePicker
  v-model="targetDate"
  clearable
  placeholder="选择交付日期"
/>

<DatePicker
  v-model="windowDate"
  :min="minDate"
  :max="maxDate"
  clearable
  placeholder="限制在可选窗口内"
/>`

const DATE_SIZES_CODE = `<DatePicker v-model="date" size="md" clearable />
<DatePicker v-model="date" size="sm" inline clearable />
<DatePicker v-model="date" size="sm" inline disabled />`

const DATE_PROPS = [
  { name: 'modelValue', type: 'string', default: "''", desc: '当前日期字符串，格式 YYYY-MM-DD（配合 v-model）' },
  { name: 'min', type: 'string', default: "''", desc: '最小可选日期（含，YYYY-MM-DD），早于此日期的单元格自动禁用' },
  { name: 'max', type: 'string', default: "''", desc: '最大可选日期（含，YYYY-MM-DD），晚于此日期的单元格自动禁用' },
  { name: 'placeholder', type: 'string', default: 'locale.datePicker.placeholder', desc: '未选值时的占位文案' },
  { name: 'todayText', type: 'string', default: 'locale.datePicker.today', desc: '月历底部快捷“今天”按钮文案' },
  { name: 'clearText', type: 'string', default: 'locale.datePicker.clear', desc: '月历底部清除按钮文案' },
  { name: 'clearable', type: 'boolean', default: 'false', desc: '设为 true 且已有选中值时在底部显示清除按钮' },
  { name: 'disabled', type: 'boolean', default: 'false', desc: '禁用触发器并自动收起日历面板' },
  { name: 'inline', type: 'boolean', default: 'false', desc: '宽度自适应内容（默认 width: 100%）' },
  { name: 'size', type: "'md' | 'sm'", default: "'md'", desc: '触发器高度：md（38px）、sm（32px 筛选栏对齐）' },
  { name: 'ariaLabel', type: 'string', default: 'locale.datePicker.placeholder', desc: '触发器与日历弹窗无障碍标签' },
]

const DATE_EVENTS = [
  { name: 'update:modelValue', params: '(value: string)', desc: '选择日期或点击清除后触发（YYYY-MM-DD 或空串）' },
  { name: 'change', params: '(value: string)', desc: '仅当新值与原值不同时触发' },
]

// ---------------------------------------------------------------------------
// 3. TimePicker demos & API
// ---------------------------------------------------------------------------
const timeStart = ref('09:30')
const timeEnd = ref('18:30')
const timeMd = ref('10:00')
const timeSm = ref('14:00')
const timeXs = ref('18:30')

const durationSummary = computed(() => {
  const parse = (s) => {
    const m = /^(\d{2}):(\d{2})$/.exec(s || '')
    return m ? Number(m[1]) * 60 + Number(m[2]) : null
  }
  const a = parse(timeStart.value)
  const b = parse(timeEnd.value)
  if (a === null || b === null) return { text: '请选择完整起止时间', tone: 'neutral' }
  if (b <= a) return { text: '结束时间需晚于开始时间', tone: 'warning' }
  const mins = b - a
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return { text: `共计 ${h} 小时${m ? ` ${m} 分钟` : ''}`, tone: 'success' }
})

const TIME_DEMO_CODE = `<!-- 起止时间段（内置 09:00 / 10:00 / 14:00 / 18:30 / 22:00 快捷预设） -->
<TimePicker v-model="start" size="sm" aria-label="开始时间" />
<span>至</span>
<TimePicker v-model="end" size="sm" aria-label="结束时间" />

<!-- 尺寸对比与禁用态 -->
<TimePicker v-model="t1" size="md" />
<TimePicker v-model="t2" size="sm" />
<TimePicker v-model="t3" size="xs" />
<TimePicker v-model="t3" size="sm" disabled />`

const TIME_PROPS = [
  { name: 'modelValue', type: 'string', default: "''", desc: '选中时间字符串，格式 HH:MM（配合 v-model）' },
  { name: 'disabled', type: 'boolean', default: 'false', desc: '禁用触发器并收起面板' },
  { name: 'size', type: "'xs' | 'sm' | 'md'", default: "'xs'", desc: '触发器尺寸：md（38px 占满宽度）、sm（34px）、xs（30px 默认紧凑）' },
  { name: 'placeholder', type: 'string', default: 'locale.timePicker.placeholder', desc: '未选值时的占位文本' },
  { name: 'ariaLabel', type: 'string', default: 'locale.timePicker.placeholder', desc: '触发器与时间面板无障碍标签' },
]

const TIME_EVENTS = [
  { name: 'update:modelValue', params: '(value: string)', desc: '点击快捷预设、小时或分钟后触发；点选分钟或预设后自动收起面板' },
  { name: 'change', params: '(value: string)', desc: '仅当时间值发生实际变更时触发' },
]

// ---------------------------------------------------------------------------
// 4. Switch demos & API
// ---------------------------------------------------------------------------
const swBasic = ref(true)
const swDigest = ref(true)
const swReview = ref(false)
const swCompact = ref(true)

const SWITCH_DEMO_CODE = `<!-- 独立开关 -->
<Switch v-model="enabled" aria-label="开启实时通知" />

<!-- 带标签、副说明与状态文字（自动 width: 100% 适配设置行） -->
<Switch
  v-model="autoDigest"
  label="每日工作简报"
  description="工作日 18:30 自动汇总项目进度并推送到通知中心"
  state-text
  on-text="启用中"
  off-text="已暂停"
/>

<!-- 紧凑尺寸与禁用态 -->
<Switch v-model="compact" size="sm" state-text />
<Switch :model-value="true" disabled state-text />`

const SWITCH_PROPS = [
  { name: 'modelValue', type: 'boolean', default: 'false', desc: '开关当前布尔状态（配合 v-model）' },
  { name: 'disabled', type: 'boolean', default: 'false', desc: '禁用交互与点击切换' },
  { name: 'label', type: 'string', default: "''", desc: '左侧主标题；传入 label 或 description 时组件自动占满父容器宽度' },
  { name: 'description', type: 'string', default: "''", desc: '左侧次级说明文案' },
  { name: 'stateText', type: 'boolean', default: 'false', desc: '是否在开关轨道左侧显示当前状态文字' },
  { name: 'onText', type: 'string', default: 'locale.switch.on', desc: 'stateText 为 true 时开启态文案（默认随语言包切换）' },
  { name: 'offText', type: 'string', default: 'locale.switch.off', desc: 'stateText 为 true 时关闭态文案（默认随语言包切换）' },
  { name: 'size', type: "'md' | 'sm'", default: "'md'", desc: '轨道尺寸：md（42×24px）、sm（36×20px）' },
  { name: 'ariaLabel / ariaLabelledby / ariaDescribedby', type: 'string', default: "''", desc: '无障碍名称与关联属性' },
]

const SWITCH_EVENTS = [
  { name: 'update:modelValue', params: '(value: boolean)', desc: '点击切换后触发，返回新布尔值' },
  { name: 'change', params: '(value: boolean)', desc: '切换时同步触发' },
]

// ---------------------------------------------------------------------------
// 5. FilterBar / FilterChips / SearchInput demos & API
// ---------------------------------------------------------------------------
const SAMPLE_TASKS = [
  {
    id: 't1',
    title: '项目 Alpha · 文档站构建',
    repo: 'acme/design-system',
    status: 'active',
    statusLabel: '进行中',
    tone: 'info',
    owner: '林然',
    due: formatOffsetDate(2),
    tags: ['frontend', 'docs'],
  },
  {
    id: 't2',
    title: '暗色主题语义色对比度校准',
    repo: 'acme/design-system',
    status: 'review',
    statusLabel: '待评审',
    tone: 'warning',
    owner: '陈默',
    due: formatOffsetDate(5),
    tags: ['design', 'frontend'],
  },
  {
    id: 't3',
    title: '离线图标子集预检脚本升级',
    repo: 'acme/cli-toolkit',
    status: 'done',
    statusLabel: '已完成',
    tone: 'success',
    owner: '周予安',
    due: formatOffsetDate(-1),
    tags: ['infra'],
  },
  {
    id: 't4',
    title: '模态焦点圈禁无障碍测试矩阵',
    repo: 'acme/design-system',
    status: 'active',
    statusLabel: '进行中',
    tone: 'info',
    owner: '林然',
    due: formatOffsetDate(8),
    tags: ['frontend', 'infra'],
  },
  {
    id: 't5',
    title: '组件 API 自动校验手册',
    repo: 'acme/docs-hub',
    status: 'review',
    statusLabel: '待评审',
    tone: 'warning',
    owner: '温书瑶',
    due: formatOffsetDate(12),
    tags: ['docs', 'design'],
  },
  {
    id: 't6',
    title: '筛选工具栏 32px 高度对齐验收',
    repo: 'acme/workspace-web',
    status: 'done',
    statusLabel: '已完成',
    tone: 'success',
    owner: '陈默',
    due: formatOffsetDate(-3),
    tags: ['design', 'frontend'],
  },
]

const fbStatus = ref('all')
const fbOwner = ref('all')
const fbBeforeDate = ref('')
const fbQuery = ref('')
const fbTags = ref([])

const fbOwnerOptions = [
  { value: 'all', label: '全部负责人' },
  { value: '林然', label: '林然' },
  { value: '陈默', label: '陈默' },
  { value: '周予安', label: '周予安' },
  { value: '温书瑶', label: '温书瑶' },
]

const fbTagItems = [
  { value: 'frontend', label: '前端组件', icon: 'code' },
  { value: 'design', label: '设计规范', icon: 'palette' },
  { value: 'infra', label: '基础设施', icon: 'build' },
  { value: 'docs', label: '文档站', icon: 'menu_book' },
]

const fbStatusItems = computed(() => {
  const count = (s) => (s === 'all' ? SAMPLE_TASKS.length : SAMPLE_TASKS.filter((t) => t.status === s).length)
  return [
    { value: 'all', label: '全部', count: count('all') },
    { value: 'active', label: '进行中', count: count('active'), dot: 'var(--ge-info)' },
    { value: 'review', label: '待评审', count: count('review'), dot: 'var(--ge-warning)' },
    { value: 'done', label: '已完成', count: count('done'), dot: 'var(--ge-success)' },
  ]
})

const filteredTasks = computed(() => {
  const q = fbQuery.value.trim().toLowerCase()
  return SAMPLE_TASKS.filter((item) => {
    if (fbStatus.value !== 'all' && item.status !== fbStatus.value) return false
    if (fbOwner.value !== 'all' && item.owner !== fbOwner.value) return false
    if (fbBeforeDate.value && item.due > fbBeforeDate.value) return false
    if (fbTags.value.length && !fbTags.value.every((tag) => item.tags.includes(tag))) return false
    if (q && !`${item.title} ${item.repo} ${item.owner}`.toLowerCase().includes(q)) return false
    return true
  })
})

const hasActiveFilters = computed(
  () =>
    fbStatus.value !== 'all' ||
    fbOwner.value !== 'all' ||
    Boolean(fbBeforeDate.value) ||
    Boolean(fbQuery.value.trim()) ||
    fbTags.value.length > 0,
)

function resetFilters() {
  fbStatus.value = 'all'
  fbOwner.value = 'all'
  fbBeforeDate.value = ''
  fbQuery.value = ''
  fbTags.value = []
}

// Standalone FilterChips demo state
const chipSingle = ref('healthy')
const chipSingleItems = [
  { value: 'healthy', label: '运行正常', dot: 'var(--ge-success)', count: 18 },
  { value: 'warn', label: '存在预警', dot: 'var(--ge-warning)', count: 4 },
  { value: 'alert', label: '需要处理', dot: 'var(--ge-error)', count: 1, tag: '优先' },
  { value: 'archived', label: '已归档', icon: 'description', disabled: true, title: '归档筛选暂未开启' },
]

const chipMulti = ref(['vue', 'a11y'])
const chipMultiItems = [
  { value: 'vue', label: 'Vue 3', icon: 'code', count: 53 },
  { value: 'tokens', label: 'Design Tokens', icon: 'palette', count: 43 },
  { value: 'a11y', label: '无障碍', icon: 'verified_user', count: 16 },
  { value: 'icons', label: '自托管图标', icon: 'grid_view', count: 96 },
  { value: 'popover', label: 'Top-Layer', icon: 'layers', count: 6 },
  { value: 'i18n', label: '双语支持', icon: 'language', count: 2 },
]

const FILTER_BAR_CODE = `<FilterBar>
  <FilterChips v-model="status" :items="statusItems" />
  <Select v-model="owner" :options="ownerOptions" size="sm" inline />
  <DatePicker v-model="beforeDate" size="sm" inline clearable placeholder="截止不晚于" />

  <template #right>
    <SearchInput v-model="query" size="sm" width="210px" placeholder="搜索项目或代码仓…" />
  </template>

  <template #sub>
    <FilterChips v-model="tags" :items="tagItems" multiple size="sm" />
  </template>
</FilterBar>`

const FILTER_CHIPS_CODE = `<!-- 单选（带语义圆点、计数、角标与禁用项） -->
<FilterChips v-model="health" :items="healthItems" />

<!-- 多选 + 横向滚动不折行 -->
<FilterChips v-model="selectedTags" :items="tagItems" multiple scrollable />`

const FILTER_BAR_PROPS = [
  { name: 'compact', type: 'boolean', default: 'false', desc: '收紧主行与子行间距及底部外边距' },
]

const FILTER_BAR_SLOTS = [
  { name: 'default', desc: '左侧主筛选区，推荐组合 FilterChips、Select(size="sm")、DatePicker(size="sm")' },
  { name: 'right', desc: '右侧工具区，通常放置 SearchInput 或操作按钮；移动端自动折行撑满' },
  { name: 'sub', desc: '第二行次级筛选或已选条件摘要区' },
]

const FILTER_CHIPS_PROPS = [
  { name: 'modelValue', type: 'string | number | Array<string | number>', default: "''", desc: '单选时为标量值，开启 multiple 后为已选值数组' },
  { name: 'items', type: 'FilterChipItem[]', default: '[]', desc: '胶囊配置数组：{ value, label, icon?, dot?, tag?, count?, title?, disabled? }' },
  { name: 'multiple', type: 'boolean', default: 'false', desc: '是否开启多选模式（点击切换选中/取消）' },
  { name: 'scrollable', type: 'boolean', default: 'false', desc: '设为 true 时不折行并开启隐藏滚动条的横向滑动' },
  { name: 'size', type: "'md' | 'sm'", default: "'md'", desc: '胶囊高度：md（32px 对齐筛选栏）、sm（28px 紧凑子行）' },
  { name: 'ariaLabel', type: 'string', default: 'locale.filter.groupLabel', desc: '容器 role="group" 的无障碍标签' },
]

const FILTER_CHIPS_EVENTS = [
  { name: 'update:modelValue', params: '(value: string | number | Array)', desc: '点击胶囊更新选中状态时触发' },
  { name: 'change', params: '(value: string | number | Array)', desc: '与 update:modelValue 同步触发' },
]

const SEARCH_INPUT_PROPS = [
  { name: 'modelValue', type: 'string', default: "''", desc: '搜索关键词（配合 v-model）' },
  { name: 'placeholder', type: 'string', default: 'locale.search.placeholder', desc: '占位提示文案' },
  { name: 'size', type: "'sm' | 'md'", default: "'sm'", desc: '控件高度：sm（32px 对齐筛选栏）、md（36px）' },
  { name: 'width', type: 'string', default: "''", desc: '显式 CSS 宽度（如 240px 或 100%）' },
  { name: 'ariaLabel', type: 'string', default: 'locale.common.search', desc: '输入框无障碍标签' },
  { name: 'disabled', type: 'boolean', default: 'false', desc: '禁用输入并隐藏一键清空按钮' },
]

const SEARCH_INPUT_EVENTS = [
  { name: 'update:modelValue / change', params: '(value: string)', desc: '输入或清空关键词时触发（同时通过 defineExpose 暴露 focus() 方法）' },
  { name: 'clear', params: '()', desc: '点击右侧清空按钮或按 Esc 清空时触发' },
]
</script>

<template>
  <!-- ==================== 1. Select ==================== -->
  <div v-if="section === 'select'" class="ge-page-stack">
    <DemoBlock
      title="基础单选、副标题与禁用项"
      description="基于 Popover API Top-Layer 渲染，支持键盘上下键、Home/End、Enter 确认与 Esc 回焦。"
      :code="SELECT_BASIC_CODE"
    >
      <div class="doc-col">
        <div class="fc-narrow">
          <div class="ge-field">
            <label class="ge-label" for="demo-stage-select">项目当前阶段</label>
            <Select
              id="demo-stage-select"
              v-model="selectStage"
              :options="STAGE_OPTIONS"
              aria-label="项目当前阶段"
              @change="onSelectStageChange"
            />
          </div>
        </div>

        <div class="doc-row">
          <span class="doc-state-pill">modelValue: {{ selectStage }}</span>
          <span class="doc-state-pill">@change 触发次数: {{ selectChangeCount }}</span>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="超 10 项自动搜索、四档尺寸对比与 inline / disabled"
      description="当选项数量超过 10 条（此处 16 条成员数据）时自动启用面板内关键词过滤；支持 xs / sm / md / lg 四档尺寸。"
      :code="SELECT_ADV_CODE"
    >
      <div class="doc-col">
        <div class="fc-narrow">
          <div class="ge-field">
            <label class="ge-label" for="demo-member-select">指派负责人（16 人 · 自动开启搜索）</label>
            <Select
              id="demo-member-select"
              v-model="selectMember"
              :options="MEMBER_OPTIONS"
              aria-label="指派负责人"
            />
          </div>
        </div>

        <div class="fc-size-grid-4">
          <div class="ge-field">
            <span class="ge-label">size="lg"（40px）</span>
            <Select v-model="selectSizeLg" :options="ENV_OPTIONS" size="lg" aria-label="lg 尺寸示例" />
          </div>
          <div class="ge-field">
            <span class="ge-label">size="md"（默认）</span>
            <Select v-model="selectSizeMd" :options="ENV_OPTIONS" size="md" aria-label="md 尺寸示例" />
          </div>
          <div class="ge-field">
            <span class="ge-label">size="sm"（32px）</span>
            <Select v-model="selectSizeSm" :options="ENV_OPTIONS" size="sm" aria-label="sm 尺寸示例" />
          </div>
          <div class="ge-field">
            <span class="ge-label">size="xs"（28px）</span>
            <Select v-model="selectSizeXs" :options="ENV_OPTIONS" size="xs" aria-label="xs 尺寸示例" />
          </div>
        </div>

        <div class="doc-row">
          <span class="ge-label">inline 嵌入态：</span>
          <Select v-model="selectInlineVal" :options="ENV_OPTIONS" size="sm" inline aria-label="inline 示例" />
          <span class="ge-label">禁用态：</span>
          <Select :model-value="'prod'" :options="ENV_OPTIONS" size="sm" inline disabled aria-label="禁用示例" />
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="Select Props" kind="props" :rows="SELECT_PROPS" />
    <ApiTable title="Select Events" kind="events" :rows="SELECT_EVENTS" />
  </div>

  <!-- ==================== 2. DatePicker ==================== -->
  <div v-else-if="section === 'date-picker'" class="ge-page-stack">
    <DemoBlock
      title="基础日期选择、键盘方向键导航与 min / max 范围限制"
      description="统一输出 YYYY-MM-DD 格式字符串；展开月历后可直接使用方向键在日期网格内移动焦点并自动跨月翻页。"
      :code="DATE_BASIC_CODE"
    >
      <div class="doc-col">
        <InlineBanner
          tone="info"
          compact
          icon="keyboard"
          title="WAI-ARIA 日历方向键导航"
          description="展开月历面板后，按 ← / → 逐日移动、↑ / ↓ 跨周移动（越过月初/月末自动翻页）、Enter / Space 选中日期、Esc 关闭并回焦触发按钮。"
        />

        <div class="doc-grid-2">
          <div class="ge-field">
            <span class="ge-label">基础日期 + clearable</span>
            <DatePicker v-model="dateBasic" clearable aria-label="目标日期" />
            <span class="doc-state-pill">当前值：{{ dateBasic || '（未选择）' }}</span>
          </div>

          <div class="ge-field">
            <span class="ge-label">范围限制（{{ minBoundStr }} 至 {{ maxBoundStr }}）</span>
            <DatePicker
              v-model="dateBounded"
              :min="minBoundStr"
              :max="maxBoundStr"
              clearable
              aria-label="窗口内日期"
            />
            <span class="doc-state-pill">当前值：{{ dateBounded || '（未选择）' }}</span>
          </div>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="sm 尺寸、inline 嵌入态与禁用态"
      description="在筛选栏中搭配 size='sm' 与 inline，与 FilterChips 和 SearchInput 精准保持 32px 同高。"
      :code="DATE_SIZES_CODE"
    >
      <div class="doc-row">
        <DatePicker v-model="dateSm" size="sm" inline clearable aria-label="小尺寸日期" />
        <DatePicker v-model="dateInline" size="sm" inline clearable placeholder="截止日期不限" aria-label="空值日期" />
        <DatePicker :model-value="todayStr" size="sm" inline disabled aria-label="禁用日期" />
      </div>
    </DemoBlock>

    <ApiTable title="DatePicker Props" kind="props" :rows="DATE_PROPS" />
    <ApiTable title="DatePicker Events" kind="events" :rows="DATE_EVENTS" />
  </div>

  <!-- ==================== 3. TimePicker ==================== -->
  <div v-else-if="section === 'time-picker'" class="ge-page-stack">
    <DemoBlock
      title="起止时间段选择、尺寸对比与禁用态"
      description="内置常用预设（09:00 / 10:00 / 14:00 / 18:30 / 22:00）与 5 分钟步进分列，点击小时保持展开、点击分钟或预设自动收起。"
      :code="TIME_DEMO_CODE"
    >
      <div class="doc-col">
        <div class="doc-row">
          <span class="ge-label">值班时段：</span>
          <TimePicker v-model="timeStart" size="sm" aria-label="开始时间" />
          <span class="doc-note">至</span>
          <TimePicker v-model="timeEnd" size="sm" aria-label="结束时间" />
          <StatusBadge :tone="durationSummary.tone" dot :label="durationSummary.text" />
        </div>

        <div class="fc-size-grid">
          <div class="ge-field">
            <span class="ge-label">size="md"（38px，占满）</span>
            <TimePicker v-model="timeMd" size="md" aria-label="md 时间" />
          </div>
          <div class="ge-field">
            <span class="ge-label">size="sm"（34px）</span>
            <div>
              <TimePicker v-model="timeSm" size="sm" aria-label="sm 时间" />
            </div>
          </div>
          <div class="ge-field">
            <span class="ge-label">size="xs"（30px 默认）与禁用态</span>
            <div class="doc-row">
              <TimePicker v-model="timeXs" size="xs" aria-label="xs 时间" />
              <TimePicker :model-value="'14:00'" size="xs" disabled aria-label="禁用时间" />
            </div>
          </div>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="TimePicker Props" kind="props" :rows="TIME_PROPS" />
    <ApiTable title="TimePicker Events" kind="events" :rows="TIME_EVENTS" />
  </div>

  <!-- ==================== 4. Switch ==================== -->
  <div v-else-if="section === 'switch'" class="ge-page-stack">
    <DemoBlock
      title="基础开关、设置行文案、状态文字与禁用态"
      description="语义化 role='switch' 按钮，自带 aria-checked 与键盘 Space/Enter 切换；未自定义 onText/offText 时自动跟随 ConfigProvider 双语切换。"
      :code="SWITCH_DEMO_CODE"
    >
      <div class="doc-col">
        <div class="doc-row">
          <Switch v-model="swBasic" aria-label="独立基础开关" />
          <span class="doc-state-pill">基础开关：{{ swBasic ? 'true' : 'false' }}</span>
          <Switch v-model="swCompact" size="sm" state-text aria-label="紧凑开关" />
          <Switch :model-value="true" size="sm" disabled state-text on-text="强制开启" aria-label="禁用开启态" />
          <Switch :model-value="false" size="sm" disabled state-text off-text="不可用" aria-label="禁用关闭态" />
        </div>

        <div class="ge-st-row-list fc-switch-list">
          <div class="ge-st-row-item">
            <Switch
              v-model="swDigest"
              label="每日项目进度简报"
              description="工作日 18:30 自动汇总关键里程碑变动并投递到通知中心"
              state-text
              on-text="启用中"
              off-text="已暂停"
            />
          </div>
          <div class="ge-st-row-item">
            <Switch
              v-model="swReview"
              label="合并前强制视觉走查"
              description="涉及共享样式或组件 Token 调整时，要求两位成员确认后才可合入"
              state-text
            />
          </div>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="Switch Props" kind="props" :rows="SWITCH_PROPS" />
    <ApiTable title="Switch Events" kind="events" :rows="SWITCH_EVENTS" />
  </div>

  <!-- ==================== 5. FilterBar / FilterChips / SearchInput ==================== -->
  <div v-else-if="section === 'filter-bar'" class="ge-page-stack">
    <DemoBlock
      title="32px 统一筛选工具栏组合（实时过滤）"
      description="FilterBar 内组合 FilterChips（单选/多选）、Select(sm)、DatePicker(sm) 与 SearchInput(sm)，所有筛选控件严格锁定 32px 对齐。"
      :code="FILTER_BAR_CODE"
    >
      <FilterBar>
        <FilterChips v-model="fbStatus" :items="fbStatusItems" aria-label="按状态筛选" />
        <Select
          v-model="fbOwner"
          :options="fbOwnerOptions"
          size="sm"
          inline
          aria-label="按负责人筛选"
        />
        <DatePicker
          v-model="fbBeforeDate"
          size="sm"
          inline
          clearable
          placeholder="截止不晚于"
          aria-label="截止日期上限"
        />

        <template #right>
          <SearchInput
            v-model="fbQuery"
            size="sm"
            width="210px"
            placeholder="搜索项目、仓库或负责人…"
            aria-label="搜索示例项目"
          />
        </template>

        <template #sub>
          <span class="ge-label">标签多选：</span>
          <FilterChips v-model="fbTags" :items="fbTagItems" multiple size="sm" aria-label="按标签筛选" />
          <span class="doc-state-pill">命中 {{ filteredTasks.length }} / {{ SAMPLE_TASKS.length }} 项</span>
          <Button variant="text" size="sm" icon="close" :disabled="!hasActiveFilters" @click="resetFilters">
            重置全部
          </Button>
        </template>
      </FilterBar>

      <div v-if="filteredTasks.length" class="ge-card ge-list fc-task-list">
        <div v-for="task in filteredTasks" :key="task.id" class="ge-list-row">
          <div class="ge-list-main">
            <div class="ge-list-title-line">
              <span class="ge-list-name">{{ task.title }}</span>
              <span class="ge-list-tag ge-mono">{{ task.repo }}</span>
            </div>
          </div>
          <div class="ge-list-owner">
            <span class="ge-list-owner-name">{{ task.owner }}</span>
            <span class="ge-list-owner-sub ge-mono">截止 {{ task.due }}</span>
          </div>
          <div class="ge-list-state">
            <StatusBadge :tone="task.tone" dot :label="task.statusLabel" />
          </div>
        </div>
      </div>

      <EmptyState
        v-else
        compact
        icon="filter_list"
        title="没有符合当前组合条件的条目"
        description="可以放宽日期上限、取消部分多选标签，或点击下方按钮一键重置筛选。"
      >
        <template #action>
          <Button variant="outlined" size="sm" @click="resetFilters">重置筛选条件</Button>
        </template>
      </EmptyState>
    </DemoBlock>

    <DemoBlock
      title="FilterChips 独立演示（圆点、计数、角标、图标、多选与横向滚动）"
      description="支持单选与多选两种模式；开启 scrollable 时可在窄容器中横向平滑滑动且不折行。"
      :code="FILTER_CHIPS_CODE"
    >
      <div class="doc-col">
        <div class="doc-col fc-chip-group">
          <span class="ge-label">单选（dot + count + tag + disabled）：</span>
          <FilterChips v-model="chipSingle" :items="chipSingleItems" aria-label="健康度筛选" />
          <div class="doc-row">
            <span class="doc-state-pill">当前：{{ chipSingle }}</span>
          </div>
        </div>

        <div class="doc-col fc-chip-group">
          <span class="ge-label">多选 + scrollable 横向滚动（模拟窄屏容器 440px）：</span>
          <div class="fc-scroll-box">
            <FilterChips v-model="chipMulti" :items="chipMultiItems" multiple scrollable aria-label="能力标签多选" />
          </div>
          <div class="doc-row">
            <span class="doc-state-pill">已选 {{ chipMulti.length }} 项：{{ chipMulti.join(', ') || '无' }}</span>
          </div>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="FilterBar Props" kind="props" :rows="FILTER_BAR_PROPS" />
    <ApiTable title="FilterBar Slots" kind="slots" :rows="FILTER_BAR_SLOTS" />
    <ApiTable title="FilterChips Props" kind="props" :rows="FILTER_CHIPS_PROPS" />
    <ApiTable title="FilterChips Events" kind="events" :rows="FILTER_CHIPS_EVENTS" />
    <ApiTable title="SearchInput Props" kind="props" :rows="SEARCH_INPUT_PROPS" />
    <ApiTable title="SearchInput Events" kind="events" :rows="SEARCH_INPUT_EVENTS" />
  </div>
</template>

<style scoped>
.fc-narrow {
  max-width: 340px;
  width: 100%;
}

.fc-size-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  align-items: start;
}

.fc-size-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  align-items: start;
}

.fc-switch-list {
  padding: 12px 16px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
}

.fc-task-list {
  --ge-list-cols: minmax(220px, 2.2fr) minmax(130px, 0.9fr) minmax(100px, 0.7fr);
}

.fc-chip-group {
  gap: 8px;
}

.fc-scroll-box {
  max-width: 440px;
  width: 100%;
  padding: 8px 10px;
  border-radius: var(--ge-radius-md);
  border: 1px dashed var(--ge-border-strong);
  background: var(--ge-surface-low);
}

@media (max-width: 780px) {
  .fc-size-grid,
  .fc-size-grid-4 {
    grid-template-columns: 1fr;
  }
}
</style>
