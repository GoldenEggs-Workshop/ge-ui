<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  CommandPalette,
  ConflictResolver,
  InlineBanner,
  M3DatePicker,
  M3Dialog,
  M3Select,
  M3Switch,
  PlatformSwitcherDialog,
  SideSheet,
  StatusBadge,
  confirmDialog,
  dismissToast,
  promptDialog,
  toast,
} from '../../index.js'
import ApiTable from '../components/ApiTable.vue'
import DemoBlock from '../components/DemoBlock.vue'

const props = defineProps({
  section: { type: String, required: true },
  theme: { type: String, default: 'light' },
  accent: { type: String, default: 'mono' },
})

const emit = defineEmits(['navigate', 'open-palette'])

// ---------------------------------------------------------------------------
// 1. M3Dialog Demo State
// ---------------------------------------------------------------------------
const basicDlgOpen = ref(false)
const basicTaskTitle = ref('补全组件焦点圈禁单测')
const basicTaskNote = ref('覆盖嵌套弹窗 LIFO 栈与浮层 Esc 优先级。')

const lockDlgOpen = ref(false)
const lockBusy = ref(false)
let lockTimer = null

function clearLockTimer() {
  if (lockTimer) {
    clearTimeout(lockTimer)
    lockTimer = null
  }
}

function triggerLockCycle() {
  clearLockTimer()
  lockBusy.value = true
  lockTimer = setTimeout(() => {
    lockBusy.value = false
    lockTimer = null
    toast('模拟提交完成，弹窗已解锁可关闭', 'success')
  }, 1500)
}

function openLockDialog() {
  lockDlgOpen.value = true
  triggerLockCycle()
}

function closeLockDialog() {
  if (lockBusy.value) return
  clearLockTimer()
  lockDlgOpen.value = false
}

function saveBasicDialog() {
  basicDlgOpen.value = false
  toast(`已保存任务：${basicTaskTitle.value || '未命名任务'}`, 'success')
}

// Nested + Popover coordination demo
const nestOuterOpen = ref(false)
const nestInnerOpen = ref(false)
const nestAssignee = ref('linran')
const nestDueDate = ref('2026-06-18')
const assigneeOptions = [
  { value: 'linran', label: '林然', sub: '项目负责人' },
  { value: 'chenmo', label: '陈默', sub: '前端架构' },
  { value: 'suhe', label: '苏禾', sub: '交互设计' },
  { value: 'zhouyu', label: '周屿', sub: '质量保障' },
]

function saveNestedConfig() {
  const who = assigneeOptions.find((o) => o.value === nestAssignee.value)?.label || nestAssignee.value
  nestInnerOpen.value = false
  nestOuterOpen.value = false
  toast(`已更新排期：${who} · ${nestDueDate.value || '未设置日期'}`, 'success')
}

const m3DialogCode = `<M3Dialog v-if="open" title="新建迭代任务" width="480px" :closable="!saving" @close="open = false">
  <div class="doc-col">
    <label class="m3-field">
      <span class="m3-label">负责人</span>
      <M3Select v-model="assignee" :options="assigneeOptions" />
    </label>
    <label class="m3-field">
      <span class="m3-label">交付日期</span>
      <M3DatePicker v-model="dueDate" clearable />
    </label>
  </div>
  <template #foot>
    <button type="button" class="m3-btn outlined" :disabled="saving" @click="open = false">取消</button>
    <button type="button" class="m3-btn filled" :disabled="saving" @click="save">保存</button>
  </template>
</M3Dialog>`

const m3DialogPropsRows = [
  { name: 'title', type: 'string', default: "''", desc: '对话框标题，同时用作 role="dialog" 的 aria-label。' },
  { name: 'width', type: 'string', default: "'520px'", desc: '弹窗最大宽度（max-width）。' },
  { name: 'closable', type: 'boolean', default: 'true', desc: '为 false 时隐藏关闭按钮并禁止 Esc 与遮罩点击关闭（适合提交锁态）。' },
  { name: 'mobileSheet', type: 'boolean', default: 'true', desc: '移动端（≤640px）自动转为底部抽屉形态并适配安全区。' },
]

const m3DialogEventsRows = [
  { name: 'close', params: '()', desc: '点击关闭按钮、遮罩或按 Esc 时触发（仅 closable=true 时生效）。' },
]

const m3DialogSlotsRows = [
  { name: 'default', desc: '对话框可滚动主体区域。' },
  { name: 'title', desc: '自定义标题栏内容，替代默认 title 文案。' },
  { name: 'foot', desc: '底部固定操作区，自动右对齐排列按钮。' },
]

// ---------------------------------------------------------------------------
// 2. SideSheet Demo State
// ---------------------------------------------------------------------------
const sheetOpen = ref(false)
const sheetWidth = ref('440px')
const sheetForm = ref({
  name: '项目 Alpha',
  repo: 'acme/web-app',
  note: '请尝试用鼠标选中这段文字并向左拖出抽屉边界至遮罩区域松开，验证 v-backdrop-close 防误关机制。',
})

function openSheet(width) {
  sheetWidth.value = width
  sheetOpen.value = true
}

function saveSheet() {
  sheetOpen.value = false
  toast(`已保存抽屉表单（${sheetForm.value.name}）`, 'success')
}

const sideSheetCode = `<SideSheet v-if="sheetOpen" title="编辑项目详情" width="560px" @close="sheetOpen = false">
  <div class="doc-col">
    <label class="m3-field">
      <span class="m3-label">项目名称</span>
      <input v-model="form.name" type="text" class="m3-input" />
    </label>
  </div>
  <template #foot>
    <button type="button" class="m3-btn outlined" @click="sheetOpen = false">取消</button>
    <button type="button" class="m3-btn filled" @click="save">保存修改</button>
  </template>
</SideSheet>`

const sideSheetPropsRows = [
  { name: 'title', type: 'string', default: "''", desc: '抽屉头部标题与 aria-label。' },
  { name: 'width', type: 'string', default: "'440px'", desc: '桌面端抽屉宽度（自动以 min(width, 100%) 钳制）。' },
]

const sideSheetEventsRows = [
  { name: 'close', params: '()', desc: '点击关闭按钮、有效遮罩点击或按 Esc 时触发，关闭后自动恢复原焦点。' },
]

const sideSheetSlotsRows = [
  { name: 'default', desc: '抽屉内部可滚动主体内容。' },
  { name: 'title', desc: '自定义头部标题内容。' },
  { name: 'foot', desc: '底部操作栏，未传时不渲染页脚容器。' },
]

// ---------------------------------------------------------------------------
// 3. ConfirmDialog & ToastStack Demo State
// ---------------------------------------------------------------------------
const dialogResult = ref('尚未触发确认或输入弹窗')
const stickyToastId = ref(null)

async function runStandardConfirm() {
  const ok = await confirmDialog({
    title: '发布版本 v2.4',
    message: '确认将当前构建产物发布至预发环境？发布期间不影响线上只读访问。',
    confirmText: '立即发布',
    cancelText: '暂不发布',
  })
  dialogResult.value = `confirmDialog（标准）→ ${JSON.stringify(ok)}`
  if (ok) toast('已开始发布流程', 'success')
}

async function runDangerConfirm() {
  const ok = await confirmDialog({
    title: '删除历史快照',
    message: '删除后无法恢复，关联的 3 份中间构建记录将一并清理。',
    confirmText: '确认删除',
    danger: true,
  })
  dialogResult.value = `confirmDialog（危险）→ ${JSON.stringify(ok)}`
  if (ok) toast('历史快照已删除', 'info')
}

async function runSinglePrompt() {
  const val = await promptDialog({
    title: '重命名项目',
    message: '请输入新的项目显示名称（必填，按 Enter 快速提交）：',
    defaultValue: '项目 Alpha',
    placeholder: '例如：项目 Beta',
    confirmText: '保存名称',
    required: true,
    maxLength: 40,
  })
  dialogResult.value = `promptDialog（单行必填）→ ${JSON.stringify(val)}`
  if (val !== null) toast(`项目已重命名为「${val}」`, 'success')
}

async function runMultilinePrompt() {
  const val = await promptDialog({
    title: '补充变更说明',
    message: '输入本次里程碑更新摘要，将随动态通知发送给团队成员：',
    placeholder: '支持多行输入，最多 200 字…',
    confirmText: '提交说明',
    multiline: true,
    maxLength: 200,
  })
  dialogResult.value = `promptDialog（多行备注）→ ${JSON.stringify(val)}`
  if (val !== null) toast('已记录变更说明', 'success')
}

function showInfoToast() {
  toast('已同步 12 条最新工作动态', 'info')
}

function showSuccessToast() {
  toast('项目配置已保存至工作区', 'success')
}

function showErrorToast() {
  toast('远端服务响应超时，请稍后重试', 'error')
}

function showActionToast() {
  toast('已将「项目 Alpha」移入归档列表', {
    type: 'info',
    duration: 6000,
    action: {
      label: '撤销',
      run: () => toast('已撤销归档，项目恢复活跃状态', 'success'),
    },
  })
}

function showStickyToast() {
  if (stickyToastId.value !== null) dismissToast(stickyToastId.value)
  stickyToastId.value = toast('常驻同步提示（duration: 0），可手动关闭', {
    type: 'info',
    duration: 0,
    action: {
      label: '知道了',
      run: () => {
        stickyToastId.value = null
      },
    },
  })
}

function closeStickyToast() {
  if (stickyToastId.value === null) return
  dismissToast(stickyToastId.value)
  stickyToastId.value = null
}

const confirmToastCode = `// 1. 在应用根组件挂载一次 <ConfirmDialog /> 与 <ToastStack />
// 2. 在任意模块按需调用：
const ok = await confirmDialog({
  title: '删除历史快照',
  message: '删除后不可恢复，是否继续？',
  confirmText: '确认删除',
  danger: true,
})

const reason = await promptDialog({
  title: '补充变更说明',
  placeholder: '请输入原因…',
  multiline: true,
  required: true,
})

const id = toast('已归档「项目 Alpha」', {
  type: 'info',
  duration: 6000,
  action: { label: '撤销', run: () => restoreProject() },
})
dismissToast(id)`

const confirmToastFnRows = [
  {
    name: 'confirmDialog',
    signature: '(options: string | ConfirmOptions) => Promise<boolean>',
    desc: '打开异步确认弹窗；options 支持 title、message、confirmText、cancelText、danger。取消或 Esc 返回 false。',
  },
  {
    name: 'promptDialog',
    signature: '(options: string | PromptOptions, defaultValue?) => Promise<string | null>',
    desc: '打开异步输入弹窗；额外支持 defaultValue、placeholder、multiline、required、maxLength。取消返回 null。',
  },
  {
    name: 'toast',
    signature: '(message: string, typeOrOptions?: ToastType | ToastOptions, duration = 3200) => number',
    desc: '推入一条全局轻提示并返回自增 id；type 支持 info / success / error，duration=0 表示不自动消失，action={ label, run } 渲染撤销动作条。',
  },
  {
    name: 'dismissToast',
    signature: '(id: number) => void',
    desc: '按返回 id 立即关闭指定提示并清理内部定时器（同时导出别名 dismiss）。',
  },
  {
    name: 'ConfirmDialog / ToastStack',
    signature: '根组件无 Props 挂载',
    desc: '在应用根节点各挂载一次即可响应全局队列；ConfirmDialog 使用原生 <dialog> Top-Layer 避开层级遮挡。',
  },
]

// ---------------------------------------------------------------------------
// 4. CommandPalette Demo State
// ---------------------------------------------------------------------------
const demoPaletteOpen = ref(false)
const demoPaletteLast = ref('尚未执行命令')

const demoPaletteItems = [
  { id: 'pg-overview', label: '工作概览', subtitle: '查看本周交付节奏与重点事项', group: '页面', icon: 'dashboard', keywords: 'overview home 首页 大盘' },
  { id: 'pg-projects', label: '全部项目', subtitle: '按阶段与负责人检索项目清单', group: '页面', icon: 'folder_open', keywords: 'projects list 清单' },
  { id: 'pg-members', label: '团队成员', subtitle: '查看成员角色与协作分工', group: '页面', icon: 'group', keywords: 'members team 通讯录' },
  { id: 'pg-settings', label: '工作区设置', subtitle: '同步策略、通知规则与安全配置', group: '页面', icon: 'settings', keywords: 'settings config 配置' },
  { id: 'pj-alpha', label: '项目 Alpha', subtitle: 'acme/web-app · 负责人 林然', group: '项目', icon: 'workspaces', badge: '进行中', keywords: 'alpha web frontend' },
  { id: 'pj-beta', label: '项目 Beta', subtitle: 'acme/mobile-kit · 负责人 陈默', group: '项目', icon: 'workspaces', badge: '评审中', keywords: 'beta mobile ios android' },
  { id: 'pj-gamma', label: '项目 Gamma', subtitle: 'acme/design-tokens · 负责人 苏禾', group: '项目', icon: 'workspaces', badge: '维护中', keywords: 'gamma tokens theme' },
  { id: 'pj-delta', label: '项目 Delta', subtitle: 'acme/cli-runner · 负责人 周屿', group: '项目', icon: 'workspaces', badge: '规划中', keywords: 'delta cli tool' },
  { id: 'act-create', label: '新建项目', subtitle: '创建空白工作区并初始化默认阶段', group: '操作', icon: 'add', badge: '快捷操作', keywords: 'new create project' },
  { id: 'act-export', label: '导出月度报表', subtitle: '生成 CSV 与 Markdown 汇总文档', group: '操作', icon: 'download', keywords: 'export report csv' },
  { id: 'act-sync', label: '同步代码仓库', subtitle: '立即拉取最新提交与发布标签', group: '操作', icon: 'sync', keywords: 'git repo pull refresh' },
  { id: 'act-docs', label: '查看开放接口说明', subtitle: '在新标签页查阅 REST 协议文档', group: '操作', icon: 'menu_book', external: true, keywords: 'api docs open' },
]

function onDemoPaletteSelect(item) {
  demoPaletteLast.value = `[${item.group}] ${item.label}`
  toast(`执行命令：${item.label}`, 'success')
}

const commandPaletteCode = `<CommandPalette
  v-model:open="paletteOpen"
  :items="[
    { id: 'pj-alpha', label: '项目 Alpha', subtitle: 'acme/web-app', group: '项目', icon: 'workspaces', badge: '进行中' },
    { id: 'act-create', label: '新建项目', group: '操作', icon: 'add', action: () => openCreate() },
  ]"
  placeholder="搜索项目、页面或快捷操作…"
  @select="onSelectCommand"
/>`

const commandPalettePropsRows = [
  { name: 'open', type: 'boolean | undefined', default: 'undefined', desc: '受控显隐状态（v-model:open）；未传时由组件内部管理。' },
  { name: 'items', type: 'CommandItem[]', default: '[]', desc: '命令集合：{ id, label, subtitle?, group?, icon?, keywords?, badge?, external?, action? }。' },
  { name: 'placeholder', type: 'string', default: "'搜索项目、页面或切换平台…'", desc: '搜索输入框占位提示。' },
  { name: 'emptyText', type: 'string', default: "'未找到匹配结果'", desc: '无匹配命令时显示的空态文案。' },
  { name: 'shortcut', type: 'boolean', default: 'true', desc: '是否注册全局 Cmd/Ctrl+K 快捷键开关（同页存在多个实例时建议仅全局实例开启）。' },
]

const commandPaletteEventsRows = [
  { name: 'update:open', params: '(open: boolean)', desc: '打开或关闭面板时触发。' },
  { name: 'select', params: '(item: CommandItem)', desc: '点击或按回车选中命令后触发（若 item.action 存在会同步执行）。' },
  { name: 'close', params: '()', desc: '面板关闭时触发。组件同时 expose open() 与 close() 方法。' },
]

const commandPaletteFnRows = [
  { name: 'filterCommandItems', signature: '(items, query, { limit = 50 }) => CommandItem[]', desc: '多词 AND 过滤并按「精确匹配(120) > 前缀(80) > 标题包含(50) > 副标题/关键词(25) > 其他(10)」排序。' },
  { name: 'groupCommandItems', signature: '(items) => Array<{ name, items }>', desc: '按原序聚合相同 group 名称的命令，便于渲染分组标题。' },
]

// ---------------------------------------------------------------------------
// 5. PlatformSwitcherDialog Demo State
// ---------------------------------------------------------------------------
const psOpen = ref(false)
const psCurrent = ref('workspace')
const psCustomIcon = ref(false)
const psLastPick = ref('示例工作台')

const psPlatforms = [
  {
    key: 'workspace',
    name: '示例工作台',
    desc: '项目总览、日程排期与跨团队动态汇总',
    logo: 'grid',
    color: '#10b981',
    shortCode: 'W',
  },
  {
    key: 'studio',
    name: '研发协作台',
    desc: '研发阶段管理、任务看板、批注评审与发布记录',
    logo: 'pad',
    color: '#4f46e5',
    shortCode: 'R',
  },
  {
    key: 'analytics',
    name: '数据洞察中心',
    desc: '核心业务指标、趋势报表与异常告警追踪',
    logo: 'egg',
    color: '#d97706',
    shortCode: 'D',
  },
  {
    key: 'billing',
    name: '财务结算台',
    desc: '合同归档、结算单审核与电子签章流转',
    icon: 'lock',
    disabled: true,
    statusLabel: '未开通',
    shortCode: 'B',
  },
]

const psAccountItem = {
  key: 'account',
  name: '个人账号中心',
  desc: '个人资料、安全凭据与全局通知设置',
  icon: 'manage_accounts',
  url: '#/platform-switcher',
  external: false,
  appendReturnTo: false,
}

const psCurrentName = computed(
  () => psPlatforms.find((p) => p.key === psCurrent.value)?.name || psCurrent.value,
)

function onPsSelect(item) {
  psLastPick.value = item.name
  if (item.key !== 'account') {
    psCurrent.value = item.key
    toast(`已切换至「${item.name}」`, 'success')
  } else {
    toast(`已选择独立入口：${item.name}`, 'info')
  }
}

const platformSwitcherCode = `<PlatformSwitcherDialog
  v-if="open"
  :platforms="[
    { key: 'workspace', name: '示例工作台', desc: '项目总览与动态', logo: 'grid' },
    { key: 'studio', name: '研发协作台', desc: '任务看板与发布', logo: 'pad' },
    { key: 'analytics', name: '数据洞察中心', desc: '指标看板与报表', logo: 'egg' },
    { key: 'billing', name: '财务结算台', desc: '账单与审批', icon: 'lock', disabled: true, statusLabel: '未开通' },
  ]"
  :current="currentKey"
  :account-item="{
    key: 'account',
    name: '个人账号中心',
    desc: '资料、安全凭据与通知设置',
    icon: 'manage_accounts',
    url: '/account',
  }"
  title="切换工作空间"
  subtitle="选择要前往的协作应用"
  footnote="按 Esc 快速关闭"
  @select="onSelect"
  @close="open = false"
>
  <template #icon="{ item, active }">
    <span class="custom-badge" :class="{ active }">{{ item.shortCode }}</span>
  </template>
</PlatformSwitcherDialog>`

const platformSwitcherPropsRows = [
  { name: 'platforms', type: 'PlatformItem[]', default: '必填', desc: '应用列表：{ key, name, desc?, url?, color?, icon?, logo?, external?, disabled?, statusLabel? }。' },
  { name: 'current', type: 'string', default: "''", desc: '当前所在平台 key，匹配项显示 currentBadge 与勾选态。' },
  { name: 'title', type: 'string', default: "'切换平台'", desc: '弹窗主标题。' },
  { name: 'subtitle', type: 'string', default: "''", desc: '标题下方副标题说明。' },
  { name: 'footnote', type: 'string', default: "''", desc: '底部说明栏文案（右侧自带 Esc 键盘提示）。' },
  { name: 'currentBadge', type: 'string', default: "'当前'", desc: '当前激活应用旁的胶囊文案。' },
  { name: 'openInNewTab', type: 'boolean', default: 'false', desc: '跳转含 url 的应用时是否默认在新标签页打开（可被单项 external 覆写）。' },
  { name: 'accountItem', type: 'PlatformItem | null', default: 'null', desc: '分割线下方的独立账号中心入口（需包含有效 url 才会渲染，支持 appendReturnTo）。' },
]

const platformSwitcherEventsRows = [
  { name: 'select', params: '(item: PlatformItem)', desc: '点击任意未禁用的平台卡片或 accountItem 时触发。' },
  { name: 'close', params: '()', desc: '点击关闭按钮、遮罩、按 Esc 或完成选择后触发。' },
]

const platformSwitcherSlotsRows = [
  { name: 'icon', desc: '自定义平台图标区域，作用域参数 { item, active }。' },
  { name: 'meta', desc: '自定义平台名称、徽章与描述区域，作用域参数 { item, active }。' },
]

// ---------------------------------------------------------------------------
// 6. InlineBanner Demo State
// ---------------------------------------------------------------------------
const inlineBannerCode = `<InlineBanner
  tone="info"
  title="新版本同步策略已启用"
  description="所有已绑定的代码仓库将按 15 分钟间隔增量同步提交记录。"
>
  <template #actions>
    <button type="button" class="m3-btn outlined sm">查看配置</button>
  </template>
</InlineBanner>

<InlineBanner
  tone="warning"
  compact
  icon="sync"
  title="当前草稿尚未发布"
  description="仍有 2 项配置修改保存在本地。"
>
  <template #actions>
    <button type="button" class="m3-btn tonal sm">立即发布</button>
  </template>
</InlineBanner>`

const inlineBannerPropsRows = [
  { name: 'tone', type: "'info' | 'success' | 'warning' | 'error'", default: "'info'", desc: '语义色调，自动匹配背景、描边与默认状态图标。' },
  { name: 'icon', type: 'string | undefined', default: 'undefined', desc: '自定义 Material Symbols 图标名；传空字符串 "" 可隐藏图标。' },
  { name: 'title', type: 'string', default: "''", desc: '加粗标题文案。' },
  { name: 'description', type: 'string', default: "''", desc: '辅助说明段落。' },
  { name: 'compact', type: 'boolean', default: 'false', desc: '紧凑模式：垂直居中对齐并收紧内边距，适合列表顶部单行提醒。' },
  { name: 'role', type: 'string', default: "''", desc: '覆写 ARIA role；留空时 error 自动为 "alert"，其余为 "status"。' },
]

const inlineBannerSlotsRows = [
  { name: 'default', desc: '位于 description 下方的自定义扩展内容区域。' },
  { name: 'actions', desc: '右侧操作按钮插槽，移动端（≤640px）自动换至底部右对齐。' },
]

// ---------------------------------------------------------------------------
// 7. ConflictResolver Demo State
// ---------------------------------------------------------------------------
function makeInitialDraft() {
  return {
    projectName: '项目 Alpha（夏季迭代）',
    repoSlug: 'acme/web-app-v2',
  }
}

function makeInitialConflicts() {
  return [
    {
      key: 'projectName',
      label: '项目名称',
      serverValue: '项目 Alpha · 正式版',
      draftValue: '项目 Alpha（夏季迭代）',
    },
    {
      key: 'repoSlug',
      label: '关联代码仓库',
      serverValue: 'acme/web-app',
      draftValue: 'acme/web-app-v2',
      mono: true,
    },
  ]
}

const conflictDraft = ref(makeInitialDraft())
const conflictItems = ref(makeInitialConflicts())
const conflictLogs = ref([])

function onResolveConflict(key, choice) {
  const target = conflictItems.value.find((item) => item.key === key)
  if (!target) return
  if (choice === 'server') {
    conflictDraft.value[key] = target.serverValue
    conflictLogs.value.unshift(`「${target.label}」采用了服务端新值：${target.serverValue}`)
    toast(`已采用「${target.label}」服务端新值`, 'info')
  } else {
    conflictDraft.value[key] = target.draftValue
    conflictLogs.value.unshift(`「${target.label}」保留了本地修改：${target.draftValue}`)
    toast(`已保留「${target.label}」本地草稿`, 'success')
  }
  conflictItems.value = conflictItems.value.filter((item) => item.key !== key)
}

function resetConflicts() {
  conflictDraft.value = makeInitialDraft()
  conflictItems.value = makeInitialConflicts()
  conflictLogs.value = []
  toast('已重置 2 项并发冲突示例', 'info')
}

const conflictResolverCode = `<ConflictResolver
  :items="conflicts"
  @resolve="(key, choice) => resolveField(key, choice)"
/>

// items 示例：
const conflicts = [
  {
    key: 'projectName',
    label: '项目名称',
    serverValue: '项目 Alpha · 正式版',
    draftValue: '项目 Alpha（夏季迭代）',
  },
  {
    key: 'repoSlug',
    label: '关联代码仓库',
    serverValue: 'acme/web-app',
    draftValue: 'acme/web-app-v2',
    mono: true,
  },
]`

const conflictResolverPropsRows = [
  { name: 'items', type: 'ConflictItem[]', default: '必填', desc: '冲突项数组：{ key, label?, serverValue, draftValue, mono? }；为空数组时组件不渲染。' },
  { name: 'title', type: 'string', default: "'以下字段在编辑期间收到了远端更新，请选择后再保存'", desc: '面板顶部冲突告警标题。' },
  { name: 'serverLabel', type: 'string', default: "'服务端最新值'", desc: '左列远端值小标题。' },
  { name: 'draftLabel', type: 'string', default: "'你的草稿'", desc: '右列本地草稿小标题。' },
  { name: 'acceptServerText', type: 'string', default: "'采用新值'", desc: '采用远端新值按钮文案。' },
  { name: 'keepDraftText', type: 'string', default: "'保留我的修改'", desc: '保留本地草稿按钮文案。' },
  { name: 'mono', type: 'boolean', default: 'false', desc: '全局开启等宽字体展示值（也可在单项上通过 item.mono 单独控制）。' },
]

const conflictResolverEventsRows = [
  { name: 'resolve', params: "(key: string, choice: 'server' | 'local')", desc: '用户对某冲突字段做出「采用新值 (server)」或「保留我的修改 (local)」决策时触发。' },
]

// Clean up open local overlays & timers if route changes or component unmounts
watch(
  () => props.section,
  () => {
    clearLockTimer()
    basicDlgOpen.value = false
    lockDlgOpen.value = false
    lockBusy.value = false
    nestInnerOpen.value = false
    nestOuterOpen.value = false
    sheetOpen.value = false
    demoPaletteOpen.value = false
    psOpen.value = false
  },
)

onBeforeUnmount(() => {
  clearLockTimer()
  closeStickyToast()
})
</script>

<template>
  <!-- 1. M3Dialog -->
  <template v-if="section === 'm3-dialog'">
    <DemoBlock
      title="标准模态框与不可关闭锁态"
      description="内置 pushModal 焦点圈禁、关闭后回焦至触发按钮以及移动端自动底部抽屉；设置 :closable='false' 可在异步提交时锁定关闭操作。"
      :code="m3DialogCode"
    >
      <div class="doc-row">
        <button type="button" class="m3-btn filled" @click="basicDlgOpen = true">
          <span class="ms sm" aria-hidden="true">web_asset</span>
          <span>打开表单弹窗</span>
        </button>
        <button type="button" class="m3-btn outlined" @click="openLockDialog">
          <span class="ms sm" aria-hidden="true">lock</span>
          <span>打开提交锁态弹窗（1.5s 解锁）</span>
        </button>
      </div>

      <M3Dialog v-if="basicDlgOpen" title="新建迭代任务" width="480px" @close="basicDlgOpen = false">
        <div class="doc-col">
          <label class="m3-field">
            <span class="m3-label">任务标题</span>
            <input v-model="basicTaskTitle" type="text" class="m3-input" placeholder="请输入任务标题" />
          </label>
          <label class="m3-field">
            <span class="m3-label">任务备注</span>
            <textarea v-model="basicTaskNote" class="m3-textarea" rows="3" />
          </label>
        </div>
        <template #foot>
          <button type="button" class="m3-btn outlined" @click="basicDlgOpen = false">取消</button>
          <button type="button" class="m3-btn filled" @click="saveBasicDialog">保存任务</button>
        </template>
      </M3Dialog>

      <M3Dialog
        v-if="lockDlgOpen"
        title="正在同步远端数据"
        width="420px"
        :closable="!lockBusy"
        @close="closeLockDialog"
      >
        <div class="doc-col">
          <InlineBanner
            :tone="lockBusy ? 'warning' : 'success'"
            compact
            :title="lockBusy ? '提交锁定中（closable = false）' : '同步已完成，弹窗已恢复可关闭'"
            :description="lockBusy ? '此刻点击遮罩、按 Esc 均不会误关弹窗，1.5 秒后自动解锁。' : '现在可以按 Esc、点遮罩或点击下方按钮关闭。'"
          />
        </div>
        <template #foot>
          <button type="button" class="m3-btn outlined sm" :disabled="lockBusy" @click="triggerLockCycle">
            再次锁定 1.5s
          </button>
          <button type="button" class="m3-btn filled sm" :disabled="lockBusy" @click="closeLockDialog">
            完成并关闭
          </button>
        </template>
      </M3Dialog>
    </DemoBlock>

    <DemoBlock
      title="焦点圈禁、Top-Layer 浮层与嵌套弹窗 LIFO 栈"
      description="在弹窗内打开 M3Select 或 M3DatePicker 后按 Esc，仅收起浮层而不会误关父弹窗；再打开第二层弹窗时按 Esc 按后进先出逐层关闭并逐级回焦。"
    >
      <div class="doc-col">
        <div class="doc-row">
          <button type="button" class="m3-btn tonal" @click="nestOuterOpen = true">
            <span class="ms sm" aria-hidden="true">layers</span>
            <span>打开含下拉与嵌套弹窗的对话框</span>
          </button>
          <span class="doc-state-pill">
            当前配置：{{ assigneeOptions.find((o) => o.value === nestAssignee)?.label }} · {{ nestDueDate || '未选日期' }}
          </span>
        </div>
      </div>

      <M3Dialog
        v-if="nestOuterOpen"
        title="排期与负责人配置（第一层）"
        width="520px"
        @close="nestOuterOpen = false"
      >
        <div class="doc-col">
          <InlineBanner
            tone="info"
            compact
            title="键盘交互测试建议"
            description="展开下拉或月历后按 Esc 仅关闭浮层；按 Tab / Shift+Tab 焦点将循环圈禁在当前弹窗内。"
          />

          <div class="doc-grid-2">
            <label class="m3-field">
              <span class="m3-label">负责人（M3Select）</span>
              <M3Select v-model="nestAssignee" :options="assigneeOptions" aria-label="选择负责人" />
            </label>
            <label class="m3-field">
              <span class="m3-label">交付日期（M3DatePicker）</span>
              <M3DatePicker v-model="nestDueDate" clearable aria-label="选择交付日期" />
            </label>
          </div>

          <div class="nest-box">
            <span class="doc-note">继续打开第二层嵌套对话框，验证 Esc 按 LIFO 顺序先关内层并把焦点退回本按钮：</span>
            <button type="button" class="m3-btn outlined sm" @click="nestInnerOpen = true">
              <span class="ms sm" aria-hidden="true">layers</span>
              <span>打开第二层嵌套弹窗</span>
            </button>
          </div>
        </div>

        <template #foot>
          <button type="button" class="m3-btn outlined" @click="nestOuterOpen = false">取消</button>
          <button type="button" class="m3-btn filled" @click="saveNestedConfig">保存配置</button>
        </template>
      </M3Dialog>

      <M3Dialog
        v-if="nestInnerOpen"
        title="第二层嵌套弹窗"
        width="380px"
        @close="nestInnerOpen = false"
      >
        <p class="doc-note">
          当前处于第二层模态栈顶。现在按 <kbd class="doc-kbd">Esc</kbd> 只会关闭本弹窗，第一层配置弹窗将保持打开并自动恢复焦点。
        </p>
        <template #foot>
          <button type="button" class="m3-btn filled sm" @click="nestInnerOpen = false">关闭内层</button>
        </template>
      </M3Dialog>
    </DemoBlock>

    <ApiTable title="M3Dialog Props" kind="props" :rows="m3DialogPropsRows" />
    <ApiTable title="M3Dialog Events" kind="events" :rows="m3DialogEventsRows" />
    <ApiTable title="M3Dialog Slots" kind="slots" :rows="m3DialogSlotsRows" />
  </template>

  <!-- 2. SideSheet -->
  <template v-else-if="section === 'side-sheet'">
    <DemoBlock
      title="SideSheet 右侧滑出抽屉"
      description="支持自定义宽度、v-backdrop-close 防拖选文字误关、Esc 关闭、滚动锁定与关闭后焦点恢复。"
      :code="sideSheetCode"
    >
      <div class="doc-row">
        <button type="button" class="m3-btn filled" @click="openSheet('440px')">
          <span class="ms sm" aria-hidden="true">dock_to_left</span>
          <span>打开标准抽屉（440px）</span>
        </button>
        <button type="button" class="m3-btn outlined" @click="openSheet('560px')">
          <span class="ms sm" aria-hidden="true">dock_to_left</span>
          <span>打开宽抽屉（560px）</span>
        </button>
      </div>

      <SideSheet
        v-if="sheetOpen"
        :title="`编辑项目属性（${sheetWidth}）`"
        :width="sheetWidth"
        @close="sheetOpen = false"
      >
        <div class="doc-col">
          <InlineBanner
            tone="info"
            compact
            title="拖选防误关验证"
            description="在下方输入框中按住鼠标拖选文字并移出至左侧遮罩松开，抽屉不会意外关闭。"
          />

          <label class="m3-field">
            <span class="m3-label">项目名称</span>
            <input v-model="sheetForm.name" type="text" class="m3-input" />
          </label>

          <label class="m3-field">
            <span class="m3-label">代码仓库</span>
            <input v-model="sheetForm.repo" type="text" class="m3-input mono" />
          </label>

          <label class="m3-field">
            <span class="m3-label">项目说明</span>
            <textarea v-model="sheetForm.note" class="m3-textarea" rows="4" />
          </label>
        </div>

        <template #foot>
          <button type="button" class="m3-btn outlined" @click="sheetOpen = false">取消</button>
          <button type="button" class="m3-btn filled" @click="saveSheet">保存修改</button>
        </template>
      </SideSheet>
    </DemoBlock>

    <ApiTable title="SideSheet Props" kind="props" :rows="sideSheetPropsRows" />
    <ApiTable title="SideSheet Events" kind="events" :rows="sideSheetEventsRows" />
    <ApiTable title="SideSheet Slots" kind="slots" :rows="sideSheetSlotsRows" />
  </template>

  <!-- 3. ConfirmDialog & ToastStack -->
  <template v-else-if="section === 'confirm-toast'">
    <DemoBlock
      title="confirmDialog 与 promptDialog 异步弹窗"
      description="彻底替代浏览器原生弹窗，基于原生 <dialog> Top-Layer 渲染并返回 Promise，支持危险强调、必填校验与多行文本输入。"
      :code="confirmToastCode"
    >
      <div class="doc-col">
        <div class="doc-row">
          <button type="button" class="m3-btn filled sm" @click="runStandardConfirm">标准确认</button>
          <button type="button" class="m3-btn danger sm" @click="runDangerConfirm">危险删除确认</button>
          <button type="button" class="m3-btn outlined sm" @click="runSinglePrompt">单行必填输入</button>
          <button type="button" class="m3-btn outlined sm" @click="runMultilinePrompt">多行备注输入</button>
        </div>

        <div class="doc-row">
          <span class="doc-state-pill">Promise 返回值：{{ dialogResult }}</span>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="ToastStack 全局轻提示队列"
      description="底部居中平滑堆叠展示，支持 info / success / error 三种语义、可点击撤销动作条以及手动按 id 关闭。"
    >
      <div class="doc-row">
        <button type="button" class="m3-btn outlined sm" @click="showInfoToast">
          <span class="ms sm" aria-hidden="true">info</span>
          <span>info 提示</span>
        </button>
        <button type="button" class="m3-btn outlined sm" @click="showSuccessToast">
          <span class="ms sm" aria-hidden="true">check_circle</span>
          <span>success 提示</span>
        </button>
        <button type="button" class="m3-btn outlined sm" @click="showErrorToast">
          <span class="ms sm" aria-hidden="true">error</span>
          <span>error 提示</span>
        </button>
        <button type="button" class="m3-btn tonal sm" @click="showActionToast">
          <span>带撤销动作条</span>
        </button>
        <button type="button" class="m3-btn outlined sm" @click="showStickyToast">
          <span>常驻提示 (duration=0)</span>
        </button>
        <button
          v-if="stickyToastId !== null"
          type="button"
          class="m3-btn danger sm"
          @click="closeStickyToast"
        >
          关闭常驻提示 (#{{ stickyToastId }})
        </button>
      </div>
    </DemoBlock>

    <ApiTable title="ConfirmDialog & ToastStack 导出函数与组件" kind="functions" :rows="confirmToastFnRows" />
  </template>

  <!-- 4. CommandPalette -->
  <template v-else-if="section === 'command-palette'">
    <DemoBlock
      title="CommandPalette 快捷命令面板"
      description="内置多词过滤、前缀优先打分与分组展示，完整支持 ↑ / ↓ / Enter / Esc 键盘操作。"
      :code="commandPaletteCode"
    >
      <div class="doc-col">
        <div class="doc-row">
          <button type="button" class="m3-btn filled" @click="demoPaletteOpen = true">
            <span class="ms sm" aria-hidden="true">search</span>
            <span>打开示例命令面板（12 条分组命令）</span>
          </button>
          <button type="button" class="m3-btn outlined" @click="emit('open-palette')">
            <span>触发顶栏全站文档搜索</span>
            <kbd class="doc-kbd">⌘K</kbd>
          </button>
        </div>

        <div class="doc-row">
          <span class="doc-state-pill">最近执行：{{ demoPaletteLast }}</span>
        </div>

        <p class="doc-note">
          示例面板关闭了全局快捷键（<code class="mono">:shortcut="false"</code>）以避免与文档站顶栏的全局搜索冲突；输入「项目」「alpha」「新建」可体验前缀匹配优先排序。
        </p>
      </div>

      <CommandPalette
        v-model:open="demoPaletteOpen"
        :items="demoPaletteItems"
        :shortcut="false"
        placeholder="输入关键词试试前缀优先，如「项目」「alpha」「新建」…"
        empty-text="没有找到匹配的示例命令"
        @select="onDemoPaletteSelect"
      />
    </DemoBlock>

    <ApiTable title="CommandPalette Props" kind="props" :rows="commandPalettePropsRows" />
    <ApiTable title="CommandPalette Events" kind="events" :rows="commandPaletteEventsRows" />
    <ApiTable title="配套纯函数" kind="functions" :rows="commandPaletteFnRows" />
  </template>

  <!-- 5. PlatformSwitcherDialog -->
  <template v-else-if="section === 'platform-switcher'">
    <DemoBlock
      title="PlatformSwitcherDialog 多应用切换弹窗"
      description="纯配置化渲染多个业务入口、未开通置灰项、独立账号中心分区，并支持通过 #icon / #meta 插槽定制呈现。"
      :code="platformSwitcherCode"
    >
      <template #controls>
        <M3Switch v-model="psCustomIcon" size="sm" label="启用 #icon 自定义插槽" />
      </template>

      <div class="doc-col">
        <div class="doc-row">
          <button type="button" class="m3-btn filled" @click="psOpen = true">
            <span class="ms sm" aria-hidden="true">apps</span>
            <span>打开平台切换弹窗</span>
          </button>
          <span class="doc-state-pill">当前应用：{{ psCurrentName }}</span>
          <span class="doc-state-pill">最近点击：{{ psLastPick }}</span>
        </div>
      </div>

      <PlatformSwitcherDialog
        v-if="psOpen"
        :platforms="psPlatforms"
        :current="psCurrent"
        :account-item="psAccountItem"
        title="切换工作空间"
        subtitle="选择已开通的协作应用；未开通应用自动置灰锁定"
        footnote="点击任意已开通应用即可在本页模拟切换"
        @select="onPsSelect"
        @close="psOpen = false"
      >
        <template v-if="psCustomIcon" #icon="{ item, active }">
          <span
            class="ps-custom-mono"
            :class="{ active, disabled: item.disabled }"
            :style="item.color && !item.disabled ? { '--badge-c': item.color } : undefined"
          >
            {{ item.shortCode }}
          </span>
        </template>
      </PlatformSwitcherDialog>
    </DemoBlock>

    <ApiTable title="PlatformSwitcherDialog Props" kind="props" :rows="platformSwitcherPropsRows" />
    <ApiTable title="PlatformSwitcherDialog Events" kind="events" :rows="platformSwitcherEventsRows" />
    <ApiTable title="PlatformSwitcherDialog Slots" kind="slots" :rows="platformSwitcherSlotsRows" />
  </template>

  <!-- 6. InlineBanner -->
  <template v-else-if="section === 'inline-banner'">
    <DemoBlock
      title="四种语义色调（tone）"
      description="统一替代业务页手写提示条，明暗主题均基于语义色变量自动适配，并按严重级别自动设置 ARIA role。"
      :code="inlineBannerCode"
    >
      <div class="doc-col">
        <InlineBanner
          tone="info"
          title="新版本同步策略已启用"
          description="所有已绑定的代码仓库将按 15 分钟间隔增量同步提交记录与分支状态。"
        >
          <template #actions>
            <button type="button" class="m3-btn outlined sm" @click="toast('打开同步配置详情', 'info')">查看配置</button>
          </template>
        </InlineBanner>

        <InlineBanner
          tone="success"
          title="构建与静态守卫检查全部通过"
          description="v2.4.0 产物已完成类型与边界测试校验，可随时推进至正式环境。"
        >
          <template #actions>
            <button type="button" class="m3-btn outlined sm" @click="toast('查看本次校验报告', 'success')">查看报告</button>
          </template>
        </InlineBanner>

        <InlineBanner
          tone="warning"
          title="当前分支落后主干 3 个提交"
          description="建议在发起代码评审前同步最新基线，避免合并阶段出现配置冲突。"
        >
          <template #actions>
            <button type="button" class="m3-btn tonal sm" @click="toast('已拉取最新主干变更', 'info')">同步基线</button>
          </template>
        </InlineBanner>

        <InlineBanner
          tone="error"
          title="Webhook 签名校验失败"
          description="最近一次回调因密钥不匹配被拒绝，请核对集成凭据后重试推送。"
        >
          <template #actions>
            <button type="button" class="m3-btn danger sm" @click="toast('已重新发起 Webhook 测试', 'info')">重试推送</button>
          </template>
        </InlineBanner>
      </div>
    </DemoBlock>

    <DemoBlock
      title="compact 紧凑单行模式与自定义图标"
      description="开启 compact 后收紧留白并垂直居中对齐，适合嵌入表单顶部或列表筛选栏下方。"
    >
      <div class="doc-col">
        <InlineBanner
          tone="info"
          compact
          icon="sync"
          title="数据正在后台增量同步中，当前展示为最近一次缓存快照。"
        >
          <template #actions>
            <button type="button" class="m3-btn text sm" @click="toast('已触发手动刷新', 'info')">刷新</button>
          </template>
        </InlineBanner>

        <InlineBanner
          tone="warning"
          compact
          title="有 2 项草稿更改尚未发布"
          description="刷新页面前请先保存或提交更改。"
        >
          <template #actions>
            <button type="button" class="m3-btn filled sm" @click="toast('草稿已保存', 'success')">立即保存</button>
          </template>
        </InlineBanner>
      </div>
    </DemoBlock>

    <ApiTable title="InlineBanner Props" kind="props" :rows="inlineBannerPropsRows" />
    <ApiTable title="InlineBanner Slots" kind="slots" :rows="inlineBannerSlotsRows" />
  </template>

  <!-- 7. ConflictResolver -->
  <template v-else>
    <DemoBlock
      title="乐观并发字段冲突决策交互"
      description="当保存提交遇到版本号冲突（409）时，逐字段对照「服务端最新值」与「你的草稿」，由用户逐条裁决后重新提交。"
      :code="conflictResolverCode"
    >
      <template #controls>
        <button type="button" class="m3-btn outlined sm" @click="resetConflicts">
          <span class="ms sm" aria-hidden="true">refresh</span>
          <span>重置冲突示例</span>
        </button>
      </template>

      <div class="doc-col">
        <ConflictResolver :items="conflictItems" @resolve="onResolveConflict" />

        <InlineBanner
          v-if="!conflictItems.length"
          tone="success"
          title="所有并发冲突已消解"
          description="当前本地草稿已完成逐字段合并，可直接基于最新版本号提交保存。"
        >
          <template #actions>
            <button type="button" class="m3-btn outlined sm" @click="resetConflicts">重置冲突示例</button>
          </template>
        </InlineBanner>

        <section class="m3-card draft-card">
          <div class="draft-head">
            <strong>当前本地草稿状态</strong>
            <StatusBadge
              :label="conflictItems.length ? `待解决 ${conflictItems.length} 项` : '可安全保存'"
              :tone="conflictItems.length ? 'error' : 'success'"
              size="sm"
            />
          </div>
          <div class="doc-grid-2">
            <div class="draft-kv">
              <span class="draft-k">项目名称</span>
              <span class="draft-v">{{ conflictDraft.projectName }}</span>
            </div>
            <div class="draft-kv">
              <span class="draft-k">关联代码仓库</span>
              <span class="draft-v mono">{{ conflictDraft.repoSlug }}</span>
            </div>
          </div>
          <ul v-if="conflictLogs.length" class="draft-logs">
            <li v-for="(line, i) in conflictLogs" :key="i">{{ line }}</li>
          </ul>
        </section>
      </div>
    </DemoBlock>

    <ApiTable title="ConflictResolver Props" kind="props" :rows="conflictResolverPropsRows" />
    <ApiTable title="ConflictResolver Events" kind="events" :rows="conflictResolverEventsRows" />
  </template>
</template>

<style scoped>
.nest-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 14px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
}

.ps-custom-mono {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: var(--badge-c, var(--md-sys-color-on-surface));
  background: color-mix(in srgb, var(--badge-c, var(--md-sys-color-primary)) 14%, transparent);
}

.ps-custom-mono.active {
  background: var(--badge-c, var(--md-sys-color-primary));
  color: var(--md-sys-color-on-primary);
}

.ps-custom-mono.disabled {
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface-faint);
}

.draft-card {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.draft-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 13.5px;
}

.draft-kv {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 9px 12px;
  border-radius: var(--ss-radius-sm);
  background: var(--md-sys-color-surface-container-low);
}

.draft-k {
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-variant);
}

.draft-v {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--md-sys-color-on-surface);
  overflow-wrap: anywhere;
}

.draft-logs {
  margin: 0;
  padding: 10px 0 0 18px;
  border-top: 1px solid var(--ss-line);
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
}
</style>
