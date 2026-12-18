<script setup>
import { computed, ref } from 'vue'
import {
  BrandLogo,
  Button,
  CollapsePanel,
  CompactMemberList,
  DataTable,
  EmptyState,
  FilterChips,
  MemberTable,
  MetricStrip,
  Pagination,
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

// ── 0. DataTable & Pagination ───────────────────────────────────────────────
const ARTIFACT_ROWS = [
  { id: 'r01', name: 'web-shell', version: 'v2.4.0', env: '生产环境', status: 'healthy', latency: '42 ms', locked: true },
  { id: 'r02', name: 'design-tokens', version: 'v1.0.0', env: '生产环境', status: 'healthy', latency: '18 ms', locked: false },
  { id: 'r03', name: 'auth-gateway', version: 'v1.9.3', env: '生产环境', status: 'healthy', latency: '64 ms', locked: false },
  { id: 'r04', name: 'notification-worker', version: 'v1.5.1', env: '预发环境', status: 'warning', latency: '138 ms', locked: false },
  { id: 'r05', name: 'search-indexer', version: 'v0.9.4', env: '预发环境', status: 'healthy', latency: '51 ms', locked: false },
  { id: 'r06', name: 'digest-pipeline', version: 'v1.2.0', env: '生产环境', status: 'healthy', latency: '88 ms', locked: false },
  { id: 'r07', name: 'asset-optimizer', version: 'v1.1.8', env: '开发环境', status: 'error', latency: 'timeout', locked: false },
  { id: 'r08', name: 'icon-compiler', version: 'v1.0.0', env: '生产环境', status: 'healthy', latency: '27 ms', locked: false },
  { id: 'r09', name: 'webhook-relay', version: 'v2.1.0', env: '预发环境', status: 'warning', latency: '112 ms', locked: false },
  { id: 'r10', name: 'docs-builder', version: 'v1.0.0', env: '生产环境', status: 'healthy', latency: '34 ms', locked: false },
  { id: 'r11', name: 'metrics-ingestor', version: 'v1.4.2', env: '生产环境', status: 'healthy', latency: '49 ms', locked: false },
  { id: 'r12', name: 'legacy-bridge', version: 'v0.7.9', env: '已归档', status: 'archived', latency: '—', locked: true, dimmed: true },
]

const DT_COLUMNS = [
  { key: 'name', label: '服务名称' },
  { key: 'version', label: '版本', width: '100px' },
  { key: 'env', label: '环境', width: '110px' },
  { key: 'status', label: '健康状态', width: '110px' },
  { key: 'latency', label: 'P95 延迟', width: '100px', align: 'right' },
]

const dtSelectedKeys = ref(['r02', 'r03'])
const dtLoading = ref(false)
const dtEmpty = ref(false)
const dtCompact = ref(false)

const dtDisplayItems = computed(() => (dtLoading.value || dtEmpty.value ? [] : ARTIFACT_ROWS))

const STATUS_META = {
  healthy: { label: '运行正常', tone: 'success' },
  warning: { label: '延迟偏高', tone: 'warning' },
  error: { label: '构建失败', tone: 'error' },
  archived: { label: '已归档', tone: 'neutral' },
}

function onDtRowClick(item) {
  toast(`点击行：${item.name} (${item.version})`, 'info')
}

// Standalone Pagination demo state
const pgTotal = ref(128)
const pgPage = ref(1)
const pgPageSize = ref(10)
const pgCompact = ref(false)
const pgShowSizeChanger = ref(true)
const pgShowTotal = ref(true)
const pgLastEvent = ref('尚未触发分页切换')

const pgTotalChips = [
  { value: 0, label: '0 条' },
  { value: 18, label: '18 条' },
  { value: 128, label: '128 条' },
]

function onPgChange(payload) {
  pgLastEvent.value = `@change → page=${payload.page}, pageSize=${payload.pageSize}`
}

const codeDataTable = `<DataTable
  v-model:selected-keys="selectedKeys"
  :items="items"
  :columns="columns"
  :loading="loading"
  :page-size="5"
  :page-size-options="[5, 10, 20]"
  selectable
  :row-selectable="(item) => !item.locked"
  row-clickable
  @row-click="onRowClick"
>
  <template #cell-status="{ item }">
    <StatusBadge :tone="statusTone(item.status)" dot size="sm">
      {{ statusLabel(item.status) }}
    </StatusBadge>
  </template>
</DataTable>`

const codePagination = `<Pagination
  v-model:page="page"
  v-model:page-size="pageSize"
  :total="128"
  :page-size-options="[10, 20, 50]"
  show-total
  show-size-changer
  @change="({ page, pageSize }) => fetchPage(page, pageSize)"
/>`

const dataTablePropsRows = [
  { name: 'items', type: 'Array<Record<string, any>>', default: '[]', desc: '表格行数据数组（支持 item.dimmed 自动弱化展示）。' },
  { name: 'rowKey', type: 'string | (item, index) => string | number', default: "'id'", desc: '行唯一主键字段名或计算函数。' },
  { name: 'columns', type: 'Array<{ key, label, width?, align? }>', default: '[]', desc: '列定义；align 支持 left / center / right。' },
  { name: 'loading', type: 'boolean', default: 'false', desc: 'loading 为 true 且 items 为空时渲染 5 行 Skeleton 骨架占位。' },
  { name: 'pageSize / pageSizeOptions / showPagination', type: 'number / number[] / boolean', default: '0 / [10, 20, 50] / true', desc: 'pageSize > 0 且 showPagination 为 true 时自动启用内置 Pagination。' },
  { name: 'selectable / selectedKeys / rowSelectable', type: 'boolean / Array / Function', default: 'false / [] / null', desc: '开启 Checkbox 多选列（支持 v-model:selected-keys 与逐行可选判定）。' },
  { name: 'compact / rowClickable / rowClass', type: 'boolean / boolean / Function', default: 'false / false / null', desc: '紧凑内边距无阴影模式、整行点击样式及按行动态类名。' },
  { name: 'emptyIcon / emptyTitle / emptyDescription', type: 'string', default: "'inbox' / locale / ''", desc: '内置 EmptyState 空状态配置。' },
]

const dataTableEventsRows = [
  { name: 'update:selectedKeys', params: '(keys: Array<string | number>)', desc: '勾选变化或 items 变更自动剔除失效 key 时触发（expose resetPage()）。' },
  { name: 'row-click', params: '(item, index: number)', desc: 'rowClickable 为 true 时点击行触发。' },
]

const dataTableSlotsRows = [
  { name: 'cell-<key>', desc: '自定义列单元格渲染，作用域参数 { item, index }。' },
  { name: 'empty', desc: '替换默认 EmptyState 空态内容。' },
  { name: 'footer', desc: '表格底部的自定义摘要或操作栏。' },
]

const paginationPropsRows = [
  { name: 'page', type: 'number', default: '1', desc: '当前页码（1-based，支持 v-model:page）。' },
  { name: 'total', type: 'number', default: '0', desc: '总条目数。' },
  { name: 'pageSize', type: 'number', default: '20', desc: '每页条目数（支持 v-model:page-size）。' },
  { name: 'pageSizeOptions', type: 'number[]', default: '[10, 20, 50]', desc: '每页条数切换胶囊选项列表。' },
  { name: 'showTotal / showSizeChanger / compact', type: 'boolean', default: 'true / false / false', desc: '是否显示范围摘要、每页条数切换器与紧凑模式。' },
]

const paginationEventsRows = [
  { name: 'update:page / update:pageSize', params: '(value: number)', desc: '页码或每页条数变更时触发（切换 pageSize 时自动钳制越界页码）。' },
  { name: 'change', params: '({ page: number, pageSize: number })', desc: '分页参数实际变化时统一回调。' },
]

// ── 1. MetricStrip ──────────────────────────────────────────────────────────
const stripCompact = ref(false)
const stripBorderless = ref(false)

const overviewMetrics = [
  { key: 'total', label: '在研项目', value: 18, sub: '本月新增 3 个' },
  { key: 'healthy', label: '进度正常', value: 13, tone: 'success', sub: '72% 按期推进' },
  { key: 'watch', label: '临期关注', value: 3, tone: 'warning', sub: '7 天内到期节点' },
  { key: 'blocked', label: '阻塞待解', value: 2, tone: 'error', sub: '需负责人介入' },
]

const metricFilterKey = ref('all')

const FILTER_META = {
  all: { label: '全部任务', tone: 'neutral', summary: '展示当前迭代全部 42 项任务。' },
  active: { label: '进行中', tone: 'info', summary: '已筛选 19 项正在研发与联调中的任务。' },
  done: { label: '已完成', tone: 'success', summary: '已筛选 18 项已验收并关闭的任务。' },
  overdue: { label: '已逾期', tone: 'error', summary: '已筛选 5 项超过计划截止日期的任务，建议优先跟进。' },
}

const clickableMetrics = computed(() => [
  { key: 'all', label: '全部任务', value: 42, sub: '本迭代总计', clickable: true, active: metricFilterKey.value === 'all' },
  { key: 'active', label: '进行中', value: 19, tone: 'accent', sub: '占比 45%', clickable: true, active: metricFilterKey.value === 'active' },
  { key: 'done', label: '已完成', value: 18, tone: 'success', sub: '已通过验收', clickable: true, active: metricFilterKey.value === 'done' },
  { key: 'overdue', label: '已逾期', value: 5, tone: 'error', sub: '需重新排期', clickable: true, active: metricFilterKey.value === 'overdue' },
])

function onSelectMetric(item) {
  metricFilterKey.value = item.key
  toast(`已切换筛选：${item.label}（${item.value}）`, 'info')
}

const codeMetricBasic = `<MetricStrip
  :items="[
    { key: 'total', label: '在研项目', value: 18, sub: '本月新增 3 个' },
    { key: 'healthy', label: '进度正常', value: 13, tone: 'success', sub: '72% 按期推进' },
    { key: 'watch', label: '临期关注', value: 3, tone: 'warning', sub: '7 天内到期节点' },
    { key: 'blocked', label: '阻塞待解', value: 2, tone: 'error', sub: '需负责人介入' },
  ]"
  :compact="compact"
  :borderless="borderless"
/>`

const codeMetricClickable = `<MetricStrip
  :items="items.map((it) => ({ ...it, clickable: true, active: filter === it.key }))"
  @select="(item) => (filter = item.key)"
/>`

const metricPropsRows = [
  {
    name: 'items',
    type: 'Array<{ key?, label, value, sub?, tone?, mono?, clickable?, active? }>',
    default: '必填',
    desc: '指标格配置列表；tone 支持 success / warning / error / accent / muted，mono 默认为 true（等宽数字）。',
  },
  { name: 'columns', type: 'number', default: '0', desc: '显式列数；为 0 时按 items.length 自动限制在 1–5 列。' },
  { name: 'compact', type: 'boolean', default: 'false', desc: '紧凑模式，缩小单元格内边距与数值字号。' },
  { name: 'borderless', type: 'boolean', default: 'false', desc: '无左右外框与圆角模式，便于平铺嵌入页头或列表上方。' },
]

const metricEventsRows = [
  { name: 'select', params: '(item: object)', desc: '点击 clickable 为 true 的指标格时触发，回传对应项对象。' },
]

// ── 2. StatusBadge & EmptyState ─────────────────────────────────────────────
const badgeDot = ref(true)

const BADGE_TONES = [
  { tone: 'neutral', label: '待排期' },
  { tone: 'success', label: '已通过' },
  { tone: 'warning', label: '临期' },
  { tone: 'error', label: '已阻塞' },
  { tone: 'info', label: '评审中' },
  { tone: 'accent', label: '主版本' },
]

const codeBadge = `<StatusBadge tone="neutral" :dot="true">待排期</StatusBadge>
<StatusBadge tone="success" :dot="true">已通过</StatusBadge>
<StatusBadge tone="warning" :dot="true">临期</StatusBadge>
<StatusBadge tone="error" :dot="true">已阻塞</StatusBadge>
<StatusBadge tone="info" :dot="true">评审中</StatusBadge>
<StatusBadge tone="accent" size="sm" :dot="true">主版本</StatusBadge>`

const codeEmpty = `<!-- 标准空状态 -->
<EmptyState
  icon="folder_open"
  title="还没有任何项目"
  description="创建首个项目后，可在此统一追踪阶段、排期与交付物。"
>
  <template #action>
    <Button variant="filled" size="sm" @click="createProject">新建项目</Button>
    <Button variant="outlined" size="sm" @click="importTemplate">导入模板</Button>
  </template>
</EmptyState>

<!-- 紧凑空状态 -->
<EmptyState icon="search_off" title="没有匹配的搜索结果" compact />`

const badgePropsRows = [
  { name: 'label', type: 'string', default: "''", desc: '徽标文案；未提供默认插槽时渲染该值。' },
  { name: 'tone', type: "'neutral' | 'success' | 'warning' | 'error' | 'info' | 'accent'", default: "'neutral'", desc: '语义配色变体，自动适配明暗主题。' },
  { name: 'dot', type: 'boolean', default: 'false', desc: '是否在文案左侧显示 6px 状态圆点。' },
  { name: 'size', type: "'sm' | 'md'", default: "'md'", desc: '尺寸档位：md（22px 高）或 sm（19px 高）。' },
]

const badgeSlotsRows = [
  { name: 'default', desc: '自定义徽标内容，优先级高于 label 属性。' },
]

const emptyPropsRows = [
  { name: 'icon', type: 'string', default: "'inbox'", desc: 'Material Symbols Rounded 图标名称。' },
  { name: 'title', type: 'string', default: 'locale.common.empty', desc: '空状态主标题（留空跟随 ConfigProvider 语言包）。' },
  { name: 'description', type: 'string', default: "''", desc: '补充说明文本，最大宽度自动收敛为 340px。' },
  { name: 'compact', type: 'boolean', default: 'false', desc: '紧凑内边距模式，适用于弹窗、抽屉或子卡片内。' },
]

const emptySlotsRows = [
  { name: 'icon', desc: '替换默认图标容器内部元素。' },
  { name: 'action', desc: '底部操作区插槽，适合放置 1–2 个轻量按钮。' },
]

// ── 3. CollapsePanel & BrandLogo ────────────────────────────────────────────
const collapseOpen = ref(false)
const collapseRuleOpen = ref(true)

const logoAnimated = ref(false)
const LOGO_VARIANTS = [
  { variant: 'grid', name: 'grid', desc: '四象限紧凑网格（默认）' },
  { variant: 'pass', name: 'pass', desc: '双半切分通行证卡' },
  { variant: 'flask', name: 'flask', desc: '横切刻度实验量瓶' },
  { variant: 'egg', name: 'egg', desc: '经典几何交互标识' },
]
const LOGO_SIZES = [20, 28, 40]

const codeCollapse = `<CollapsePanel v-model:open="open">
  <template #default="{ toggle }">
    <div class="detail-box">
      支持 v-model:open 与作用域插槽 { open, toggle, setOpen }，折叠态自动注入 inert。
      <Button variant="tonal" size="sm" @click="toggle">收起</Button>
    </div>
  </template>
</CollapsePanel>`

const codeLogo = `<!-- 内置 4 种纯几何变体：grid / pass / flask / egg（支持 animated 循环加载动效） -->
<BrandLogo variant="grid" :size="24" label="工作台" />
<BrandLogo variant="pass" :size="24" label="账号中心" />
<BrandLogo variant="flask" :size="24" label="研发空间" />
<BrandLogo variant="egg" :size="24" label="创意工坊" />
<BrandLogo variant="flask" :size="48" animated label="加载中" />

<!-- 通过默认插槽注入任意自定义 SVG 品牌标识 -->
<BrandLogo :size="32" label="自定义品牌">
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    <rect x="2" y="2" width="28" height="28" rx="8" fill="var(--ge-primary)" />
    <path d="M10 16 L15 21 L22 11" stroke="var(--ge-on-primary)" stroke-width="2.5" stroke-linecap="round" />
  </svg>
</BrandLogo>`

const collapsePropsRows = [
  { name: 'open', type: 'boolean', default: 'false', desc: '控制面板展开与折叠（支持 v-model:open）；折叠时自动注入 aria-hidden 与 inert。' },
]

const collapseEventsRows = [
  { name: 'update:open', params: '(open: boolean)', desc: '通过插槽 toggle() / setOpen() 或外部调用变更状态时触发。' },
]

const collapseSlotsRows = [
  { name: 'default', desc: '折叠容器主体，作用域参数 { open, toggle, setOpen }。' },
]

const logoPropsRows = [
  { name: 'size', type: 'number | string', default: '28', desc: 'SVG 宽高像素尺寸（正方形 1:1）。' },
  { name: 'variant', type: "'grid' | 'pass' | 'flask' | 'egg'", default: "'grid'", desc: '内置 4 种 16px 切分几何标识变体（兼容旧值 pad → flask），自动响应明暗主题。' },
  { name: 'animated', type: 'boolean', default: 'false', desc: '开启对应变体的纯 CSS+SVG 循环加载动效，自动遵循 prefers-reduced-motion。' },
  { name: 'playOnHover', type: 'boolean', default: 'false', desc: '鼠标悬停图标时完整播放一次微动效并平滑回到静态帧（不中断、不跳帧）。' },
  { name: 'playTrigger', type: 'number', default: '0', desc: '外部容器悬停时递增该计数即可触发一次完整播放（亦支持 ref.play()）。' },
  { name: 'cutout', type: 'string', default: "''", desc: '可选覆盖动效态镂空底色（默认跟随 --ge-logo-cutout / --ge-bg）。' },
  { name: 'label', type: 'string', default: "''", desc: '无障碍标签；提供时设置 role="img" 与 aria-label，否则标记为 aria-hidden="true"。' },
]

const logoSlotsRows = [
  { name: 'default', desc: '替换内置 SVG 的自定义品牌图形插槽，作用域参数 { size, variant, animated, playing }。' },
]

// ── 4. MemberTable ──────────────────────────────────────────────────────────
const INITIAL_MEMBERS = [
  { id: 'm01', name: '林然', sub: 'linran@example.com', team: '核心引擎组', role: 'owner', status: 'active', projects: 5 },
  { id: 'm02', name: '陈默', sub: 'chenmo@example.com', team: '核心引擎组', role: 'admin', status: 'active', projects: 4 },
  { id: 'm03', name: '苏禾', sub: 'suhe@example.com', team: '设计体验组', role: 'admin', status: 'active', projects: 6 },
  { id: 'm04', name: '周屿', sub: 'zhouyu@example.com', team: '客户端研发', role: 'member', status: 'active', projects: 3 },
  { id: 'm05', name: '许知行', sub: 'xuzhixing@example.com', team: '产品策划组', role: 'admin', status: 'active', projects: 4 },
  { id: 'm06', name: '沈清欢', sub: 'shenqinghuan@example.com', team: '设计体验组', role: 'member', status: 'active', projects: 2 },
  { id: 'm07', name: '顾行舟', sub: 'guxingzhou@example.com', team: '工具链研发', role: 'member', status: 'active', projects: 3 },
  { id: 'm08', name: '唐宁', sub: 'tangning@example.com', team: '测试保障组', role: 'member', status: 'active', projects: 5 },
  { id: 'm09', name: '叶知秋', sub: 'yezhiqiu@example.com', team: '客户端研发', role: 'member', status: 'disabled', projects: 1 },
  { id: 'm10', name: '陆景明', sub: 'lujingming@example.com', team: '数据平台组', role: 'admin', status: 'active', projects: 3 },
  { id: 'm11', name: '温故', sub: 'wengu@example.com', team: '核心引擎组', role: 'member', status: 'active', projects: 4 },
  { id: 'm12', name: '纪川', sub: 'jichuan@example.com', team: '测试保障组', role: 'member', status: 'active', projects: 2 },
  { id: 'm13', name: '江白', sub: 'jiangbai@example.com', team: '设计体验组', role: 'member', status: 'active', projects: 3 },
  { id: 'm14', name: '韩牧', sub: 'hanmu@example.com', team: '工具链研发', role: 'member', status: 'disabled', projects: 0 },
  { id: 'm15', name: '谢临', sub: 'xielin@example.com', team: '产品策划组', role: 'member', status: 'active', projects: 2 },
  { id: 'm16', name: '宋词', sub: 'songci@example.com', team: '客户端研发', role: 'member', status: 'active', projects: 3 },
  { id: 'm17', name: '程远', sub: 'chengyuan@example.com', team: '数据平台组', role: 'member', status: 'active', projects: 2 },
  { id: 'm18', name: '秦岚', sub: 'qinlan@example.com', team: '测试保障组', role: 'admin', status: 'active', projects: 5 },
  { id: 'm19', name: '白露', sub: 'bailu@example.com', team: '设计体验组', role: 'member', status: 'active', projects: 2 },
  { id: 'm20', name: '孟夏', sub: 'mengxia@example.com', team: '核心引擎组', role: 'member', status: 'active', projects: 3 },
  { id: 'm21', name: '季风', sub: 'jifeng@example.com', team: '工具链研发', role: 'member', status: 'active', projects: 4 },
  { id: 'm22', name: '方知', sub: 'fangzhi@example.com', team: '产品策划组', role: 'member', status: 'disabled', projects: 1 },
  { id: 'm23', name: '何夕', sub: 'hexi@example.com', team: '数据平台组', role: 'member', status: 'active', projects: 2 },
  { id: 'm24', name: '姜南', sub: 'jiangnan@example.com', team: '客户端研发', role: 'member', status: 'active', projects: 3 },
]

function cloneInitialMembers() {
  return INITIAL_MEMBERS.map((m) => ({
    ...m,
    dimmed: m.status === 'disabled',
    searchText: `${m.team} ${m.role} ${m.status}`,
  }))
}

const members = ref(cloneInitialMembers())
const memberRoleFilter = ref('all')
const memberSearch = ref('')
const memberSelectedKeys = ref([])
const memberSkeleton = ref(false)
const memberRefreshing = ref(false)

const MEMBER_COLUMNS = [
  { key: 'team', label: '团队' },
  { key: 'role', label: '角色', width: '110px' },
  { key: 'status', label: '状态', width: '96px' },
  { key: 'projects', label: '参与项目', width: '96px', align: 'right' },
]

const ROLE_TEXT = { owner: '负责人', admin: '管理员', member: '普通成员' }

const memberRoleChips = computed(() => [
  { value: 'all', label: '全部', count: members.value.length },
  { value: 'admin', label: '管理员', count: members.value.filter((m) => m.role === 'admin' || m.role === 'owner').length },
  { value: 'member', label: '普通成员', count: members.value.filter((m) => m.role === 'member').length },
  { value: 'disabled', label: '已停用', count: members.value.filter((m) => m.status === 'disabled').length },
])

const visibleMembers = computed(() => {
  if (memberSkeleton.value) return []
  const rf = memberRoleFilter.value
  return members.value.filter((m) => {
    if (rf === 'admin') return m.role === 'admin' || m.role === 'owner'
    if (rf === 'member') return m.role === 'member'
    if (rf === 'disabled') return m.status === 'disabled'
    return true
  })
})

function bulkSetAdmin(keys, clear) {
  const keySet = new Set(keys)
  let count = 0
  members.value = members.value.map((m) => {
    if (!keySet.has(m.id)) return m
    count += 1
    return { ...m, role: 'admin', status: 'active', dimmed: false, searchText: `${m.team} admin active` }
  })
  clear()
  toast(`已将 ${count} 名成员设为管理员`, 'success')
}

function bulkDisable(keys, clear) {
  const keySet = new Set(keys)
  let count = 0
  members.value = members.value.map((m) => {
    if (!keySet.has(m.id)) return m
    count += 1
    return { ...m, status: 'disabled', dimmed: true, searchText: `${m.team} ${m.role} disabled` }
  })
  clear()
  toast(`已停用 ${count} 名成员账号`, 'warning')
}

function bulkRestore(keys, clear) {
  const keySet = new Set(keys)
  let count = 0
  members.value = members.value.map((m) => {
    if (!keySet.has(m.id)) return m
    count += 1
    return { ...m, status: 'active', dimmed: false, searchText: `${m.team} ${m.role} active` }
  })
  clear()
  toast(`已恢复 ${count} 名成员的正常状态`, 'success')
}

function onRefreshMembers() {
  if (memberRefreshing.value) return
  memberRefreshing.value = true
  setTimeout(() => {
    memberRefreshing.value = false
    toast(`成员列表已刷新（共 ${members.value.length} 人）`, 'success')
  }, 480)
}

function resetMembersDemo() {
  members.value = cloneInitialMembers()
  memberRoleFilter.value = 'all'
  memberSearch.value = ''
  memberSelectedKeys.value = []
  memberSkeleton.value = false
  toast('已恢复 24 条初始模拟成员数据', 'info')
}

function onMemberRowClick(item) {
  toast(`${item.name} · ${item.team} · ${ROLE_TEXT[item.role] || item.role}`, 'info')
}

const codeMemberTable = `<MemberTable
  v-model:search="search"
  v-model:selected-keys="selectedKeys"
  :items="visibleMembers"
  :columns="columns"
  :loading="skeletonLoading"
  :page-size="6"
  :page-size-options="[6, 12, 24]"
  selectable
  :row-selectable="(m) => m.role !== 'owner'"
  refreshable
  :refreshing="refreshing"
  row-clickable
  @refresh="onRefresh"
  @row-click="onRowClick"
>
  <template #filters>
    <FilterChips v-model="roleFilter" :items="roleChips" />
  </template>
  <template #bulk-actions="{ keys, clear }">
    <Button variant="tonal" size="sm" @click="bulkSetAdmin(keys, clear)">设为管理员</Button>
    <Button variant="danger" size="sm" @click="bulkDisable(keys, clear)">批量停用</Button>
  </template>
</MemberTable>`

const memberTablePropsRows = [
  { name: 'items', type: 'Array<object>', default: '[]', desc: '成员数据列表；支持 name、sub、avatar、searchText、dimmed 等约定字段。' },
  { name: 'rowKey', type: 'string | (item, index) => string', default: "'id'", desc: '行唯一主键字段名或计算函数。' },
  { name: 'columns', type: 'Array<{ key, label, width?, align? }>', default: '[]', desc: '扩展列定义；align 支持 center / right。' },
  { name: 'showMemberColumn / memberLabel', type: 'boolean / string', default: 'true / locale', desc: '是否显示内置 Avatar+姓名 成员主列及其表头文案。' },
  { name: 'loading / searchable / search / searchPlaceholder / searchWidth / filterFn', type: '多类型', default: '见类型定义', desc: '骨架加载态与搜索框配置（支持 v-model:search）。' },
  { name: 'pageSize / pageSizeOptions / showPagination', type: 'number / number[] / boolean', default: '20 / [10,20,50,100] / true', desc: '透传给底层 DataTable 与 Pagination 的分页参数。' },
  { name: 'refreshable / refreshing', type: 'boolean', default: 'false / false', desc: '工具栏右侧刷新按钮显隐与旋转禁用态。' },
  { name: 'selectable / selectedKeys / rowSelectable', type: 'boolean / Array / Function', default: 'false / undefined / null', desc: '开启 Checkbox 多选列与顶部批量操作条。' },
  { name: 'compact / rowClickable / rowClass', type: 'boolean / boolean / Function', default: 'false / false / null', desc: '紧凑模式、整行点击与动态行类名。' },
]

const memberTableEventsRows = [
  { name: 'update:search', params: '(query: string)', desc: '搜索词变化时触发（受控模式）。' },
  { name: 'update:selectedKeys', params: '(keys: Array)', desc: '勾选集合变化或底层 items 变动自动裁剪失效 key 时触发。' },
  { name: 'refresh', params: '()', desc: '点击工具栏刷新图标按钮时触发。' },
  { name: 'row-click', params: '(item: object)', desc: 'rowClickable 为 true 时点击任意数据行触发。' },
]

const memberTableSlotsRows = [
  { name: 'filters / toolbar-right', desc: '工具栏左侧筛选区（如 FilterChips）与右侧扩展操作区。' },
  { name: 'bulk-actions', desc: '多选批量操作条右侧插槽，作用域参数：{ selected, keys, clear }。' },
  { name: 'member-badges / member-sub', desc: '成员主列姓名旁追加徽标与自定义副标题行，作用域参数：{ item }。' },
  { name: 'cell-<key> / empty / footer', desc: '透传至 DataTable 的自定义单元格、空态与页脚插槽。' },
]

// ── 5. CompactMemberList ────────────────────────────────────────────────────
const COMPACT_MEMBERS = [
  { id: 'c1', name: '林然', tag: '负责人', tagTone: 'accent' },
  { id: 'c2', name: '陈默', tag: '核心引擎', tagTone: 'success' },
  { id: 'c3', name: '苏禾', tag: '设计体验' },
  { id: 'c4', name: '周屿', tag: '客户端' },
  { id: 'c5', name: '许知行', tag: '产品策划' },
  { id: 'c6', name: '唐宁', tag: '测试保障' },
  { id: 'c7', name: '顾行舟', tag: '工具链' },
  { id: 'c8', name: '陆景明', tag: '数据平台' },
]

const compactExpanded = ref(false)

function onCompactMore() {
  compactExpanded.value = true
  toast(`已响应 @more 事件，展开全部 ${COMPACT_MEMBERS.length} 名成员`, 'info')
}

const codeCompactList = `<CompactMemberList
  :items="members"
  :max-visible="expanded ? members.length : 4"
  empty-text="暂未分配项目成员"
  @more="expanded = true"
/>`

const compactListPropsRows = [
  { name: 'items', type: 'Array<{ id, name, avatar?, tag?, tagTone? }>', default: '[]', desc: '紧凑成员项列表；内置 Avatar 头像与首字回退，tagTone 支持 accent / success / neutral。' },
  { name: 'maxVisible', type: 'number', default: '8', desc: '最多展示人数，超出部分折叠并显示展开全部按钮。' },
  { name: 'emptyText', type: 'string', default: 'locale.table.emptyTitle', desc: '列表为空时显示的轻量文本。' },
  { name: 'moreLabel', type: 'string', default: 'locale 自动生成', desc: '覆写底部“查看全部 N 名成员 →”按钮文案。' },
]

const compactListEventsRows = [
  { name: 'more', params: '()', desc: '点击超出折叠展开按钮时触发。' },
]
</script>

<template>
  <!-- 0. DataTable & Pagination -->
  <template v-if="section === 'data-table-pagination'">
    <DemoBlock
      title="DataTable 通用数据表格（多选、自定义列、分页、骨架与空态）"
      description="底层由 Checkbox、Skeleton、EmptyState 与 Pagination 组合而成；支持整页全选/半选、按行禁用勾选（已锁定行不可选）与自定义列插槽。"
      :code="codeDataTable"
    >
      <template #controls>
        <Switch v-model="dtCompact" size="sm" label="紧凑 compact" />
        <Switch v-model="dtLoading" size="sm" label="加载骨架态" />
        <Switch v-model="dtEmpty" size="sm" label="空状态" />
      </template>

      <div class="doc-col">
        <div class="doc-row">
          <span class="doc-state-pill">已选行 ({{ dtSelectedKeys.length }})：{{ dtSelectedKeys.join(', ') || '无' }}</span>
          <Button v-if="dtSelectedKeys.length" variant="text" size="xs" @click="dtSelectedKeys = []">清空勾选</Button>
        </div>

        <DataTable
          v-model:selected-keys="dtSelectedKeys"
          :items="dtDisplayItems"
          :columns="DT_COLUMNS"
          :loading="dtLoading"
          :compact="dtCompact"
          :page-size="5"
          :page-size-options="[5, 10, 20]"
          selectable
          :row-selectable="(item) => !item.locked"
          row-clickable
          empty-icon="table_chart"
          empty-title="暂无服务运行记录"
          empty-description="关闭上方「空状态」开关即可恢复 12 条示例服务数据。"
          @row-click="onDtRowClick"
        >
          <template #cell-name="{ item }">
            <div class="doc-row">
              <strong class="ge-mono">{{ item.name }}</strong>
              <StatusBadge v-if="item.locked" tone="neutral" size="sm">锁定</StatusBadge>
            </div>
          </template>
          <template #cell-version="{ item }">
            <span class="ge-mono">{{ item.version }}</span>
          </template>
          <template #cell-status="{ item }">
            <StatusBadge
              :tone="STATUS_META[item.status]?.tone || 'neutral'"
              dot
              size="sm"
              :label="STATUS_META[item.status]?.label || item.status"
            />
          </template>
          <template #cell-latency="{ item }">
            <span class="ge-mono-num">{{ item.latency }}</span>
          </template>
          <template #footer>
            <span class="doc-note">已锁定或归档行通过 <code class="ge-mono">:row-selectable</code> 自动禁用勾选。</span>
          </template>
        </DataTable>
      </div>
    </DemoBlock>

    <DemoBlock
      title="Pagination 独立分页器"
      description="自动省略折叠长页码、支持每页条数切换与双语范围摘要（切换顶栏 中文 / EN 即可观察文案变化）。"
      :code="codePagination"
    >
      <template #controls>
        <FilterChips v-model="pgTotal" :items="pgTotalChips" size="sm" aria-label="总条数预设" />
        <Switch v-model="pgShowSizeChanger" size="sm" label="条数切换" />
        <Switch v-model="pgShowTotal" size="sm" label="范围摘要" />
        <Switch v-model="pgCompact" size="sm" label="紧凑" />
      </template>

      <div class="doc-col">
        <Pagination
          v-model:page="pgPage"
          v-model:page-size="pgPageSize"
          :total="pgTotal"
          :page-size-options="[10, 20, 50]"
          :show-total="pgShowTotal"
          :show-size-changer="pgShowSizeChanger"
          :compact="pgCompact"
          @change="onPgChange"
        />
        <div class="doc-row">
          <span class="doc-state-pill">page={{ pgPage }} · pageSize={{ pgPageSize }} · total={{ pgTotal }}</span>
          <span class="doc-state-pill">{{ pgLastEvent }}</span>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="DataTable Props" kind="props" :rows="dataTablePropsRows" />
    <ApiTable title="DataTable Events" kind="events" :rows="dataTableEventsRows" />
    <ApiTable title="DataTable Slots" kind="slots" :rows="dataTableSlotsRows" />
    <ApiTable title="Pagination Props" kind="props" :rows="paginationPropsRows" />
    <ApiTable title="Pagination Events" kind="events" :rows="paginationEventsRows" />
  </template>

  <!-- 1. MetricStrip -->
  <template v-else-if="section === 'metric-strip'">
    <DemoBlock
      title="标准 4 格指标带（compact / borderless 实时切换）"
      description="用单条细线分隔的横向 KPI 带替代臃肿的多卡片堆叠，支持 tone 语义着色与 sub 辅助说明。"
      :code="codeMetricBasic"
    >
      <template #controls>
        <Switch v-model="stripCompact" size="sm" label="紧凑 compact" />
        <Switch v-model="stripBorderless" size="sm" label="无外框 borderless" />
      </template>

      <MetricStrip
        :items="overviewMetrics"
        :compact="stripCompact"
        :borderless="stripBorderless"
      />
    </DemoBlock>

    <DemoBlock
      title="可点击筛选模式（clickable + active + @select）"
      description="将指标格设为 clickable: true 后可作为列表上方的快捷筛选器，点击即切换高亮态并触发 @select。"
      :code="codeMetricClickable"
    >
      <template #controls>
        <Button v-if="metricFilterKey !== 'all'" variant="text" size="sm" @click="metricFilterKey = 'all'">
          重置筛选
        </Button>
      </template>

      <div class="doc-col">
        <MetricStrip :items="clickableMetrics" @select="onSelectMetric" />
        <div class="dm-feedback-bar">
          <StatusBadge :tone="FILTER_META[metricFilterKey].tone" dot>
            当前筛选：{{ FILTER_META[metricFilterKey].label }}
          </StatusBadge>
          <span class="doc-note">{{ FILTER_META[metricFilterKey].summary }}</span>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="MetricStrip Props" kind="props" :rows="metricPropsRows" />
    <ApiTable title="MetricStrip Events" kind="events" :rows="metricEventsRows" />
  </template>

  <!-- 2. StatusBadge & EmptyState -->
  <template v-else-if="section === 'status-empty'">
    <DemoBlock
      title="StatusBadge 全语义色板与尺寸"
      description="内置 6 种语义 tone，支持前置圆点 dot 以及 md / sm 两种高度规格，自动适配浅色与深色主题。"
      :code="codeBadge"
    >
      <template #controls>
        <Switch v-model="badgeDot" size="sm" label="状态圆点 dot" />
      </template>

      <div class="doc-col">
        <div class="dm-badge-row">
          <span class="dm-row-tag ge-mono">size="md"</span>
          <div class="doc-row">
            <StatusBadge
              v-for="b in BADGE_TONES"
              :key="`md-${b.tone}`"
              :tone="b.tone"
              :dot="badgeDot"
              size="md"
            >
              {{ b.label }}
            </StatusBadge>
          </div>
        </div>
        <div class="dm-badge-row">
          <span class="dm-row-tag ge-mono">size="sm"</span>
          <div class="doc-row">
            <StatusBadge
              v-for="b in BADGE_TONES"
              :key="`sm-${b.tone}`"
              :tone="b.tone"
              :dot="badgeDot"
              size="sm"
            >
              {{ b.label }}
            </StatusBadge>
          </div>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="EmptyState 标准态与紧凑态对比"
      description="左侧为页面级标准空状态（含 #action 主次按钮），右侧为卡片/抽屉内的 compact 紧凑态。"
      :code="codeEmpty"
      surface="subtle"
    >
      <div class="doc-grid-2">
        <div class="doc-preview-frame dm-empty-box">
          <span class="dm-box-cap">标准态（default）</span>
          <EmptyState
            icon="folder_open"
            title="还没有任何项目"
            description="创建首个项目后，可在此统一追踪阶段、排期与交付物。"
          >
            <template #action>
              <Button variant="filled" size="sm" icon="add" @click="toast('已点击「新建示例项目」', 'success')">
                新建示例项目
              </Button>
              <Button variant="outlined" size="sm" @click="toast('已打开模板导入面板', 'info')">
                导入模板
              </Button>
            </template>
          </EmptyState>
        </div>

        <div class="doc-preview-frame dm-empty-box dm-empty-center">
          <span class="dm-box-cap">紧凑态（compact）</span>
          <EmptyState
            icon="search_off"
            title="没有匹配的搜索结果"
            description="尝试清空关键词或放宽筛选条件。"
            compact
          >
            <template #action>
              <Button variant="tonal" size="sm" @click="toast('已重置搜索与筛选条件', 'info')">
                重置筛选
              </Button>
            </template>
          </EmptyState>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="StatusBadge Props" kind="props" :rows="badgePropsRows" />
    <ApiTable title="StatusBadge Slots" kind="slots" :rows="badgeSlotsRows" />
    <ApiTable title="EmptyState Props" kind="props" :rows="emptyPropsRows" />
    <ApiTable title="EmptyState Slots" kind="slots" :rows="emptySlotsRows" />
  </template>

  <!-- 3. CollapsePanel & BrandLogo -->
  <template v-else-if="section === 'collapse-logo'">
    <DemoBlock
      title="CollapsePanel 平滑高度折叠容器（支持 v-model:open）"
      description="利用 CSS Grid 0fr → 1fr 过渡实现无固定 max-height 限制的平滑展开/收起，支持 v-model:open 与作用域插槽 { open, toggle }，关闭时自动设置 inert。"
      :code="codeCollapse"
    >
      <div class="doc-col">
        <div class="dm-collapse-card">
          <button
            type="button"
            class="dm-collapse-head"
            :aria-expanded="collapseOpen"
            @click="collapseOpen = !collapseOpen"
          >
            <span class="dm-collapse-title">
              <span class="ms sm" aria-hidden="true">info</span>
              <span>查看版本发布检查清单</span>
            </span>
            <span class="dm-collapse-right">
              <span class="doc-state-pill">{{ collapseOpen ? '已展开' : '已折叠' }}</span>
              <span class="ms sm" aria-hidden="true">{{ collapseOpen ? 'expand_less' : 'expand_more' }}</span>
            </span>
          </button>
          <CollapsePanel v-model:open="collapseOpen">
            <template #default="{ toggle }">
              <div class="dm-collapse-body">
                <p class="doc-note">
                  1. 确认核心单元测试全部通过且覆盖关键边界条件；<br />
                  2. 核对版本变更说明与构建产物体积无异常回退；<br />
                  3. 在预发环境验证明暗主题切换与移动端响应式排版。
                </p>
                <div class="doc-row">
                  <Button variant="tonal" size="sm" @click="toast('清单已标记为已复核', 'success')">
                    标记已复核
                  </Button>
                  <Button variant="text" size="sm" @click="toggle">通过插槽 toggle() 收起</Button>
                </div>
              </div>
            </template>
          </CollapsePanel>
        </div>

        <div class="dm-collapse-card">
          <button
            type="button"
            class="dm-collapse-head"
            :aria-expanded="collapseRuleOpen"
            @click="collapseRuleOpen = !collapseRuleOpen"
          >
            <span class="dm-collapse-title">
              <span class="ms sm" aria-hidden="true">tune</span>
              <span>默认展开的辅助说明面板</span>
            </span>
            <span class="ms sm" aria-hidden="true">{{ collapseRuleOpen ? 'expand_less' : 'expand_more' }}</span>
          </button>
          <CollapsePanel v-model:open="collapseRuleOpen">
            <div class="dm-collapse-body">
              <p class="doc-note">
                支持在 prefers-reduced-motion: reduce 环境下自动关闭过渡动画，保证动效敏感用户的阅读体验。
              </p>
            </div>
          </CollapsePanel>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="BrandLogo 4 种几何标识变体、循环加载动效与 #default 插槽"
      description="内置 grid / pass / flask / egg 四种领域无关 16px 几何切分标识，静态态使用真透明 SVG mask，开启 animated 后自动切换为 60fps 纯 CSS+SVG 循环加载动效。"
      :code="codeLogo"
      surface="subtle"
    >
      <template #controls>
        <Button
          size="sm"
          :variant="logoAnimated ? 'filled' : 'outlined'"
          @click="logoAnimated = !logoAnimated"
        >
          {{ logoAnimated ? '循环加载动效：开启' : '循环加载动效：关闭' }}
        </Button>
      </template>

      <div class="doc-col">
        <div class="doc-grid-2">
          <div v-for="item in LOGO_VARIANTS" :key="item.variant" class="doc-preview-frame dm-logo-card">
            <div class="dm-logo-meta">
              <code class="dm-logo-key">{{ item.name }}</code>
              <span class="dm-logo-desc">{{ item.desc }}</span>
            </div>
            <div class="dm-logo-sizes">
              <div v-for="sz in LOGO_SIZES" :key="sz" class="dm-logo-cell">
                <div class="dm-logo-stage">
                  <BrandLogo
                    :variant="item.variant"
                    :size="sz"
                    :animated="logoAnimated"
                    play-on-hover
                    :label="`${item.name} ${sz}px`"
                  />
                </div>
                <span class="dm-logo-px ge-mono-num">{{ sz }}px</span>
              </div>
            </div>
          </div>
        </div>

        <div class="doc-preview-frame dm-custom-logo-row">
          <div class="doc-row">
            <BrandLogo :size="36" label="自定义品牌 SVG">
              <template #default="{ size }">
                <svg :width="size" :height="size" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                  <rect x="2" y="2" width="32" height="32" rx="9" fill="var(--ge-primary)" />
                  <circle cx="13" cy="18" r="4" fill="var(--ge-on-primary)" />
                  <path d="M20 12 L27 18 L20 24" stroke="var(--ge-on-primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </template>
            </BrandLogo>
            <div class="dm-logo-meta">
              <code class="dm-logo-key">#default 自定义 SVG 插槽</code>
              <span class="dm-logo-desc">传入默认插槽即可替换内置几何图形，AppShell / BootScreen / LoginScreen 同样支持 #logo 插槽。</span>
            </div>
          </div>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="CollapsePanel Props" kind="props" :rows="collapsePropsRows" />
    <ApiTable title="CollapsePanel Events" kind="events" :rows="collapseEventsRows" />
    <ApiTable title="CollapsePanel Slots" kind="slots" :rows="collapseSlotsRows" />
    <ApiTable title="BrandLogo Props" kind="props" :rows="logoPropsRows" />
    <ApiTable title="BrandLogo Slots" kind="slots" :rows="logoSlotsRows" />
  </template>

  <!-- 4. MemberTable -->
  <template v-else-if="section === 'member-table'">
    <DemoBlock
      title="24 条成员数据完整交互演示"
      description="底层复用 DataTable、Pagination 与 Avatar，内置搜索、#filters 筛选插槽、多选勾选与批量操作条（负责人行锁定不可选）及骨架加载态。"
      :code="codeMemberTable"
    >
      <template #controls>
        <Switch v-model="memberSkeleton" size="sm" label="骨架加载态" />
        <Button variant="outlined" size="sm" icon="restart_alt" @click="resetMembersDemo">
          重置数据
        </Button>
      </template>

      <MemberTable
        v-model:search="memberSearch"
        v-model:selected-keys="memberSelectedKeys"
        :items="visibleMembers"
        :columns="MEMBER_COLUMNS"
        :loading="memberSkeleton"
        :page-size="6"
        :page-size-options="[6, 12, 24]"
        selectable
        :row-selectable="(m) => m.role !== 'owner'"
        refreshable
        :refreshing="memberRefreshing"
        row-clickable
        search-placeholder="搜索姓名、邮箱或团队…"
        @refresh="onRefreshMembers"
        @row-click="onMemberRowClick"
      >
        <template #filters>
          <FilterChips
            v-model="memberRoleFilter"
            :items="memberRoleChips"
            aria-label="按成员角色筛选"
          />
        </template>

        <template #bulk-actions="{ keys, clear }">
          <Button variant="tonal" size="sm" @click="bulkSetAdmin(keys, clear)">批量设为管理员</Button>
          <Button variant="outlined" size="sm" @click="bulkRestore(keys, clear)">恢复启用</Button>
          <Button variant="danger" size="sm" @click="bulkDisable(keys, clear)">批量停用</Button>
        </template>

        <template #member-badges="{ item }">
          <StatusBadge v-if="item.role === 'owner'" tone="accent" size="sm">负责人</StatusBadge>
        </template>

        <template #cell-role="{ item }">
          <StatusBadge
            :tone="item.role === 'owner' ? 'accent' : item.role === 'admin' ? 'info' : 'neutral'"
            size="sm"
          >
            {{ ROLE_TEXT[item.role] || item.role }}
          </StatusBadge>
        </template>

        <template #cell-status="{ item }">
          <StatusBadge
            :tone="item.status === 'active' ? 'success' : 'error'"
            dot
            size="sm"
          >
            {{ item.status === 'active' ? '正常' : '已停用' }}
          </StatusBadge>
        </template>

        <template #cell-projects="{ item }">
          <span class="ge-mono-num">{{ item.projects }} 个</span>
        </template>
      </MemberTable>
    </DemoBlock>

    <ApiTable title="MemberTable Props" kind="props" :rows="memberTablePropsRows" />
    <ApiTable title="MemberTable Events" kind="events" :rows="memberTableEventsRows" />
    <ApiTable title="MemberTable Slots" kind="slots" :rows="memberTableSlotsRows" />
  </template>

  <!-- 5. CompactMemberList -->
  <template v-else>
    <DemoBlock
      title="CompactMemberList 紧凑成员列表与超出折叠"
      description="适用于 TwoColumnLayout 侧栏等窄容器，内置 Avatar 首字回退，超出 max-visible 数量时自动折叠并派发 @more 事件。"
      :code="codeCompactList"
      surface="subtle"
    >
      <template #controls>
        <Button variant="outlined" size="sm" @click="compactExpanded = !compactExpanded">
          {{ compactExpanded ? '折叠为前 4 人' : '展开全部 8 人' }}
        </Button>
      </template>

      <div class="doc-grid-2">
        <div class="doc-preview-frame dm-aside-mock">
          <div class="dm-aside-head">
            <span>项目 Alpha 协作成员</span>
            <span class="doc-state-pill">max-visible={{ compactExpanded ? COMPACT_MEMBERS.length : 4 }}</span>
          </div>
          <CompactMemberList
            :items="COMPACT_MEMBERS"
            :max-visible="compactExpanded ? COMPACT_MEMBERS.length : 4"
            @more="onCompactMore"
          />
        </div>

        <div class="doc-preview-frame dm-aside-mock dm-aside-empty">
          <div class="dm-aside-head">
            <span>空列表占位态</span>
            <span class="doc-state-pill">items=[]</span>
          </div>
          <CompactMemberList :items="[]" empty-text="当前模块暂未指派协作成员" />
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="CompactMemberList Props" kind="props" :rows="compactListPropsRows" />
    <ApiTable title="CompactMemberList Events" kind="events" :rows="compactListEventsRows" />
  </template>
</template>

<style scoped>
.dm-feedback-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 14px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
}

.dm-badge-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.dm-row-tag {
  font-size: 12px;
  min-width: 78px;
  color: var(--ge-fg-faint);
}

.dm-empty-box {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-top: 26px;
}

.dm-box-cap {
  position: absolute;
  top: 10px;
  left: 14px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ge-fg-faint);
}

.dm-collapse-card {
  border: 1px solid var(--ge-border);
  border-radius: var(--ge-radius-md);
  background: var(--ge-surface-lowest);
  overflow: hidden;
}

.dm-collapse-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border: 0;
  background: transparent;
  color: var(--ge-fg);
  font: inherit;
  font-size: 13.5px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.14s ease;
}

.dm-collapse-head:hover {
  background: var(--ge-hover);
}

.dm-collapse-title,
.dm-collapse-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.dm-collapse-body {
  padding: 12px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-top: 1px solid var(--ge-border);
}

.dm-logo-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dm-custom-logo-row {
  padding: 14px 16px;
}

.dm-logo-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.dm-logo-key {
  font-family: var(--ge-font-mono);
  font-size: 13px;
  font-weight: 600;
  color: var(--ge-fg);
}

.dm-logo-desc {
  font-size: 12px;
  color: var(--ge-fg-muted);
}

.dm-logo-sizes {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--ge-border);
}

.dm-logo-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 1;
}

.dm-logo-stage {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dm-logo-px {
  font-size: 11px;
  color: var(--ge-fg-faint);
}

.dm-aside-mock {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dm-aside-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--ge-border);
  font-size: 13px;
  font-weight: 600;
  color: var(--ge-fg);
}
</style>
