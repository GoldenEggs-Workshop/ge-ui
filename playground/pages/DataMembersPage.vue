<script setup>
import { computed, ref } from 'vue'
import {
  BrandLogo,
  CollapsePanel,
  CompactMemberList,
  EmptyState,
  FilterChips,
  M3Switch,
  MemberRolesDialog,
  MemberTable,
  MetricStrip,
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
    <button type="button" class="m3-btn filled sm" @click="createProject">新建项目</button>
    <button type="button" class="m3-btn outlined sm" @click="importTemplate">导入模板</button>
  </template>
</EmptyState>

<!-- 紧凑空状态 -->
<EmptyState
  icon="search_off"
  title="没有匹配的搜索结果"
  description="尝试清空关键词或放宽筛选条件。"
  compact
/>`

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
  { name: 'title', type: 'string', default: "'暂无数据'", desc: '空状态主标题。' },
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

const LOGO_VARIANTS = [
  { variant: 'grid', name: 'grid', desc: '四象限几何网格（默认）' },
  { variant: 'pad', name: 'pad', desc: '几何控制器标识' },
  { variant: 'egg', name: 'egg', desc: '双弧几何标识' },
]
const LOGO_SIZES = [20, 28, 40]

const codeCollapse = `<button type="button" class="m3-btn outlined sm" @click="open = !open">
  {{ open ? '收起详情' : '展开详情' }}
</button>

<CollapsePanel :open="open">
  <div class="detail-box">
    折叠状态下会自动注入 aria-hidden 与 inert，避免键盘焦点落入不可见区域。
  </div>
</CollapsePanel>`

const codeLogo = `<BrandLogo variant="grid" :size="20" label="示例工作台" />
<BrandLogo variant="pad" :size="28" label="研发中心" />
<BrandLogo variant="egg" :size="40" label="创意工坊" />`

const collapsePropsRows = [
  { name: 'open', type: 'boolean', default: 'false', desc: '控制面板展开与折叠；折叠时基于 CSS grid-template-rows: 0fr 平滑过渡并自动添加 inert。' },
]

const collapseSlotsRows = [
  { name: 'default', desc: '需要平滑折叠/展开的任意内容区域。' },
]

const logoPropsRows = [
  { name: 'size', type: 'number | string', default: '28', desc: 'SVG 宽高像素尺寸（正方形 1:1）。' },
  { name: 'variant', type: "'grid' | 'pad' | 'egg'", default: "'grid'", desc: '内置几何图形变体，自动响应 data-theme="dark" 明暗主题。' },
  { name: 'label', type: 'string', default: "''", desc: '无障碍标签；提供时设置 role="img" 与 aria-label，否则标记为 aria-hidden="true"。' },
]

// ── 4. MemberTable ──────────────────────────────────────────────────────────
const INITIAL_MEMBERS = [
  { id: 'm01', name: '林然', sub: 'linran@example.com', team: '核心引擎组', role: 'owner', status: 'active', projects: 5, joinedAt: '2024-02-12' },
  { id: 'm02', name: '陈默', sub: 'chenmo@example.com', team: '核心引擎组', role: 'admin', status: 'active', projects: 4, joinedAt: '2024-03-08' },
  { id: 'm03', name: '苏禾', sub: 'suhe@example.com', team: '设计体验组', role: 'admin', status: 'active', projects: 6, joinedAt: '2024-04-19' },
  { id: 'm04', name: '周屿', sub: 'zhouyu@example.com', team: '客户端研发', role: 'member', status: 'active', projects: 3, joinedAt: '2024-05-03' },
  { id: 'm05', name: '许知行', sub: 'xuzhixing@example.com', team: '产品策划组', role: 'admin', status: 'active', projects: 4, joinedAt: '2024-05-22' },
  { id: 'm06', name: '沈清欢', sub: 'shenqinghuan@example.com', team: '设计体验组', role: 'member', status: 'active', projects: 2, joinedAt: '2024-06-11' },
  { id: 'm07', name: '顾行舟', sub: 'guxingzhou@example.com', team: '工具链研发', role: 'member', status: 'active', projects: 3, joinedAt: '2024-07-04' },
  { id: 'm08', name: '唐宁', sub: 'tangning@example.com', team: '测试保障组', role: 'member', status: 'active', projects: 5, joinedAt: '2024-07-18' },
  { id: 'm09', name: '叶知秋', sub: 'yezhiqiu@example.com', team: '客户端研发', role: 'member', status: 'disabled', projects: 1, joinedAt: '2024-08-02' },
  { id: 'm10', name: '陆景明', sub: 'lujingming@example.com', team: '数据平台组', role: 'admin', status: 'active', projects: 3, joinedAt: '2024-08-25' },
  { id: 'm11', name: '温故', sub: 'wengu@example.com', team: '核心引擎组', role: 'member', status: 'active', projects: 4, joinedAt: '2024-09-09' },
  { id: 'm12', name: '纪川', sub: 'jichuan@example.com', team: '测试保障组', role: 'member', status: 'active', projects: 2, joinedAt: '2024-09-21' },
  { id: 'm13', name: '江白', sub: 'jiangbai@example.com', team: '设计体验组', role: 'member', status: 'active', projects: 3, joinedAt: '2024-10-14' },
  { id: 'm14', name: '韩牧', sub: 'hanmu@example.com', team: '工具链研发', role: 'member', status: 'disabled', projects: 0, joinedAt: '2024-10-28' },
  { id: 'm15', name: '谢临', sub: 'xielin@example.com', team: '产品策划组', role: 'member', status: 'active', projects: 2, joinedAt: '2024-11-06' },
  { id: 'm16', name: '宋词', sub: 'songci@example.com', team: '客户端研发', role: 'member', status: 'active', projects: 3, joinedAt: '2024-11-19' },
  { id: 'm17', name: '程远', sub: 'chengyuan@example.com', team: '数据平台组', role: 'member', status: 'active', projects: 2, joinedAt: '2024-12-03' },
  { id: 'm18', name: '秦岚', sub: 'qinlan@example.com', team: '测试保障组', role: 'admin', status: 'active', projects: 5, joinedAt: '2025-01-08' },
  { id: 'm19', name: '白露', sub: 'bailu@example.com', team: '设计体验组', role: 'member', status: 'active', projects: 2, joinedAt: '2025-01-22' },
  { id: 'm20', name: '孟夏', sub: 'mengxia@example.com', team: '核心引擎组', role: 'member', status: 'active', projects: 3, joinedAt: '2025-02-11' },
  { id: 'm21', name: '季风', sub: 'jifeng@example.com', team: '工具链研发', role: 'member', status: 'active', projects: 4, joinedAt: '2025-03-04' },
  { id: 'm22', name: '方知', sub: 'fangzhi@example.com', team: '产品策划组', role: 'member', status: 'disabled', projects: 1, joinedAt: '2025-03-19' },
  { id: 'm23', name: '何夕', sub: 'hexi@example.com', team: '数据平台组', role: 'member', status: 'active', projects: 2, joinedAt: '2025-04-07' },
  { id: 'm24', name: '姜南', sub: 'jiangnan@example.com', team: '客户端研发', role: 'member', status: 'active', projects: 3, joinedAt: '2025-04-26' },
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
  toast(`已停用 ${count} 名成员账号`, 'info')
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
    <button type="button" class="m3-btn tonal sm" @click="bulkSetAdmin(keys, clear)">设为管理员</button>
    <button type="button" class="m3-btn danger sm" @click="bulkDisable(keys, clear)">批量停用</button>
  </template>
  <template #cell-status="{ item }">
    <StatusBadge :tone="item.status === 'active' ? 'success' : 'error'" dot size="sm">
      {{ item.status === 'active' ? '正常' : '已停用' }}
    </StatusBadge>
  </template>
</MemberTable>`

const memberTablePropsRows = [
  { name: 'items', type: 'Array<object>', default: '[]', desc: '成员数据列表；支持 name、sub、avatar、searchText、dimmed 等约定字段。' },
  { name: 'rowKey', type: 'string | (item, index) => string', default: "'id'", desc: '行唯一主键字段名或计算函数。' },
  { name: 'columns', type: 'Array<{ key, label, width?, align? }>', default: '[]', desc: '扩展列定义；align 支持 center / right。' },
  { name: 'showMemberColumn', type: 'boolean', default: 'true', desc: '是否显示内置头像+姓名成员主列。' },
  { name: 'memberLabel', type: 'string', default: "'成员'", desc: '成员主列表头文案。' },
  { name: 'loading', type: 'boolean', default: 'false', desc: '加载态；当 loading 为 true 且 items 为空时渲染 5 行骨架屏。' },
  { name: 'searchable', type: 'boolean', default: 'true', desc: '是否内置搜索框（自动按 name / sub / searchText / id 过滤）。' },
  { name: 'search', type: 'string', default: 'undefined', desc: '受控搜索词，支持 v-model:search；省略时由组件内部管理。' },
  { name: 'searchPlaceholder', type: 'string', default: "'搜索成员…'", desc: '搜索框占位文案。' },
  { name: 'searchWidth', type: 'string', default: "'240px'", desc: '搜索框桌面端宽度。' },
  { name: 'filterFn', type: '(item, query) => boolean', default: 'null', desc: '自定义搜索匹配函数。' },
  { name: 'pageSize', type: 'number', default: '20', desc: '初始每页展示条数。' },
  { name: 'pageSizeOptions', type: 'number[]', default: '[10, 20, 50, 100]', desc: '底部分页器「条/页」下拉选项。' },
  { name: 'showPagination', type: 'boolean', default: 'true', desc: '是否启用内置前端分页。' },
  { name: 'refreshable', type: 'boolean', default: 'false', desc: '是否在工具栏右侧展示刷新按钮。' },
  { name: 'refreshing', type: 'boolean', default: 'false', desc: '刷新按钮旋转与禁用状态。' },
  { name: 'emptyIcon / emptyTitle / emptyFilteredTitle / emptyDescription', type: 'string', default: "'group' / '暂无成员' / '没有匹配的成员' / ''", desc: '空态与筛选无结果时的 EmptyState 文案配置。' },
  { name: 'compact', type: 'boolean', default: 'false', desc: '紧凑模式，同时移除表格外框阴影。' },
  { name: 'rowClickable', type: 'boolean', default: 'false', desc: '启用整行可点击样式并派发 row-click。' },
  { name: 'rowClass', type: '(item) => string | object', default: 'null', desc: '按行附加自定义 CSS 类名。' },
  { name: 'selectable', type: 'boolean', default: 'false', desc: '开启多选复选框与顶部批量操作条。' },
  { name: 'selectedKeys', type: 'Array<string | number>', default: 'undefined', desc: '受控已选主键数组，支持 v-model:selectedKeys。' },
  { name: 'rowSelectable', type: '(item) => boolean', default: 'null', desc: '逐行控制是否允许勾选（例如禁止勾选负责人）。' },
]

const memberTableEventsRows = [
  { name: 'update:search', params: '(query: string)', desc: '搜索词变化时触发（受控模式）。' },
  { name: 'update:selectedKeys', params: '(keys: Array)', desc: '勾选集合变化或底层 items 变动自动裁剪失效 key 时触发。' },
  { name: 'refresh', params: '()', desc: '点击工具栏刷新图标按钮时触发。' },
  { name: 'row-click', params: '(item: object)', desc: 'rowClickable 为 true 时点击任意数据行触发。' },
]

const memberTableSlotsRows = [
  { name: 'filters', desc: '工具栏左侧筛选区（例如 FilterChips），有该插槽时搜索框自动右移。' },
  { name: 'toolbar-right', desc: '工具栏右侧扩展按钮区。' },
  { name: 'bulk-actions', desc: '多选批量操作条右侧插槽，作用域参数：{ selected, keys, clear }。' },
  { name: 'member-badges', desc: '成员姓名右侧追加徽标，作用域参数：{ item }。' },
  { name: 'member-sub', desc: '自定义成员副标题行，作用域参数：{ item }。' },
  { name: 'cell-<key>', desc: '自定义指定列单元格内容，作用域参数：{ item }。' },
]

// ── 5. CompactMemberList & MemberRolesDialog ────────────────────────────────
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

const rolesDialogOpen = ref(false)
const savingRoleId = ref('')

const ROLE_OPTIONS = [
  { value: 'admin', label: '管理员' },
  { value: 'editor', label: '协作者' },
  { value: 'viewer', label: '只读成员' },
]

const ROLE_LABELS = { admin: '管理员', editor: '协作者', viewer: '只读成员' }

const roleUsers = ref([
  { id: 'u1', name: '林然', role: 'admin', metaText: '核心引擎组 · 当前登录者', status: 'active' },
  { id: 'u2', name: '许知行', role: 'admin', isSuperAdmin: true, metaText: '系统架构组 · 全局管理员', status: 'active' },
  { id: 'u3', name: '陈默', role: 'admin', metaText: '核心引擎组 · 参与 4 个项目', status: 'active' },
  { id: 'u4', name: '苏禾', role: 'editor', metaText: '设计体验组 · 参与 6 个项目', status: 'active' },
  { id: 'u5', name: '周屿', role: 'viewer', metaText: '客户端研发 · 参与 3 个项目', status: 'active' },
  { id: 'u6', name: '叶知秋', role: 'viewer', metaText: '客户端研发 · 已停用', status: 'disabled' },
])

function onChangeMemberRole(user, nextRole) {
  if (!user || user.role === nextRole) return
  savingRoleId.value = user.id
  setTimeout(() => {
    roleUsers.value = roleUsers.value.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
    savingRoleId.value = ''
    toast(`已将「${user.name}」的角色修改为「${ROLE_LABELS[nextRole] || nextRole}」`, 'success')
  }, 320)
}

const codeCompactList = `<CompactMemberList
  :items="members"
  :max-visible="expanded ? members.length : 4"
  empty-text="暂未分配项目成员"
  @more="expanded = true"
/>`

const codeRolesDialog = `<MemberRolesDialog
  v-if="open"
  title="项目 Alpha 成员角色"
  description="本人与超级管理员行自动锁定，其余成员可即时切换角色。"
  :users="users"
  :role-options="roleOptions"
  current-user-id="u1"
  :saving-id="savingId"
  @change-role="onChangeRole"
  @close="open = false"
/>`

const compactListPropsRows = [
  { name: 'items', type: 'Array<{ id, name, avatar?, tag?, tagTone? }>', default: '[]', desc: '紧凑成员项列表；tagTone 支持 accent / success 或留空默认中性态。' },
  { name: 'maxVisible', type: 'number', default: '8', desc: '最多展示人数，超出部分折叠并显示「查看全部 N 名成员 →」按钮。' },
  { name: 'emptyText', type: 'string', default: "'暂无成员'", desc: '列表为空时显示的轻量文本。' },
]

const compactListEventsRows = [
  { name: 'more', params: '()', desc: '点击「查看全部 N 名成员 →」按钮时触发。' },
]

const rolesDialogPropsRows = [
  { name: 'title', type: 'string', default: "'成员权限'", desc: '弹窗标题（右侧自动附加筛选计数徽章）。' },
  { name: 'description', type: 'string', default: "''", desc: '顶部辅助说明文案。' },
  { name: 'users', type: 'Array<{ id, name, role, avatar?, metaText?, isSuperAdmin?, status? }>', default: '[]', desc: '成员列表；isSuperAdmin 与 status === "disabled" 自动展示状态徽标。' },
  { name: 'roleOptions', type: 'Array<{ value, label }>', default: '[]', desc: '角色下拉选项列表，同时驱动顶部按角色筛选下拉框。' },
  { name: 'currentUserId', type: 'string', default: "''", desc: '当前登录用户 ID，匹配行显示「本人」徽标并禁止修改。' },
  { name: 'loading', type: 'boolean', default: 'false', desc: '成员列表加载态。' },
  { name: 'savingId', type: 'string', default: "''", desc: '正在保存角色的成员 ID，对应行下拉框自动置灰防重提交。' },
  { name: 'width', type: 'string', default: "'540px'", desc: '内部 M3Dialog 宽度。' },
  { name: 'searchPlaceholder', type: 'string', default: "'搜索成员姓名…'", desc: '弹窗内搜索框占位文案。' },
]

const rolesDialogEventsRows = [
  { name: 'change-role', params: '(user: object, nextRole: string)', desc: '成员角色下拉选择变更时触发。' },
  { name: 'close', params: '()', desc: '点击关闭按钮、遮罩或按 Esc 关闭弹窗时触发。' },
]
</script>

<template>
  <!-- 1. MetricStrip -->
  <template v-if="section === 'metric-strip'">
    <DemoBlock
      title="标准 4 格指标带（compact / borderless 实时切换）"
      description="用单条细线分隔的横向 KPI 带替代臃肿的多卡片堆叠，支持 tone 语义着色与 sub 辅助说明。"
      :code="codeMetricBasic"
    >
      <template #controls>
        <div class="dm-toggle-item">
          <span class="dm-toggle-lbl">紧凑 compact</span>
          <M3Switch v-model="stripCompact" size="sm" aria-label="切换紧凑模式" />
        </div>
        <div class="dm-toggle-item">
          <span class="dm-toggle-lbl">无外框 borderless</span>
          <M3Switch v-model="stripBorderless" size="sm" aria-label="切换无外框模式" />
        </div>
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
        <button
          v-if="metricFilterKey !== 'all'"
          type="button"
          class="m3-btn text sm"
          @click="metricFilterKey = 'all'"
        >
          重置筛选
        </button>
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
        <div class="dm-toggle-item">
          <span class="dm-toggle-lbl">状态圆点 dot</span>
          <M3Switch v-model="badgeDot" size="sm" aria-label="切换状态圆点" />
        </div>
      </template>

      <div class="doc-col">
        <div class="dm-badge-row">
          <span class="dm-row-tag mono">size="md"</span>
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
          <span class="dm-row-tag mono">size="sm"</span>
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
              <button
                type="button"
                class="m3-btn filled sm"
                @click="toast('已点击「新建示例项目」', 'success')"
              >
                <span class="ms sm" aria-hidden="true">add</span>
                <span>新建示例项目</span>
              </button>
              <button
                type="button"
                class="m3-btn outlined sm"
                @click="toast('已打开模板导入面板', 'info')"
              >
                导入模板
              </button>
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
              <button
                type="button"
                class="m3-btn tonal sm"
                @click="toast('已重置搜索与筛选条件', 'info')"
              >
                重置筛选
              </button>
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
      title="CollapsePanel 平滑高度折叠容器"
      description="利用 CSS Grid 0fr → 1fr 过渡实现无固定 max-height 限制的平滑展开/收起，关闭时自动设置 inert 防止 Tab 焦点误入。"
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
          <CollapsePanel :open="collapseOpen">
            <div class="dm-collapse-body">
              <p class="doc-note">
                1. 确认核心单元测试全部通过且覆盖关键边界条件；<br />
                2. 核对版本变更说明与构建产物体积无异常回退；<br />
                3. 在预发环境验证明暗主题切换与移动端响应式排版。
              </p>
              <div class="doc-row">
                <button
                  type="button"
                  class="m3-btn tonal sm"
                  @click="toast('清单已标记为已复核', 'success')"
                >
                  标记已复核
                </button>
              </div>
            </div>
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
          <CollapsePanel :open="collapseRuleOpen">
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
      title="BrandLogo 几何标识变体与多尺寸预览"
      description="纯内联矢量 SVG 标识（使用 Vue useId 隔离 mask 编号，避免同页多实例冲突），自动适配当前主题明暗色。"
      :code="codeLogo"
      surface="subtle"
    >
      <div class="doc-grid-3">
        <div v-for="item in LOGO_VARIANTS" :key="item.variant" class="doc-preview-frame dm-logo-card">
          <div class="dm-logo-meta">
            <code class="dm-logo-key">{{ item.name }}</code>
            <span class="dm-logo-desc">{{ item.desc }}</span>
          </div>
          <div class="dm-logo-sizes">
            <div v-for="sz in LOGO_SIZES" :key="sz" class="dm-logo-cell">
              <div class="dm-logo-stage">
                <BrandLogo :variant="item.variant" :size="sz" :label="`${item.name} ${sz}px`" />
              </div>
              <span class="dm-logo-px mono-num">{{ sz }}px</span>
            </div>
          </div>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="CollapsePanel Props" kind="props" :rows="collapsePropsRows" />
    <ApiTable title="CollapsePanel Slots" kind="slots" :rows="collapseSlotsRows" />
    <ApiTable title="BrandLogo Props" kind="props" :rows="logoPropsRows" />
  </template>

  <!-- 4. MemberTable -->
  <template v-else-if="section === 'member-table'">
    <DemoBlock
      title="24 条成员数据完整交互演示"
      description="支持搜索过滤、#filters 角色胶囊筛选、多选勾选与批量操作（负责人行锁定不可选）、6 条/页前端分页、刷新与骨架加载态。"
      :code="codeMemberTable"
    >
      <template #controls>
        <div class="dm-toggle-item">
          <span class="dm-toggle-lbl">骨架加载态</span>
          <M3Switch v-model="memberSkeleton" size="sm" aria-label="切换骨架加载态" />
        </div>
        <button type="button" class="m3-btn outlined sm" @click="resetMembersDemo">
          <span class="ms sm" aria-hidden="true">restart_alt</span>
          <span>重置数据</span>
        </button>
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
          <button type="button" class="m3-btn tonal sm" @click="bulkSetAdmin(keys, clear)">
            批量设为管理员
          </button>
          <button type="button" class="m3-btn outlined sm" @click="bulkRestore(keys, clear)">
            恢复启用
          </button>
          <button type="button" class="m3-btn danger sm" @click="bulkDisable(keys, clear)">
            批量停用
          </button>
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
          <span class="mono-num">{{ item.projects }} 个</span>
        </template>
      </MemberTable>
    </DemoBlock>

    <ApiTable title="MemberTable Props" kind="props" :rows="memberTablePropsRows" />
    <ApiTable title="MemberTable Events" kind="events" :rows="memberTableEventsRows" />
    <ApiTable title="MemberTable Slots" kind="slots" :rows="memberTableSlotsRows" />
  </template>

  <!-- 5. CompactMemberList & MemberRolesDialog -->
  <template v-else-if="section === 'member-compact'">
    <DemoBlock
      title="CompactMemberList 紧凑成员列表与超出折叠"
      description="适用于详情侧栏（AsideCard）等窄容器，超出 max-visible 数量时自动折叠并派发 @more 事件。"
      :code="codeCompactList"
      surface="subtle"
    >
      <template #controls>
        <button
          type="button"
          class="m3-btn outlined sm"
          @click="compactExpanded = !compactExpanded"
        >
          {{ compactExpanded ? '折叠为前 4 人' : '展开全部 8 人' }}
        </button>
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

    <DemoBlock
      title="MemberRolesDialog 成员角色管理弹窗"
      description="内置姓名搜索、角色筛选、本人与超管只读锁定及逐行保存禁用态。点击下方按钮打开弹窗并修改任意成员角色，列表状态会实时同步。"
      :code="codeRolesDialog"
    >
      <template #controls>
        <button type="button" class="m3-btn filled sm" @click="rolesDialogOpen = true">
          <span class="ms sm" aria-hidden="true">manage_accounts</span>
          <span>打开角色管理弹窗</span>
        </button>
      </template>

      <div class="dm-role-preview">
        <div v-for="u in roleUsers" :key="u.id" class="dm-role-item">
          <div class="dm-role-left">
            <span class="dm-role-ava">{{ u.name.slice(0, 1) }}</span>
            <div class="dm-role-info">
              <div class="doc-row">
                <strong>{{ u.name }}</strong>
                <StatusBadge v-if="u.id === 'u1'" tone="neutral" size="sm">本人</StatusBadge>
                <StatusBadge v-if="u.isSuperAdmin" tone="accent" size="sm">超管</StatusBadge>
                <StatusBadge v-if="u.status === 'disabled'" tone="error" size="sm">已停用</StatusBadge>
              </div>
              <span class="dm-role-sub">{{ u.metaText }}</span>
            </div>
          </div>
          <StatusBadge
            :tone="u.role === 'admin' ? 'info' : u.role === 'editor' ? 'success' : 'neutral'"
            dot
          >
            {{ ROLE_LABELS[u.role] || u.role }}
          </StatusBadge>
        </div>
      </div>

      <MemberRolesDialog
        v-if="rolesDialogOpen"
        title="项目 Alpha 成员角色"
        description="调整成员在当前工作空间的角色权限；当前登录者与超级管理员行自动锁定。"
        :users="roleUsers"
        :role-options="ROLE_OPTIONS"
        current-user-id="u1"
        :saving-id="savingRoleId"
        @change-role="onChangeMemberRole"
        @close="rolesDialogOpen = false"
      />
    </DemoBlock>

    <ApiTable title="CompactMemberList Props" kind="props" :rows="compactListPropsRows" />
    <ApiTable title="CompactMemberList Events" kind="events" :rows="compactListEventsRows" />
    <ApiTable title="MemberRolesDialog Props" kind="props" :rows="rolesDialogPropsRows" />
    <ApiTable title="MemberRolesDialog Events" kind="events" :rows="rolesDialogEventsRows" />
  </template>
</template>

<style scoped>
.dm-toggle-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.dm-toggle-lbl {
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
  white-space: nowrap;
}

.dm-feedback-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 14px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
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
  color: var(--md-sys-color-on-surface-faint);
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
  color: var(--md-sys-color-on-surface-faint);
}

.dm-collapse-card {
  border: 1px solid var(--ss-line);
  border-radius: var(--ss-radius-md);
  background: var(--md-sys-color-surface-container-lowest);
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
  color: var(--md-sys-color-on-surface);
  font: inherit;
  font-size: 13.5px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.14s ease;
}

.dm-collapse-head:hover {
  background: var(--ss-hover);
}

.dm-collapse-title,
.dm-collapse-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.dm-collapse-body {
  padding: 0 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-top: 1px solid var(--ss-line);
  padding-top: 12px;
}

.dm-logo-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dm-logo-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.dm-logo-key {
  font-family: var(--ss-mono);
  font-size: 13px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}

.dm-logo-desc {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-variant);
}

.dm-logo-sizes {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--ss-line);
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
  color: var(--md-sys-color-on-surface-faint);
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
  border-bottom: 1px solid var(--ss-line);
  font-size: 13px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}

.dm-role-preview {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--ss-line);
  border-radius: var(--ss-radius-md);
  overflow: hidden;
}

.dm-role-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  background: var(--md-sys-color-surface-container-lowest);
}

.dm-role-item + .dm-role-item {
  border-top: 1px solid var(--ss-line);
}

.dm-role-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.dm-role-ava {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface);
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.dm-role-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  font-size: 13px;
}

.dm-role-sub {
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-faint);
}
</style>
