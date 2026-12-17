<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  AppShell,
  AsideCard,
  BackBar,
  BootScreen,
  InlineBanner,
  M3Switch,
  PageHeader,
  PageTransition,
  SegmentedTabs,
  SettingsLayout,
  SettingsSection,
  StatusBadge,
  TwoColumnLayout,
  UnderlineTabs,
  pushModal,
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
// 1. AppShell Demo State
// ---------------------------------------------------------------------------
const shellCollapsed = ref(false)
const shellMultiCrumb = ref(true)
const shellShowPrimaryAction = ref(true)
const shellShowSearch = ref(true)
const shellActiveKey = ref('projects')
const shellFullscreen = ref(false)
const shellLocalTheme = ref(props.theme)
const shellLastEvent = ref('点击左侧菜单、面包屑或右上角操作体验完整事件流')

watch(
  () => props.theme,
  (next) => {
    shellLocalTheme.value = next
  },
)

const shellNavItems = [
  { key: 'overview', label: '工作概览', shortLabel: '概览', icon: 'dashboard' },
  { key: 'projects', label: '全部项目', shortLabel: '项目', icon: 'folder_open', badge: 6 },
  { key: 'tasks', label: '我的待办', shortLabel: '待办', icon: 'checklist', badge: 3 },
  { key: 'members', label: '团队成员', shortLabel: '成员', icon: 'group' },
  { key: 'settings', label: '工作区配置', icon: 'settings', section: 'secondary' },
  { key: 'guide', label: '帮助文档', icon: 'menu_book', section: 'secondary' },
]

const shellFooterItems = [
  { key: 'feedback', label: '提交反馈', icon: 'feedback' },
]

const shellUser = {
  name: '林然',
  roleLabel: '负责人',
  subtitle: 'linran@example.com',
}

const shellUserMenuItems = [
  { key: 'profile', label: '个人资料', icon: 'person' },
  { key: 'prefs', label: '通知偏好', icon: 'tune' },
]

const shellActiveItem = computed(
  () => shellNavItems.find((item) => item.key === shellActiveKey.value) || shellNavItems[0],
)

const shellBreadcrumbs = computed(() => {
  if (!shellMultiCrumb.value) return null
  if (shellActiveKey.value === 'projects') {
    return [
      { key: 'projects', label: '全部项目' },
      { key: 'alpha', label: '项目 Alpha' },
      { label: '版本排期' },
    ]
  }
  return [{ key: shellActiveKey.value, label: shellActiveItem.value.label }, { label: '详情视图' }]
})

let popFullscreenModal = null

function openShellFullscreen() {
  shellFullscreen.value = true
}

function closeShellFullscreen() {
  shellFullscreen.value = false
}

watch(shellFullscreen, (open) => {
  if (open) {
    popFullscreenModal?.()
    popFullscreenModal = pushModal({
      onEscape: closeShellFullscreen,
      lockScroll: true,
      restoreFocus: true,
    })
  } else {
    popFullscreenModal?.()
    popFullscreenModal = null
  }
})

function onShellNavigate(item) {
  shellActiveKey.value = item.key
  shellLastEvent.value = `navigate → ${item.label} (${item.key})`
}

function onShellGoHome() {
  shellActiveKey.value = 'overview'
  shellLastEvent.value = 'go-home → 返回工作概览'
  toast('已返回示例工作台主页', 'info')
}

function onShellBreadcrumb(crumb) {
  if (crumb.key === 'projects') shellActiveKey.value = 'projects'
  shellLastEvent.value = `breadcrumb-click → ${crumb.label}`
  toast(`点击面包屑：${crumb.label}`, 'info')
}

function onShellPrimaryAction() {
  shellLastEvent.value = 'primary-action → 新建项目'
  toast('触发主操作按钮：新建项目', 'success')
}

function onShellSearch() {
  shellLastEvent.value = 'search → 打开快捷搜索'
  emit('open-palette')
}

function onShellSwitchPlatform() {
  shellLastEvent.value = 'switch-platform → 打开平台切换弹窗'
  toast('触发品牌切换事件（switch-platform）', 'info')
}

function onShellFooterClick(item) {
  shellLastEvent.value = `footer-click → ${item.label}`
  toast(`点击底栏入口：${item.label}`, 'info')
}

function onShellToggleTheme() {
  shellLocalTheme.value = shellLocalTheme.value === 'dark' ? 'light' : 'dark'
  shellLastEvent.value = `toggle-theme → ${shellLocalTheme.value}`
  toast(`预览顶栏主题图标已切换为 ${shellLocalTheme.value}`, 'info')
}

function onShellUserMenuSelect(item) {
  shellLastEvent.value = `user-menu-select → ${item.label}`
  toast(`选择用户菜单：${item.label}`, 'info')
}

function onShellLogout() {
  shellLastEvent.value = 'logout → 触发退出登录'
  toast('触发退出登录事件（logout）', 'info')
}

const appShellCode = `<AppShell
  app-name="示例工作台"
  logo="grid"
  :breadcrumbs="[
    { key: 'projects', label: '全部项目' },
    { key: 'alpha', label: '项目 Alpha' },
    { label: '版本排期' },
  ]"
  :nav-items="navItems"
  :active-key="activeKey"
  :primary-action="{ label: '新建项目', icon: 'add' }"
  :user="{ name: '林然', roleLabel: '负责人' }"
  :show-search="true"
  v-model:collapsed="collapsed"
  @navigate="activeKey = $event.key"
  @go-home="activeKey = 'overview'"
  @breadcrumb-click="onCrumb"
  @primary-action="onCreate"
  @search="paletteOpen = true"
>
  <main>页面主体内容</main>
</AppShell>`

const appShellPropsRows = [
  { name: 'appName', type: 'string', default: '必填', desc: '应用名称，展示在侧栏顶部与面包屑首段。' },
  { name: 'logo', type: "'grid' | 'pad' | 'egg' | 'oa' | 'indie' | 'rd' | 'mini'", default: "'grid'", desc: '传给内置 BrandLogo 的标识变体。' },
  { name: 'title', type: 'string', default: "''", desc: '未传入 breadcrumbs 时的单级页面标题。' },
  { name: 'breadcrumbs', type: 'Array<ShellBreadcrumbItem | string> | null', default: 'null', desc: '多级面包屑数组；末项为当前页，前序含 href/key/onClick 时可点击。' },
  { name: 'homeHref', type: 'string', default: "''", desc: '顶栏应用名称回主页链接；未传时回退至首条主导航 href。' },
  { name: 'navItems', type: 'ShellNavItem[]', default: '[]', desc: '侧栏导航项，section="secondary" 自动渲染在分割线下方。' },
  { name: 'footerItems', type: 'ShellNavItem[]', default: '[]', desc: '侧栏底部固定操作项（收起按钮上方）。' },
  { name: 'mobileNavItems', type: 'ShellNavItem[] | null', default: 'null', desc: '移动端底部导航项；为 null 时复用 primaryNav。' },
  { name: 'activeKey', type: 'string', default: "''", desc: '当前高亮导航项的 key。' },
  { name: 'primaryAction', type: '{ label, icon?, title? } | null', default: 'null', desc: '侧栏顶部主操作 CTA 按钮配置。' },
  { name: 'user', type: '{ name, avatar?, roleLabel?, subtitle? } | null', default: 'null', desc: '顶栏当前用户信息；配合菜单项或退出按钮渲染 UserMenu。' },
  { name: 'accountUrl', type: 'string', default: "''", desc: '透传给 UserMenu 的外部账号中心链接。' },
  { name: 'accountLabel', type: 'string', default: "'账号与设置'", desc: '透传给 UserMenu 的账号入口文案。' },
  { name: 'userMenuItems', type: 'UserMenuItem[]', default: '[]', desc: '透传给 UserMenu 的自定义下拉操作列表。' },
  { name: 'theme', type: "'light' | 'dark'", default: "'light'", desc: '控制顶栏主题切换图标显示状态。' },
  { name: 'showThemeToggle', type: 'boolean', default: 'true', desc: '是否显示顶栏明暗主题切换按钮。' },
  { name: 'showBrandSwitcher', type: 'boolean', default: 'true', desc: '是否将品牌标识渲染为可点击的平台切换触发器。' },
  { name: 'showLogout', type: 'boolean', default: 'true', desc: '是否在 UserMenu 中显示退出登录项。' },
  { name: 'showSearch', type: 'boolean', default: 'false', desc: '是否显示顶栏快捷搜索入口按钮。' },
  { name: 'searchLabel', type: 'string', default: "'搜索'", desc: '顶栏搜索按钮文案。' },
  { name: 'searchShortcut', type: 'string', default: "'⌘K'", desc: '顶栏搜索按钮快捷键角标文本。' },
  { name: 'collapsed', type: 'boolean | null', default: 'null', desc: '受控侧栏折叠态（支持 v-model:collapsed）；为 null 时由组件内部管理。' },
  { name: 'defaultCollapsed', type: 'boolean', default: 'true', desc: '无持久化偏好时的默认折叠状态。' },
  { name: 'collapseStorageKey', type: 'string', default: "'ge-ui-sidebar-v2'", desc: '折叠态 localStorage 持久化键名。' },
  { name: 'collapseCookieName', type: 'string', default: "'ge_sidebar'", desc: '折叠态跨子域 Cookie 名称（空字符串可禁用 Cookie 写入）。' },
  { name: 'cookieDomain', type: 'string', default: "''", desc: '折叠态共享 Cookie 作用域。' },
  { name: 'maxWidth', type: 'string', default: "'1360px'", desc: '主内容区最大宽度，传入 "none" 可铺满容器。' },
  { name: 'padded', type: 'boolean', default: 'true', desc: '主内容区是否带默认内边距。' },
]

const appShellEventsRows = [
  { name: 'navigate', params: '(item: ShellNavItem)', desc: '点击侧栏或移动端底栏导航项时触发。' },
  { name: 'footer-click', params: '(item: ShellNavItem)', desc: '点击侧栏底部 footerItems 条目时触发。' },
  { name: 'switch-platform', params: '()', desc: '点击侧栏或移动端顶栏品牌按钮时触发。' },
  { name: 'go-home', params: '({ href: string })', desc: '点击顶栏面包屑首段应用名返回主页时触发。' },
  { name: 'breadcrumb-click', params: '(item: ShellBreadcrumbItem)', desc: '点击可交互的前序面包屑节点时触发。' },
  { name: 'primary-action', params: '()', desc: '点击侧栏主 CTA 按钮时触发。' },
  { name: 'search', params: '()', desc: '点击顶栏快捷搜索按钮时触发。' },
  { name: 'toggle-theme', params: '()', desc: '点击顶栏明暗主题切换按钮时触发。' },
  { name: 'logout', params: '()', desc: '在 UserMenu 中点击退出登录时触发。' },
  { name: 'user-click', params: '()', desc: '当 UserMenu 退化为纯信息芯片且被点击时触发。' },
  { name: 'user-menu-select', params: '(item: UserMenuItem)', desc: '选择 UserMenu 自定义菜单项时触发。' },
  { name: 'update:collapsed', params: '(collapsed: boolean)', desc: '侧栏展开或收起时触发，用于 v-model:collapsed。' },
]

const appShellSlotsRows = [
  { name: 'default', desc: '页面主体内容区域（位于 .ge-main-inner 内部）。' },
  { name: 'before-content', desc: '位于默认插槽之前，常用于全局横幅或公告提示。' },
  { name: 'overlay', desc: '位于 <main> 内部、.ge-main-inner 之后，适合放置相对主区定位的批注层等覆盖元素。' },
  { name: 'sidebar-action', desc: '替换默认主 CTA 按钮，作用域参数 { collapsed }。' },
  { name: 'sidebar-extra', desc: '侧栏导航列表底部的扩展区域，作用域参数 { collapsed }。' },
  { name: 'sidebar-footer', desc: '侧栏底栏扩展区域（收起按钮上方），作用域参数 { collapsed }。' },
  { name: 'topbar-left', desc: '完全替换顶栏左侧默认面包屑导航区域。' },
  { name: 'topbar-actions', desc: '顶栏右侧搜索按钮之后、主题按钮之前的自定义操作区（组件同时 expose stageEl 与 contentEl）。' },
]

// ---------------------------------------------------------------------------
// 2. PageHeader & BackBar Demo State
// ---------------------------------------------------------------------------
const phShowBack = ref(true)
const backBarLog = ref('尚未点击')

function onPageHeaderBack() {
  toast('触发 PageHeader @back 事件', 'info')
}

function onBackBarClick() {
  backBarLog.value = `触发 @back（${new Date().toLocaleTimeString()}）`
  toast('返回全部项目列表', 'info')
}

const pageHeaderCode = `<PageHeader
  title="项目 Alpha"
  subtitle="统一管理研发阶段、任务排期与版本发布记录"
  back-label="返回项目列表"
  @back="goBack"
>
  <template #meta>
    <StatusBadge label="进行中" tone="success" dot />
    <StatusBadge label="v2.4" tone="neutral" />
  </template>
  <template #actions>
    <button type="button" class="m3-btn outlined sm">导出报告</button>
    <button type="button" class="m3-btn filled sm">新建任务</button>
  </template>
</PageHeader>`

const backBarCode = `<BackBar label="返回全部项目" @back="goBack">
  <template #extra>
    <StatusBadge label="已同步" tone="info" size="sm" />
    <button type="button" class="m3-btn outlined sm">刷新</button>
  </template>
</BackBar>`

const pageHeaderPropsRows = [
  { name: 'title', type: 'string', default: "''", desc: '页面主标题文本（可通过 #title 插槽覆写）。' },
  { name: 'subtitle', type: 'string', default: "''", desc: '标题下方一行简短说明（可通过 #subtitle 插槽覆写）。' },
  { name: 'backLabel', type: 'string', default: "''", desc: '非空时在标题上方渲染轻量返回按钮。' },
]

const pageHeaderEventsRows = [
  { name: 'back', params: '()', desc: '点击顶部返回按钮时触发。' },
]

const pageHeaderSlotsRows = [
  { name: 'title', desc: '自定义标题内容（默认渲染 title 属性）。' },
  { name: 'subtitle', desc: '自定义副标题内容（默认渲染 subtitle 属性）。' },
  { name: 'meta', desc: '紧邻主标题右侧的元信息槽，常放 StatusBadge。' },
  { name: 'actions', desc: '页头右侧操作按钮区，窄屏下自动换行。' },
]

const backBarPropsRows = [
  { name: 'label', type: 'string', default: "'返回列表'", desc: '返回按钮或链接展示文案。' },
  { name: 'href', type: 'string', default: "''", desc: '传入后渲染为原生 <a> 链接，否则渲染为触发 @back 的 <button>。' },
]

const backBarEventsRows = [
  { name: 'back', params: '()', desc: '未传 href 时点击返回按钮触发。' },
]

const backBarSlotsRows = [
  { name: 'extra', desc: '返回条右侧的辅助状态徽标或操作按钮插槽。' },
]

// ---------------------------------------------------------------------------
// 3. SegmentedTabs & UnderlineTabs Demo State
// ---------------------------------------------------------------------------
const segMain = ref('active')
const segRange = ref('month')
const segMainItems = [
  { value: 'all', label: '全部', icon: 'dashboard', count: 14 },
  { value: 'active', label: '进行中', icon: 'rocket_launch', count: 8 },
  { value: 'review', label: '待评审', icon: 'checklist', tag: 'NEW', count: 2 },
  { value: 'archived', label: '已归档', icon: 'inbox', disabled: true, title: '当前筛选下无归档项' },
]
const segRangeItems = [
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
  { value: 'quarter', label: '本季度' },
  { value: 'year', label: '全年' },
]

const utabActive = ref('board')
const utabProminent = ref(false)
const utabHideIcons = ref(false)
const utabItems = [
  { value: 'overview', label: '项目概览', icon: 'dashboard' },
  { value: 'board', label: '任务看板', icon: 'view_kanban', count: 12 },
  { value: 'docs', label: '文档与批注', icon: 'description', count: 5 },
  { value: 'releases', label: '版本发布', icon: 'rocket_launch' },
  { value: 'archive', label: '历史归档', icon: 'inbox', disabled: true },
]

const utabSummaryMap = {
  overview: '展示项目阶段进度、近期动态与核心里程碑摘要。',
  board: '当前看板共有 12 项未完成任务，其中 3 项已进入代码评审阶段。',
  docs: '已归档 5 份评审文档与可视化批注快照，支持历史版本比对。',
  releases: '最新预发版本为 v2.4.0-rc.2，自动化构建全部通过。',
}

const segTabsCode = `<SegmentedTabs
  v-model="status"
  label="状态"
  :items="[
    { value: 'all', label: '全部', icon: 'dashboard', count: 14 },
    { value: 'active', label: '进行中', icon: 'rocket_launch', count: 8 },
    { value: 'review', label: '待评审', icon: 'checklist', tag: 'NEW', count: 2 },
    { value: 'archived', label: '已归档', icon: 'inbox', disabled: true },
  ]"
/>

<SegmentedTabs v-model="range" size="sm" :items="rangeItems" />`

const underlineTabsCode = `<UnderlineTabs
  v-model="tab"
  :items="tabItems"
  :variant="prominent ? 'prominent' : 'default'"
  :hide-icons="hideIcons"
>
  <template #actions>
    <button type="button" class="m3-btn outlined sm">新建记录</button>
  </template>
</UnderlineTabs>`

const segTabsPropsRows = [
  { name: 'modelValue', type: 'string | number', default: "''", desc: '当前选中项的 value（支持 v-model）。' },
  { name: 'items', type: 'SegmentedTabItem[]', default: '[]', desc: '选项数组，每项支持 { value, label, icon?, count?, tag?, href?, title?, disabled? }。' },
  { name: 'label', type: 'string', default: "''", desc: '分段容器左侧的前置分组说明标签。' },
  { name: 'size', type: "'md' | 'sm'", default: "'md'", desc: '控件尺寸；sm 为 28px 高度适合筛选栏对齐。' },
  { name: 'scrollable', type: 'boolean', default: 'false', desc: '为 true 时禁止换行并开启横向平滑滚动。' },
  { name: 'ariaLabel', type: 'string', default: "'分组导航'", desc: '外层 <nav> 的无障碍名称。' },
]

const segTabsEventsRows = [
  { name: 'update:modelValue', params: '(value: string | number)', desc: '切换至非当前且未禁用项时触发。' },
  { name: 'change', params: '(value: string | number)', desc: '与 update:modelValue 同步触发，便于监听变更回调。' },
]

const underlineTabsPropsRows = [
  { name: 'modelValue', type: 'string | number', default: "''", desc: '当前激活页签的 value（支持 v-model）。' },
  { name: 'items', type: 'UnderlineTabItem[]', default: '[]', desc: '页签列表，每项支持 { value, label, icon?, count?, disabled? }（count 为 0 时自动隐藏）。' },
  { name: 'ariaLabel', type: 'string', default: "'模块切换'", desc: 'role="tablist" 导航容器无障碍标签。' },
  { name: 'hideIcons', type: 'boolean', default: 'false', desc: '设为 true 时隐藏所有页签图标，呈现纯文字简洁页签。' },
  { name: 'variant', type: "'default' | 'prominent'", default: "'default'", desc: 'prominent 为 44px 高度与 3px 底部指示条，适合详情页一级模块导航。' },
]

const underlineTabsEventsRows = [
  { name: 'update:modelValue', params: '(value: string | number)', desc: '点击或通过 ←/→/Home/End 键盘切换页签时触发。' },
  { name: 'change', params: '(value: string | number)', desc: '页签变更时触发。' },
]

const underlineTabsSlotsRows = [
  { name: 'actions', desc: '与页签底部基线对齐的右侧操作区插槽。' },
]

// ---------------------------------------------------------------------------
// 4. TwoColumnLayout & AsideCard Demo State
// ---------------------------------------------------------------------------
const twoColSingle = ref(false)
const twoColWidth = ref('280px')
const twoColWidthOptions = [
  { value: '240px', label: '240px' },
  { value: '280px', label: '280px' },
  { value: '320px', label: '320px' },
]

const twoColumnCode = `<TwoColumnLayout :single-column="singleColumn" :sidebar-width="sidebarWidth">
  <template #main>
    <section class="m3-card" style="padding: 16px">主栏内容区块</section>
  </template>

  <template #aside>
    <AsideCard title="项目信息" :count="4" action-label="编辑" @action="onEdit">
      <dl>...</dl>
    </AsideCard>

    <div class="ge-aside-flat">
      <section class="ge-aside-sec">
        <div class="ge-aside-head">
          <div class="ge-aside-title-row">
            <h3 class="ge-aside-title">关联成员</h3>
            <span class="ge-aside-cnt mono-num">3</span>
          </div>
          <button type="button" class="ge-aside-act">管理</button>
        </div>
        <p>扁平无框侧栏区块，使用细线分隔。</p>
      </section>
    </div>
  </template>
</TwoColumnLayout>`

const twoColPropsRows = [
  { name: 'sidebarWidth', type: 'string', default: "'280px'", desc: '右侧栏 CSS 宽度值（通过 --ge-aside-w 变量生效）。' },
  { name: 'singleColumn', type: 'boolean', default: 'false', desc: '为 true 时隐藏侧栏并将主栏扩展为单列全宽。' },
  { name: 'asideLabel', type: 'string', default: "'侧栏概览'", desc: '侧栏 <aside> 区域的 aria-label。' },
]

const twoColSlotsRows = [
  { name: 'main', desc: '左侧主内容栏（未提供时自动回退至 default 插槽）。' },
  { name: 'default', desc: 'main 插槽的默认简写形式。' },
  { name: 'aside', desc: '右侧辅助栏；1020px 以下自动堆叠至主栏下方，空内容时自动退化为单列。' },
]

const asideCardPropsRows = [
  { name: 'title', type: 'string', default: '必填', desc: '侧栏卡片标题。' },
  { name: 'count', type: 'number | string | null', default: 'null', desc: '标题旁的可选计数胶囊。' },
  { name: 'actionLabel', type: 'string', default: "''", desc: '标题右侧文字操作按钮（被 #header-extra 覆写时失效）。' },
]

const asideCardEventsRows = [
  { name: 'action', params: '()', desc: '点击标题右侧 actionLabel 按钮时触发。' },
]

const asideCardSlotsRows = [
  { name: 'default', desc: '卡片主体内容。' },
  { name: 'header-extra', desc: '自定义标题栏右侧区域，替代默认 actionLabel 按钮。' },
]

// ---------------------------------------------------------------------------
// 5. SettingsLayout & SettingsSection Demo State
// ---------------------------------------------------------------------------
const stActive = ref('basic')
const stMobileDetail = ref(false)

const basicSaved = ref({
  name: '项目 Alpha',
  owner: '林然',
  summary: '跨平台设计系统与前端组件库持续交付项目',
})
const basicDraft = ref({ ...basicSaved.value })

const syncSaved = ref({
  repo: 'acme/web-app',
  branch: 'main',
  autoPull: true,
  dailyDigest: false,
})
const syncDraft = ref({ ...syncSaved.value })
const syncConflict = ref(false)

const basicDirty = computed(
  () =>
    basicDraft.value.name !== basicSaved.value.name ||
    basicDraft.value.owner !== basicSaved.value.owner ||
    basicDraft.value.summary !== basicSaved.value.summary,
)

const syncDirty = computed(
  () =>
    syncDraft.value.repo !== syncSaved.value.repo ||
    syncDraft.value.branch !== syncSaved.value.branch ||
    syncDraft.value.autoPull !== syncSaved.value.autoPull ||
    syncDraft.value.dailyDigest !== syncSaved.value.dailyDigest,
)

const settingsSections = computed(() => [
  {
    id: 'basic',
    label: '基本信息',
    summary: basicDraft.value.name || '未命名',
    dirty: basicDirty.value,
  },
  {
    id: 'sync',
    label: '同步配置',
    summary: syncDraft.value.repo,
    dirty: syncDirty.value,
    conflict: syncConflict.value,
  },
  {
    id: 'danger',
    label: '高级与危险区',
    summary: '归档与清理',
    danger: true,
  },
])

function saveBasicSettings() {
  basicSaved.value = { ...basicDraft.value }
  toast('基本信息已保存，dirty 标记已清除', 'success')
}

function resetBasicSettings() {
  basicDraft.value = { ...basicSaved.value }
  toast('已撤销基本信息修改', 'info')
}

function saveSyncSettings() {
  syncSaved.value = { ...syncDraft.value }
  syncConflict.value = false
  toast('同步配置已保存', 'success')
}

function resetSyncSettings() {
  syncDraft.value = { ...syncSaved.value }
  toast('已撤销同步配置修改', 'info')
}

function toggleSyncConflict() {
  syncConflict.value = !syncConflict.value
  if (syncConflict.value) {
    stActive.value = 'sync'
    toast('已为「同步配置」标记远端冲突状态', 'info')
  } else {
    toast('已清除冲突标记', 'success')
  }
}

function resetAllSettingsDemo() {
  basicSaved.value = {
    name: '项目 Alpha',
    owner: '林然',
    summary: '跨平台设计系统与前端组件库持续交付项目',
  }
  basicDraft.value = { ...basicSaved.value }
  syncSaved.value = { repo: 'acme/web-app', branch: 'main', autoPull: true, dailyDigest: false }
  syncDraft.value = { ...syncSaved.value }
  syncConflict.value = false
  toast('已恢复默认演示数据', 'info')
}

const settingsLayoutCode = `<SettingsLayout
  v-model="activeSection"
  v-model:mobile-detail="mobileDetail"
  :sections="[
    { id: 'basic', label: '基本信息', summary: form.name, dirty: isDirty },
    { id: 'sync', label: '同步配置', summary: sync.repo, conflict: hasConflict },
    { id: 'danger', label: '高级与危险区', danger: true },
  ]"
>
  <div v-if="activeSection === 'basic'" class="ge-st-panel">
    <div class="ge-st-head">
      <div class="ge-st-head-text">
        <h3 class="ge-st-title">基本信息</h3>
        <p class="ge-st-desc">修改任意字段后，左侧导航会自动亮起未保存圆点。</p>
      </div>
    </div>
    <div class="ge-st-grid">
      <label class="ge-st-field">
        <span class="ge-st-label">项目名称</span>
        <input v-model="form.name" type="text" class="m3-input" />
      </label>
    </div>
    <div class="ge-st-footer">
      <span class="ge-st-footer-hint">支持全局 .ge-st-* 表单排版类</span>
      <div class="ge-st-footer-acts">
        <button type="button" class="m3-btn filled sm" :disabled="!isDirty" @click="save">保存设置</button>
      </div>
    </div>
  </div>

  <SettingsSection v-else-if="activeSection === 'danger'" title="危险操作" description="操作不可逆" danger>
    <template #actions>
      <button type="button" class="m3-btn danger sm">归档项目</button>
    </template>
  </SettingsSection>
</SettingsLayout>`

const settingsLayoutPropsRows = [
  { name: 'sections', type: 'SettingsLayoutSection[]', default: '必填', desc: '分区数组：{ id, label, summary?, dirty?, conflict?, danger? }。conflict 优先级高于 dirty。' },
  { name: 'modelValue', type: 'string', default: "''", desc: '当前选中的分区 id（支持 v-model）。' },
  { name: 'mobileDetail', type: 'boolean', default: 'false', desc: '移动端（≤768px）是否处于分区详情钻入态（支持 v-model:mobile-detail）。' },
  { name: 'backLabel', type: 'string', default: "'返回设置分类'", desc: '移动端详情顶部的返回列表按钮文案。' },
  { name: 'navLabel', type: 'string', default: "'设置分类'", desc: '导航栏无障碍 aria-label。' },
  { name: 'navWidth', type: 'string', default: "'200px'", desc: '桌面端左侧导航栏宽度（--ge-st-nav-w）。' },
]

const settingsLayoutEventsRows = [
  { name: 'update:modelValue', params: '(id: string)', desc: '切换分区时触发。' },
  { name: 'update:mobileDetail', params: '(detail: boolean)', desc: '移动端钻入或返回分类列表时触发。' },
  { name: 'select', params: '(id: string)', desc: '桌面或移动端选中任意分区时触发。' },
]

const settingsLayoutSlotsRows = [
  { name: 'default', desc: '右侧设置内容面板，推荐配合全局 .ge-st-panel / .ge-st-head / .ge-st-grid / .ge-st-footer / .ge-st-danger-zone 排版类使用。' },
]

const settingsSectionPropsRows = [
  { name: 'title', type: 'string', default: '必填', desc: '设置区块标题。' },
  { name: 'description', type: 'string', default: "''", desc: '标题下方的说明文案。' },
  { name: 'danger', type: 'boolean', default: 'false', desc: '启用危险语义描边，适合独立卡片式危险区。' },
]

const settingsSectionSlotsRows = [
  { name: 'default', desc: '设置区块主体表单或说明内容。' },
  { name: 'actions', desc: '标题行右侧的操作按钮区域。' },
]

// ---------------------------------------------------------------------------
// 6. PageTransition & BootScreen Demo State
// ---------------------------------------------------------------------------
const transTab = ref('overview')
const transTabItems = [
  { value: 'overview', label: '概览视图', icon: 'dashboard' },
  { value: 'activity', label: '最近动态', icon: 'schedule' },
  { value: 'metrics', label: '交付指标', icon: 'bar_chart' },
]

const bootLogo = ref('grid')
const bootLogoItems = [
  { value: 'grid', label: 'grid' },
  { value: 'pad', label: 'pad' },
  { value: 'egg', label: 'egg' },
]
const bootSize = ref(36)
const bootSizeItems = [
  { value: 28, label: '28px' },
  { value: 36, label: '36px' },
  { value: 48, label: '48px' },
]
const bootLabel = ref('正在初始化工作区数据…')

const pageTransitionCode = `<PageTransition>
  <section :key="activeTab" class="m3-card" style="padding: 18px">
    <h3>{{ activeTab }}</h3>
    <p>仅执行 140ms–160ms 入场淡入与轻位移，离场 0ms 立即切换。</p>
  </section>
</PageTransition>`

const bootScreenCode = `<BootScreen
  logo="grid"
  :size="36"
  label="正在初始化工作区数据…"
/>`

const pageTransitionSlotsRows = [
  { name: 'default', desc: '单个带唯一 :key 的视图根节点；内部封装 <Transition name="ge-view" :duration="{ enter: 160, leave: 0 }">，自动响应 prefers-reduced-motion。' },
]

const bootScreenPropsRows = [
  { name: 'logo', type: "'grid' | 'pad' | 'egg' | 'oa' | 'indie' | 'rd' | 'mini'", default: "'grid'", desc: '居中展示的 BrandLogo 变体。' },
  { name: 'label', type: 'string', default: "'正在加载…'", desc: 'Logo 下方的状态提示文本（位于 role="status" 区域内）。' },
  { name: 'size', type: 'number', default: '36', desc: 'BrandLogo 像素尺寸。' },
]

// Close fullscreen overlay if user navigates away from app-shell section
watch(
  () => props.section,
  (next) => {
    if (next !== 'app-shell' && shellFullscreen.value) {
      closeShellFullscreen()
    }
  },
)

onBeforeUnmount(() => {
  popFullscreenModal?.()
  popFullscreenModal = null
})
</script>

<template>
  <!-- 1. AppShell -->
  <template v-if="section === 'app-shell'">
    <DemoBlock
      title="应用壳层交互预览"
      description="支持 44×40 固定图标轴零跳动折叠侧栏、多级可点面包屑、顶栏搜索与用户菜单。点击右上角按钮可进入全屏沉浸预览。"
      :code="appShellCode"
      :padded="false"
    >
      <template #controls>
        <M3Switch v-model="shellCollapsed" size="sm" label="折叠侧栏" />
        <M3Switch v-model="shellMultiCrumb" size="sm" label="多级面包屑" />
        <M3Switch v-model="shellShowPrimaryAction" size="sm" label="主 CTA" />
        <M3Switch v-model="shellShowSearch" size="sm" label="搜索入口" />
        <button type="button" class="m3-btn outlined sm" @click="openShellFullscreen">
          <span class="ms sm" aria-hidden="true">zoom_in</span>
          <span>全屏预览</span>
        </button>
      </template>

      <div class="shell-preview-frame">
        <AppShell
          app-name="示例工作台"
          logo="grid"
          :title="shellActiveItem.label"
          :breadcrumbs="shellBreadcrumbs"
          :nav-items="shellNavItems"
          :footer-items="shellFooterItems"
          :active-key="shellActiveKey"
          :primary-action="shellShowPrimaryAction ? { label: '新建项目', icon: 'add' } : null"
          :user="shellUser"
          :user-menu-items="shellUserMenuItems"
          :theme="shellLocalTheme"
          :show-search="shellShowSearch"
          :collapsed="shellCollapsed"
          collapse-storage-key="ge-ui-docs-shell-demo"
          collapse-cookie-name=""
          max-width="none"
          @update:collapsed="shellCollapsed = $event"
          @navigate="onShellNavigate"
          @footer-click="onShellFooterClick"
          @switch-platform="onShellSwitchPlatform"
          @go-home="onShellGoHome"
          @breadcrumb-click="onShellBreadcrumb"
          @primary-action="onShellPrimaryAction"
          @search="onShellSearch"
          @toggle-theme="onShellToggleTheme"
          @user-menu-select="onShellUserMenuSelect"
          @logout="onShellLogout"
        >
          <div class="doc-col">
            <div class="shell-demo-banner">
              <div class="shell-demo-head">
                <strong class="shell-demo-title">{{ shellActiveItem.label }}</strong>
                <StatusBadge :label="shellCollapsed ? '侧栏已收起' : '侧栏已展开'" tone="info" size="sm" />
              </div>
              <p class="doc-note">
                这是一个完全隔离在预览框架内的真实 <code class="mono">AppShell</code> 实例，展开/收起侧栏时图标保持 0px 偏移。
              </p>
              <div class="doc-state-pill">
                <span class="ms sm" aria-hidden="true">bolt</span>
                <span>{{ shellLastEvent }}</span>
              </div>
            </div>

            <div class="doc-grid-2">
              <div class="m3-card shell-demo-card">
                <div class="shell-demo-k">活跃项目</div>
                <div class="shell-demo-v mono-num">6</div>
                <span class="doc-note">项目 Alpha · 本周完成 14 项任务</span>
              </div>
              <div class="m3-card shell-demo-card">
                <div class="shell-demo-k">待评审事项</div>
                <div class="shell-demo-v mono-num">3</div>
                <span class="doc-note">林然、陈默已参与最新评审</span>
              </div>
            </div>
          </div>
        </AppShell>
      </div>
    </DemoBlock>

    <Teleport to="body">
      <div v-if="shellFullscreen" class="shell-fullscreen-overlay" role="dialog" aria-modal="true" aria-label="AppShell 全屏预览">
        <AppShell
          app-name="示例工作台"
          logo="grid"
          :title="shellActiveItem.label"
          :breadcrumbs="shellBreadcrumbs"
          :nav-items="shellNavItems"
          :footer-items="shellFooterItems"
          :active-key="shellActiveKey"
          :primary-action="shellShowPrimaryAction ? { label: '新建项目', icon: 'add' } : null"
          :user="shellUser"
          :user-menu-items="shellUserMenuItems"
          :theme="shellLocalTheme"
          :show-search="shellShowSearch"
          :collapsed="shellCollapsed"
          collapse-storage-key="ge-ui-docs-shell-demo"
          collapse-cookie-name=""
          @update:collapsed="shellCollapsed = $event"
          @navigate="onShellNavigate"
          @footer-click="onShellFooterClick"
          @switch-platform="onShellSwitchPlatform"
          @go-home="onShellGoHome"
          @breadcrumb-click="onShellBreadcrumb"
          @primary-action="onShellPrimaryAction"
          @search="onShellSearch"
          @toggle-theme="onShellToggleTheme"
          @user-menu-select="onShellUserMenuSelect"
          @logout="onShellLogout"
        >
          <template #topbar-actions>
            <button type="button" class="m3-btn tonal sm" @click="closeShellFullscreen">
              <span class="ms sm" aria-hidden="true">close</span>
              <span>退出全屏预览</span>
            </button>
          </template>

          <div class="m3-page-stack">
            <InlineBanner
              tone="info"
              title="当前处于 AppShell 全屏沉浸预览"
              description="可按 Esc 或点击右上角「退出全屏预览」返回组件文档页，也可在窗口缩放后验证移动端底栏行为。"
            >
              <template #actions>
                <button type="button" class="m3-btn filled sm" @click="closeShellFullscreen">退出全屏</button>
              </template>
            </InlineBanner>

            <PageHeader :title="shellActiveItem.label" subtitle="预览工作区实时响应所有导航、折叠与面包屑配置。">
              <template #meta>
                <StatusBadge label="全屏预览" tone="accent" />
              </template>
            </PageHeader>

            <div class="doc-state-pill">
              <span class="ms sm" aria-hidden="true">bolt</span>
              <span>{{ shellLastEvent }}</span>
            </div>
          </div>
        </AppShell>
      </div>
    </Teleport>

    <ApiTable title="AppShell Props" kind="props" :rows="appShellPropsRows" />
    <ApiTable title="AppShell Events" kind="events" :rows="appShellEventsRows" />
    <ApiTable title="AppShell Slots" kind="slots" :rows="appShellSlotsRows" />
  </template>

  <!-- 2. PageHeader & BackBar -->
  <template v-else-if="section === 'page-header'">
    <DemoBlock
      title="PageHeader 统一页面标题栏"
      description="统一承载页面主标题、副标题、返回入口、状态徽标（#meta）与右侧操作按钮（#actions）。"
      :code="pageHeaderCode"
    >
      <template #controls>
        <M3Switch v-model="phShowBack" size="sm" label="显示返回按钮" />
      </template>

      <div class="ph-demo-wrap">
        <PageHeader
          title="项目 Alpha"
          subtitle="统一管理研发阶段、任务排期与版本发布记录"
          :back-label="phShowBack ? '返回项目列表' : ''"
          @back="onPageHeaderBack"
        >
          <template #meta>
            <StatusBadge label="进行中" tone="success" dot />
            <StatusBadge label="v2.4" tone="neutral" />
          </template>
          <template #actions>
            <button type="button" class="m3-btn outlined sm" @click="toast('已开始导出项目报告', 'info')">
              <span class="ms sm" aria-hidden="true">download</span>
              <span>导出报告</span>
            </button>
            <button type="button" class="m3-btn filled sm" @click="toast('点击了新建任务', 'success')">
              <span class="ms sm" aria-hidden="true">add</span>
              <span>新建任务</span>
            </button>
          </template>
        </PageHeader>
      </div>
    </DemoBlock>

    <DemoBlock
      title="BackBar 轻量返回条"
      description="用于详情页或二级视图顶部，支持按钮事件模式或原生 href 链接模式，并可通过 #extra 放置状态或操作。"
      :code="backBarCode"
    >
      <div class="doc-col">
        <BackBar label="返回全部项目" @back="onBackBarClick">
          <template #extra>
            <StatusBadge label="已同步" tone="info" size="sm" />
            <button type="button" class="m3-btn outlined sm" @click="toast('已刷新当前详情', 'success')">
              <span class="ms sm" aria-hidden="true">refresh</span>
              <span>刷新</span>
            </button>
          </template>
        </BackBar>

        <div class="doc-row">
          <span class="doc-state-pill">事件状态：{{ backBarLog }}</span>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="PageHeader Props" kind="props" :rows="pageHeaderPropsRows" />
    <ApiTable title="PageHeader Events" kind="events" :rows="pageHeaderEventsRows" />
    <ApiTable title="PageHeader Slots" kind="slots" :rows="pageHeaderSlotsRows" />
    <ApiTable title="BackBar Props" kind="props" :rows="backBarPropsRows" />
    <ApiTable title="BackBar Events" kind="events" :rows="backBarEventsRows" />
    <ApiTable title="BackBar Slots" kind="slots" :rows="backBarSlotsRows" />
  </template>

  <!-- 3. SegmentedTabs & UnderlineTabs -->
  <template v-else-if="section === 'tabs'">
    <DemoBlock
      title="SegmentedTabs 分段选项卡"
      description="提供 md 标准与 sm 紧凑（28px）两种规格，支持前缀 label、图标、数字角标、徽章标签与禁用态。"
      :code="segTabsCode"
    >
      <div class="doc-col">
        <div class="doc-col">
          <span class="m3-label">标准尺寸（md · 含图标 / count / tag / disabled）</span>
          <SegmentedTabs v-model="segMain" label="状态" :items="segMainItems" />
        </div>

        <div class="doc-col">
          <span class="m3-label">紧凑尺寸（sm · 适合与筛选栏并排）</span>
          <SegmentedTabs v-model="segRange" size="sm" :items="segRangeItems" />
        </div>

        <div class="doc-row">
          <span class="doc-state-pill">status = "{{ segMain }}"</span>
          <span class="doc-state-pill">range = "{{ segRange }}"</span>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="UnderlineTabs 下划线详情页签"
      description="支持 default / prominent 两种视觉层级、hide-icons 极简开关、#actions 右侧操作槽及键盘 ←/→/Home/End 导航。"
      :code="underlineTabsCode"
    >
      <template #controls>
        <M3Switch v-model="utabProminent" size="sm" label="prominent 突出样式" />
        <M3Switch v-model="utabHideIcons" size="sm" label="hide-icons 隐藏图标" />
      </template>

      <div class="doc-col">
        <UnderlineTabs
          v-model="utabActive"
          :items="utabItems"
          :variant="utabProminent ? 'prominent' : 'default'"
          :hide-icons="utabHideIcons"
        >
          <template #actions>
            <button type="button" class="m3-btn outlined sm" @click="toast('点击了页签栏右侧操作', 'info')">
              <span class="ms sm" aria-hidden="true">add</span>
              <span>新建记录</span>
            </button>
          </template>
        </UnderlineTabs>

        <div class="utab-panel">
          <p class="doc-note">{{ utabSummaryMap[utabActive] }}</p>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="SegmentedTabs Props" kind="props" :rows="segTabsPropsRows" />
    <ApiTable title="SegmentedTabs Events" kind="events" :rows="segTabsEventsRows" />
    <ApiTable title="UnderlineTabs Props" kind="props" :rows="underlineTabsPropsRows" />
    <ApiTable title="UnderlineTabs Events" kind="events" :rows="underlineTabsEventsRows" />
    <ApiTable title="UnderlineTabs Slots" kind="slots" :rows="underlineTabsSlotsRows" />
  </template>

  <!-- 4. TwoColumnLayout & AsideCard -->
  <template v-else-if="section === 'two-column'">
    <DemoBlock
      title="TwoColumnLayout 双栏布局与侧栏容器"
      description="左侧主栏自适应剩余宽度，右侧侧栏通过 sidebar-width 控制（1020px 以下自动单列堆叠）；支持 AsideCard 卡片与 .ge-aside-flat 扁平侧栏混排。"
      :code="twoColumnCode"
      surface="subtle"
    >
      <template #controls>
        <M3Switch v-model="twoColSingle" size="sm" label="single-column 单栏" />
        <SegmentedTabs v-model="twoColWidth" size="sm" label="侧栏宽度" :items="twoColWidthOptions" />
      </template>

      <TwoColumnLayout :single-column="twoColSingle" :sidebar-width="twoColWidth" aside-label="项目侧栏">
        <template #main>
          <section class="m3-card two-col-card">
            <div class="two-col-head">
              <strong>迭代目标 · 项目 Alpha</strong>
              <StatusBadge label="阶段 3 / 5" tone="info" size="sm" />
            </div>
            <p class="doc-note">
              完成核心组件 API 梳理、无障碍焦点闭环验收，并上线在线交互文档站，确保各应用团队按统一规范复用组件。
            </p>
          </section>

          <section class="m3-card two-col-card">
            <div class="two-col-head">
              <strong>近期交付记录</strong>
              <span class="doc-note mono-num">3 条</span>
            </div>
            <ul class="two-col-list">
              <li><span>林然 合并了焦点圈禁单测补强</span><span class="mono-num two-col-time">10 分钟前</span></li>
              <li><span>陈默 更新了 acme/web-app 主题 Token</span><span class="mono-num two-col-time">2 小时前</span></li>
              <li><span>苏禾 归档了 Q2 设计评审快照</span><span class="mono-num two-col-time">昨天</span></li>
            </ul>
          </section>
        </template>

        <template #aside>
          <AsideCard
            title="项目信息"
            :count="4"
            action-label="编辑"
            @action="toast('点击了 AsideCard 编辑操作', 'info')"
          >
            <dl class="aside-kv">
              <div class="aside-kv-row"><dt>负责人</dt><dd>林然</dd></div>
              <div class="aside-kv-row"><dt>核心协作</dt><dd>陈默</dd></div>
              <div class="aside-kv-row"><dt>代码仓库</dt><dd class="mono">acme/web-app</dd></div>
              <div class="aside-kv-row"><dt>发布周期</dt><dd>双周迭代</dd></div>
            </dl>
          </AsideCard>

          <div class="ge-aside-flat">
            <section class="ge-aside-sec">
              <div class="ge-aside-head">
                <div class="ge-aside-title-row">
                  <h3 class="ge-aside-title">关联成员</h3>
                  <span class="ge-aside-cnt mono-num">3</span>
                </div>
                <button type="button" class="ge-aside-act" @click="toast('打开成员管理', 'info')">管理</button>
              </div>
              <p class="doc-note">林然（负责人）、陈默（研发）、苏禾（设计）。使用 <code class="mono">.ge-aside-flat</code> 扁平无框侧栏样式减少视觉套框。</p>
            </section>

            <section class="ge-aside-sec">
              <div class="ge-aside-head">
                <div class="ge-aside-title-row">
                  <h3 class="ge-aside-title">快捷操作</h3>
                </div>
              </div>
              <div class="doc-row">
                <button type="button" class="m3-btn outlined sm" @click="toast('已复制项目链接', 'success')">复制链接</button>
                <button type="button" class="m3-btn tonal sm" @click="toast('已发起同步', 'info')">同步仓库</button>
              </div>
            </section>
          </div>
        </template>
      </TwoColumnLayout>
    </DemoBlock>

    <ApiTable title="TwoColumnLayout Props" kind="props" :rows="twoColPropsRows" />
    <ApiTable title="TwoColumnLayout Slots" kind="slots" :rows="twoColSlotsRows" />
    <ApiTable title="AsideCard Props" kind="props" :rows="asideCardPropsRows" />
    <ApiTable title="AsideCard Events" kind="events" :rows="asideCardEventsRows" />
    <ApiTable title="AsideCard Slots" kind="slots" :rows="asideCardSlotsRows" />
  </template>

  <!-- 5. SettingsLayout & SettingsSection -->
  <template v-else-if="section === 'settings-layout'">
    <DemoBlock
      title="SettingsLayout 全宽设置布局与 SettingsSection"
      description="修改表单内容可实时观察左侧导航的琥珀色 dirty 圆点；点击「模拟冲突」可查看红色 conflict 标记（冲突优先级高于未保存）。"
      :code="settingsLayoutCode"
    >
      <template #controls>
        <button type="button" class="m3-btn outlined sm" @click="toggleSyncConflict">
          <span class="ms sm" aria-hidden="true">warning</span>
          <span>{{ syncConflict ? '清除冲突标记' : '模拟冲突标记' }}</span>
        </button>
        <button type="button" class="m3-btn text sm" @click="resetAllSettingsDemo">恢复默认</button>
      </template>

      <SettingsLayout
        v-model="stActive"
        v-model:mobile-detail="stMobileDetail"
        :sections="settingsSections"
        nav-width="188px"
      >
        <!-- Section 1: Basic Info -->
        <div v-if="stActive === 'basic'" class="ge-st-panel">
          <div class="ge-st-head">
            <div class="ge-st-head-text">
              <h3 class="ge-st-title">基本信息</h3>
              <p class="ge-st-desc">修改输入框后，左侧「基本信息」导航项会立即亮起未保存圆点。</p>
            </div>
            <div class="ge-st-head-acts">
              <StatusBadge :label="basicDirty ? '有未保存修改' : '已同步'" :tone="basicDirty ? 'warning' : 'success'" size="sm" />
            </div>
          </div>

          <div class="ge-st-grid">
            <label class="ge-st-field">
              <span class="ge-st-label">项目名称</span>
              <input v-model="basicDraft.name" type="text" class="m3-input" placeholder="输入项目名称" />
            </label>
            <label class="ge-st-field">
              <span class="ge-st-label">主要负责人</span>
              <input v-model="basicDraft.owner" type="text" class="m3-input" placeholder="输入负责人姓名" />
            </label>
            <label class="ge-st-field full">
              <span class="ge-st-label">项目简介</span>
              <textarea v-model="basicDraft.summary" class="m3-textarea" rows="2" />
              <span class="ge-st-hint">简述该工作区的目标与交付边界，建议不超过 80 字。</span>
            </label>
          </div>

          <div class="ge-st-footer">
            <span class="ge-st-footer-hint">使用共享 <code class="mono">.ge-st-panel / .ge-st-grid / .ge-st-footer</code> 排版</span>
            <div class="ge-st-footer-acts">
              <button type="button" class="m3-btn outlined sm" :disabled="!basicDirty" @click="resetBasicSettings">撤销</button>
              <button type="button" class="m3-btn filled sm" :disabled="!basicDirty" @click="saveBasicSettings">保存设置</button>
            </div>
          </div>
        </div>

        <!-- Section 2: Sync Settings -->
        <div v-else-if="stActive === 'sync'" class="ge-st-panel">
          <div class="ge-st-head">
            <div class="ge-st-head-text">
              <h3 class="ge-st-title">同步配置</h3>
              <p class="ge-st-desc">绑定代码仓库并控制自动化同步频率。</p>
            </div>
          </div>

          <InlineBanner
            v-if="syncConflict"
            tone="error"
            compact
            title="检测到远端配置更新冲突"
            description="左侧导航已亮起红色 conflict 标记；请先确认变更再保存。"
          >
            <template #actions>
              <button type="button" class="m3-btn outlined sm" @click="syncConflict = false">标为已解决</button>
            </template>
          </InlineBanner>

          <div class="ge-st-repo-bar">
            <div class="ge-st-repo-main">
              <span class="ms sm" aria-hidden="true">code</span>
              <span class="ge-st-repo-slug mono">{{ syncDraft.repo }}</span>
              <StatusBadge :label="syncDraft.branch" tone="neutral" size="sm" />
            </div>
            <div class="ge-st-repo-acts">
              <button type="button" class="m3-btn outlined sm" @click="toast('已触发一次手动同步', 'success')">
                <span class="ms sm" aria-hidden="true">sync</span>
                <span>立即同步</span>
              </button>
            </div>
          </div>

          <div class="ge-st-grid">
            <label class="ge-st-field">
              <span class="ge-st-label">仓库标识</span>
              <input v-model="syncDraft.repo" type="text" class="m3-input mono" />
            </label>
            <label class="ge-st-field">
              <span class="ge-st-label">追踪分支</span>
              <input v-model="syncDraft.branch" type="text" class="m3-input mono" />
            </label>
          </div>

          <div class="ge-st-row-list">
            <div class="ge-st-row-item">
              <div>
                <div class="ge-st-subtitle">自动拉取提交记录</div>
                <p class="ge-st-desc">每小时增量拉取默认分支提交与标签信息。</p>
              </div>
              <M3Switch v-model="syncDraft.autoPull" aria-label="自动拉取提交记录" />
            </div>
            <div class="ge-st-row-item">
              <div>
                <div class="ge-st-subtitle">生成每日进度摘要</div>
                <p class="ge-st-desc">工作日结束前自动整理关键变更摘要。</p>
              </div>
              <M3Switch v-model="syncDraft.dailyDigest" aria-label="生成每日进度摘要" />
            </div>
          </div>

          <div class="ge-st-footer">
            <span class="ge-st-footer-hint">{{ syncDirty ? '配置已修改，等待保存' : '与服务端一致' }}</span>
            <div class="ge-st-footer-acts">
              <button type="button" class="m3-btn outlined sm" :disabled="!syncDirty" @click="resetSyncSettings">撤销</button>
              <button type="button" class="m3-btn filled sm" :disabled="!syncDirty && !syncConflict" @click="saveSyncSettings">保存配置</button>
            </div>
          </div>
        </div>

        <!-- Section 3: Advanced & Danger -->
        <div v-else class="ge-st-panel">
          <div class="ge-st-head">
            <div class="ge-st-head-text">
              <h3 class="ge-st-title">高级与危险区</h3>
              <p class="ge-st-desc">支持内联 <code class="mono">.ge-st-danger-zone</code> 或独立 <code class="mono">SettingsSection</code> 卡片。</p>
            </div>
          </div>

          <div class="ge-st-danger-zone">
            <div>
              <div class="ge-st-subtitle">归档当前工作区</div>
              <p class="ge-st-desc">归档后变为只读状态，成员仍可检索历史文档与记录。</p>
            </div>
            <button type="button" class="m3-btn danger sm" @click="toast('演示操作：已触发归档确认流', 'info')">归档项目</button>
          </div>

          <SettingsSection
            title="清理本地缓存与快照（SettingsSection danger）"
            description="用于需要卡片边界强调的独立设置分组，danger 属性会自动叠加错误语义描边。"
            danger
          >
            <template #actions>
              <button type="button" class="m3-btn danger-filled sm" @click="toast('演示操作：缓存快照已重置', 'success')">
                <span class="ms sm" aria-hidden="true">delete_sweep</span>
                <span>清空快照</span>
              </button>
            </template>
            <p class="doc-note">该操作仅清除本工作区的临时索引缓存，不会删除已归档版本产物。</p>
          </SettingsSection>
        </div>
      </SettingsLayout>
    </DemoBlock>

    <ApiTable title="SettingsLayout Props" kind="props" :rows="settingsLayoutPropsRows" />
    <ApiTable title="SettingsLayout Events" kind="events" :rows="settingsLayoutEventsRows" />
    <ApiTable title="SettingsLayout Slots" kind="slots" :rows="settingsLayoutSlotsRows" />
    <ApiTable title="SettingsSection Props" kind="props" :rows="settingsSectionPropsRows" />
    <ApiTable title="SettingsSection Slots" kind="slots" :rows="settingsSectionSlotsRows" />
  </template>

  <!-- 6. PageTransition & BootScreen -->
  <template v-else>
    <DemoBlock
      title="PageTransition 无闪烁切页动效"
      description="封装仅入场过渡（enter: 160ms, leave: 0ms），切换视图时消除旧节点离场导致的白屏闪烁，并尊重 prefers-reduced-motion。"
      :code="pageTransitionCode"
    >
      <div class="doc-col">
        <SegmentedTabs v-model="transTab" :items="transTabItems" />

        <PageTransition>
          <section v-if="transTab === 'overview'" key="overview" class="m3-card trans-card">
            <div class="two-col-head">
              <strong>概览视图</strong>
              <StatusBadge label="视图 1 / 3" tone="info" size="sm" />
            </div>
            <p class="doc-note">
              点击上方分段选项卡即可感受入场淡入（opacity 0.45 → 1）与 4px 轻位移，同时旧内容零延迟移除。
            </p>
          </section>

          <section v-else-if="transTab === 'activity'" key="activity" class="m3-card trans-card">
            <div class="two-col-head">
              <strong>最近动态</strong>
              <StatusBadge label="视图 2 / 3" tone="success" size="sm" />
            </div>
            <p class="doc-note">
              林然刚刚更新了「项目 Alpha」的排期节点；陈默提交了 2 份构建验证报告。
            </p>
          </section>

          <section v-else key="metrics" class="m3-card trans-card">
            <div class="two-col-head">
              <strong>交付指标</strong>
              <StatusBadge label="视图 3 / 3" tone="accent" size="sm" />
            </div>
            <p class="doc-note">
              本周期按时交付率 96%，平均代码评审耗时缩短至 3.2 小时。
            </p>
          </section>
        </PageTransition>
      </div>
    </DemoBlock>

    <DemoBlock
      title="BootScreen 启动骨架页"
      description="默认占满 100dvh 视口用于应用冷启动鉴权与初始化阶段；此处在 220px 固定高度舞台容器中展示内联预览。"
      :code="bootScreenCode"
      surface="subtle"
    >
      <template #controls>
        <SegmentedTabs v-model="bootLogo" size="sm" label="logo" :items="bootLogoItems" />
        <SegmentedTabs v-model="bootSize" size="sm" label="size" :items="bootSizeItems" />
      </template>

      <div class="doc-col">
        <div class="boot-stage">
          <BootScreen :logo="bootLogo" :size="bootSize" :label="bootLabel" />
        </div>
        <label class="m3-field boot-label-field">
          <span class="m3-label">自定义加载提示文案（label）</span>
          <input v-model="bootLabel" type="text" class="m3-input" placeholder="输入加载提示…" />
        </label>
      </div>
    </DemoBlock>

    <ApiTable title="PageTransition Slots" kind="slots" :rows="pageTransitionSlotsRows" />
    <ApiTable title="BootScreen Props" kind="props" :rows="bootScreenPropsRows" />
  </template>
</template>

<style scoped>
/* Isolated AppShell inline preview frame: transform creates a containing block
   so even mobile fixed bottom nav stays strictly trapped inside the preview box. */
.shell-preview-frame {
  height: 460px;
  overflow: hidden;
  position: relative;
  transform: translateZ(0);
  background: var(--md-sys-color-surface);
}

.shell-preview-frame :deep(.ge-shell) {
  min-height: 460px;
  height: 460px;
}

.shell-preview-frame :deep(.ge-sidebar) {
  height: 460px;
}

.shell-preview-frame :deep(.ge-stage) {
  height: 460px;
  overflow-y: auto;
}

.shell-fullscreen-overlay {
  position: fixed;
  inset: 0;
  z-index: 850;
  overflow-y: auto;
  background: var(--md-sys-color-surface);
}

.shell-demo-banner {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
}

.shell-demo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.shell-demo-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}

.shell-demo-card {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.shell-demo-k {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-variant);
}

.shell-demo-v {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--md-sys-color-on-surface);
}

.ph-demo-wrap :deep(.ge-page-head) {
  margin-bottom: 0;
}

.utab-panel {
  padding: 12px 14px;
  border-radius: var(--ss-radius-md);
  background: var(--md-sys-color-surface-container-low);
  border: 1px solid var(--ss-line);
}

.two-col-card {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.two-col-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.two-col-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
}

.two-col-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--ss-line);
  font-size: 13px;
  color: var(--md-sys-color-on-surface);
}

.two-col-list li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.two-col-time {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-faint);
  flex: none;
}

.aside-kv {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.aside-kv-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
}

.aside-kv-row dt {
  color: var(--md-sys-color-on-surface-variant);
}

.aside-kv-row dd {
  margin: 0;
  font-weight: 500;
  color: var(--md-sys-color-on-surface);
}

.trans-card {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.boot-stage {
  border: 1px dashed var(--ss-line-strong);
  border-radius: var(--ss-radius-md);
  background: var(--md-sys-color-surface);
  overflow: hidden;
}

.boot-stage :deep(.ge-boot-screen) {
  min-height: 220px;
}

.boot-label-field {
  max-width: 360px;
}
</style>
