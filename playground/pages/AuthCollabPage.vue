<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  AccessDeniedScreen,
  AnnotateControls,
  BrandLogo,
  LoginScreen,
  M3Switch,
  NotificationMenu,
  SegmentedTabs,
  StatusBadge,
  UserMenu,
  toast,
  useNotificationCenter,
} from '../../index.js'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'

defineProps({
  section: { type: String, required: true },
  theme: { type: String, default: 'light' },
  accent: { type: String, default: 'mono' },
})

defineEmits(['navigate', 'open-palette'])

// ── 1. LoginScreen & AccessDeniedScreen ─────────────────────────────────────
const showLoginError = ref(false)
const loginLogo = ref('grid')

const LOGO_TABS = [
  { value: 'grid', label: 'grid' },
  { value: 'pad', label: 'pad' },
  { value: 'egg', label: 'egg' },
]

const DENY_PLATFORMS = [
  {
    key: 'workspace',
    name: '示例工作台',
    desc: '全员项目进度、日程与协作动态总览',
    url: 'https://example.com/workspace',
    logo: 'grid',
  },
  {
    key: 'studio',
    name: '创意工坊',
    desc: '设计资产、原型文档与评审空间',
    url: 'https://example.com/studio',
    logo: 'egg',
  },
]

function onDenyStageClick(event) {
  const link = event.target?.closest?.('a')
  if (!link) return
  event.preventDefault()
  if (link.classList.contains('ge-deny-btn')) {
    toast('已拦截演示跳转：前往账号中心（https://example.com/account）', 'info')
  }
}

const codeLoginScreen = `<LoginScreen
  logo="grid"
  title="示例工作台"
  subtitle="使用组织统一身份认证登录"
  action-label="使用统一账号登录"
  action-href=""
  action-icon="login"
  :error="errorMessage"
  @action="onLogin"
/>`

const codeAccessDenied = `<AccessDeniedScreen
  logo="pad"
  title="暂无「星辰研发站」访问权限"
  message="当前账号尚未开通该工作区权限，你可以切换到已授权平台，或前往账号中心查看权限状态。"
  :user="{ name: '林然' }"
  :platforms="platforms"
  account-url="https://example.com/account"
  account-label="前往账号中心"
  show-logout
  @select-platform="(p) => switchTo(p)"
  @logout="onLogout"
/>`

const loginPropsRows = [
  { name: 'logo', type: "'grid' | 'pad' | 'egg'", default: "'grid'", desc: '顶部 BrandLogo 图形变体。' },
  { name: 'title', type: 'string', default: '必填', desc: '登录卡片主标题（平台名称）。' },
  { name: 'subtitle', type: 'string', default: "''", desc: '辅助说明文案。' },
  { name: 'actionLabel', type: 'string', default: "'使用飞书登录'", desc: '主登录按钮文案，建议按业务接入方自定义。' },
  { name: 'actionHref', type: 'string', default: "'/api/auth/login'", desc: '登录跳转地址；传入空字符串时渲染为 <button> 仅触发 @action。' },
  { name: 'actionIcon', type: 'string', default: "'login'", desc: '按钮左侧 Material Symbols 图标名称，传空字符串可隐藏。' },
  { name: 'error', type: 'string', default: "''", desc: '非空时展示红色错误提示横幅（role="alert"）。' },
]

const loginEventsRows = [
  { name: 'action', params: '()', desc: '点击登录按钮或登录链接时触发。' },
]

const loginSlotsRows = [
  { name: 'default', desc: '位于标题区与错误提示/主按钮之间的扩展内容区。' },
]

const denyPropsRows = [
  { name: 'logo', type: "'grid' | 'pad' | 'egg'", default: "'grid'", desc: '顶部 BrandLogo 图形变体。' },
  { name: 'title', type: 'string', default: "'暂无访问权限'", desc: '受限页主标题。' },
  { name: 'message', type: 'string', default: "'当前账号尚未开通本平台权限，请联系管理员处理。'", desc: '受限原因与引导说明。' },
  { name: 'user', type: '{ name, avatar? } | null', default: 'null', desc: '当前已登录用户信息胶囊，帮助确认是否切错账号。' },
  { name: 'platforms', type: 'Array<{ key, name, url, desc?, logo?, icon? }>', default: '[]', desc: '可跳转的已授权平台快捷卡片列表。' },
  { name: 'accountUrl', type: 'string', default: "''", desc: '账号中心跳转链接；非空时展示主按钮。' },
  { name: 'accountLabel', type: 'string', default: "'账号中心'", desc: '账号中心主按钮文案。' },
  { name: 'showLogout', type: 'boolean', default: 'true', desc: '是否展示退出登录按钮。' },
]

const denyEventsRows = [
  { name: 'select-platform', params: '(platform: object)', desc: '点击任意可切换平台卡片时触发。' },
  { name: 'logout', params: '()', desc: '点击「退出登录」按钮时触发。' },
]

const denySlotsRows = [
  { name: 'default', desc: '位于平台列表与底部操作按钮之间的自定义区域。' },
]

// ── 2. UserMenu ─────────────────────────────────────────────────────────────
const DEMO_USER = {
  name: '林然',
  roleLabel: '管理员',
  subtitle: 'linran@example.com',
}

const USER_MENU_ITEMS = [
  { key: 'prefs', label: '偏好设置', icon: 'tune' },
  { key: 'shortcuts', label: '快捷键指南', icon: 'keyboard' },
  { key: 'clear-cache', label: '清理本地缓存', icon: 'delete_sweep', danger: true },
]

const userMenuLog = ref('点击顶栏右侧的用户菜单即可查看下拉项并触发事件回调。')

function onUserMenuSelect(item) {
  userMenuLog.value = `触发 @select：key="${item.key}"，label="${item.label}"${item.danger ? '（危险操作）' : ''}`
  toast(`已选择菜单项：${item.label}`, item.danger ? 'error' : 'info')
}

function onUserMenuLogout() {
  userMenuLog.value = '触发 @logout：已执行演示登出回调。'
  toast('已触发退出登录回调（演示模式）', 'info')
}

function onUserMenuStageClick(event) {
  const link = event.target?.closest?.('a.ge-um-item')
  if (!link) return
  event.preventDefault()
  userMenuLog.value = `点击账号中心链接：${link.getAttribute('href')}`
  toast('已拦截外链跳转（演示模式）', 'info')
}

const codeUserMenu = `<UserMenu
  :user="{ name: '林然', roleLabel: '管理员', subtitle: 'linran@example.com' }"
  account-url="https://example.com/account"
  account-label="账号与安全"
  append-return-to
  :items="[
    { key: 'prefs', label: '偏好设置', icon: 'tune' },
    { key: 'shortcuts', label: '快捷键指南', icon: 'keyboard' },
    { key: 'clear-cache', label: '清理本地缓存', icon: 'delete_sweep', danger: true },
  ]"
  @select="(item) => handleMenu(item)"
  @logout="handleLogout"
/>

<!-- 紧凑头像触发器 -->
<UserMenu :user="user" compact :items="items" @select="handleMenu" @logout="handleLogout" />`

const userMenuPropsRows = [
  { name: 'user', type: '{ name, avatar?, roleLabel?, subtitle? }', default: '必填', desc: '当前登录用户信息；无 avatar 时自动取姓名首字生成头像。' },
  { name: 'accountUrl', type: 'string', default: "''", desc: '账号中心链接；非空时在菜单首行显示入口。' },
  { name: 'accountLabel', type: 'string', default: "'账号与设置'", desc: '账号入口显示文案。' },
  { name: 'accountExternal', type: 'boolean', default: 'true', desc: '账号入口是否在新标签页打开并显示外链箭头。' },
  { name: 'appendReturnTo', type: 'boolean', default: 'false', desc: '是否在 accountUrl 上自动附加当前页面的 return_to 查询参数。' },
  { name: 'items', type: 'Array<{ key?, label, icon?, href?, external?, danger? }>', default: '[]', desc: '自定义菜单项列表；提供 href 时渲染为链接，否则渲染为按钮并派发 select。' },
  { name: 'showLogout', type: 'boolean', default: 'true', desc: '是否在菜单底部显示退出登录操作。' },
  { name: 'logoutLabel', type: 'string', default: "'退出登录'", desc: '底部退出按钮文案。' },
  { name: 'compact', type: 'boolean', default: 'false', desc: '紧凑模式：触发器隐藏姓名与角色胶囊，仅展示头像与下拉箭头。' },
]

const userMenuEventsRows = [
  { name: 'select', params: '(item: object)', desc: '点击自定义菜单项时触发并自动收起面板。' },
  { name: 'logout', params: '()', desc: '点击底部退出登录按钮时触发。' },
  { name: 'open-change', params: '(open: boolean)', desc: '菜单面板展开或收起时触发。' },
]

const userMenuExposeRows = [
  { name: 'open / close', signature: '() => void', desc: '通过模板 ref 命令式展开或关闭下拉菜单。' },
]

// ── 3. NotificationMenu & useNotificationCenter ─────────────────────────────
const notifMenuRef = ref(null)
const lastNotifMsg = ref('点击顶栏「通知」按钮展开浮层，支持分源切换、单条标已读与一键全部已读。')

function createSeedNotifications() {
  const now = Date.now()
  return [
    {
      id: 'n1',
      source: 'collab',
      level: 'action',
      title: '陈默在「星辰引擎」中指派了 1 项阻塞任务',
      body: '弱网重连场景偶发状态不同步，请协助复核日志并确认修复方案。',
      created_at: new Date(now - 5 * 60_000).toISOString(),
      read_at: null,
    },
    {
      id: 'n2',
      source: 'system',
      level: 'info',
      title: '版本 v2.4.0-rc1 自动构建已完成',
      body: '持续集成流水线 #418 通过全部 142 项单元测试，制品已归档。',
      created_at: new Date(now - 26 * 60_000).toISOString(),
      read_at: null,
    },
    {
      id: 'n3',
      source: 'collab',
      level: 'info',
      title: '苏禾在交互稿中新增了 3 条批注',
      body: '详情头部与阶段进度轨间距已给出标注建议，点击可查看定位。',
      created_at: new Date(now - 2 * 3_600_000).toISOString(),
      read_at: null,
    },
    {
      id: 'n4',
      source: 'system',
      level: 'action',
      title: 'Webhook 签名密钥将于 7 天后到期',
      body: '请及时前往系统配置中心完成密钥轮换，避免回调验签中断。',
      created_at: new Date(now - 4 * 3_600_000).toISOString(),
      read_at: null,
    },
    {
      id: 'n5',
      source: 'collab',
      level: 'info',
      title: '项目 Alpha 阶段评审已通过',
      body: '评审结论已归档，项目正式推进至「核心研发」阶段。',
      created_at: new Date(now - 26 * 3_600_000).toISOString(),
      read_at: new Date(now - 20 * 3_600_000).toISOString(),
    },
    {
      id: 'n6',
      source: 'system',
      level: 'info',
      title: '周期项目日报汇总已完成',
      body: '本周共归档 12 份项目进度日报，均已通过完整性校验。',
      created_at: new Date(now - 50 * 3_600_000).toISOString(),
      read_at: new Date(now - 46 * 3_600_000).toISOString(),
    },
  ]
}

let mockNotifStore = createSeedNotifications()

const {
  unread: notifUnread,
  unreadBySource: notifUnreadBySource,
  tab: notifTab,
  tabs: notifTabs,
  busy: notifBusy,
  displayItems: notifDisplayItems,
  hasUnread: notifHasUnread,
  emptyText: notifEmptyText,
  load: loadNotifs,
  markRead: markNotifRead,
  markAll: markAllNotifs,
  select: selectNotif,
} = useNotificationCenter({
  sources: [
    { key: 'system', label: '系统', shortLabel: '系统', fullLabel: '系统', tone: 'info' },
    { key: 'collab', label: '协作', shortLabel: '协作', fullLabel: '协作' },
  ],
  currentSource: 'collab',
  storageKey: '',
  enableDesktopPush: false,
  async fetchList() {
    const unreadBySource = { system: 0, collab: 0 }
    let unread = 0
    for (const item of mockNotifStore) {
      if (!item.read_at) {
        unread += 1
        unreadBySource[item.source] = (unreadBySource[item.source] || 0) + 1
      }
    }
    return {
      items: mockNotifStore.map((item) => ({ ...item })),
      unread,
      unreadBySource,
    }
  },
  async markOne(n) {
    const found = mockNotifStore.find((item) => item.id === n.id)
    if (found && !found.read_at) found.read_at = new Date().toISOString()
  },
  async markAll(source) {
    const nowIso = new Date().toISOString()
    for (const item of mockNotifStore) {
      if (!item.read_at && (!source || item.source === source)) {
        item.read_at = nowIso
      }
    }
  },
  onNavigate(n) {
    lastNotifMsg.value = `已点击通知「${n.title}」（已自动标记为已读）`
    toast(`打开通知：${n.title}`, 'info')
  },
})

async function resetNotifDemo() {
  mockNotifStore = createSeedNotifications()
  notifTab.value = 'all'
  await loadNotifs()
  lastNotifMsg.value = '已重置 6 条示例通知（含 4 条未读：系统 2 条、协作 2 条）。'
  toast('已重置未读通知数据', 'success')
}

onMounted(() => {
  loadNotifs()
})

const codeNotifMenu = `const {
  unread, tab, tabs, busy, displayItems, hasUnread, emptyText,
  load, markRead, markAll, select,
} = useNotificationCenter({
  sources: [
    { key: 'system', label: '系统', tone: 'info' },
    { key: 'collab', label: '协作' },
  ],
  currentSource: 'collab',
  fetchList: () => api.listNotifications(),
  markOne: (n) => api.markRead(n.id),
  markAll: (src) => api.markAllRead(src),
  onNavigate: (n) => router.go(n.link),
})

// 模板中直接绑定
<NotificationMenu
  v-model:active-tab="tab"
  :items="displayItems"
  :unread="unread"
  :tabs="tabs"
  :has-unread="hasUnread"
  :busy="busy"
  :empty-text="emptyText"
  @select="select"
  @mark-read="markRead"
  @mark-all="markAll"
/>`

const notifPropsRows = [
  { name: 'items', type: 'Array<{ key, title, body?, timeLabel?, unread?, actionTag?, sourceTag?, sourceTone?, external? }>', default: '[]', desc: '格式化后的通知展示项列表（推荐由 useNotificationCenter 的 displayItems 提供）。' },
  { name: 'unread', type: 'number', default: '0', desc: '触发按钮与面板头部显示的未读总数（超过 99 自动展示 99+）。' },
  { name: 'tabs', type: 'Array<{ key, label, count? }>', default: '[]', desc: '顶部来源筛选标签栏。' },
  { name: 'activeTab', type: 'string', default: "''", desc: '当前激活标签 key，支持 v-model:activeTab。' },
  { name: 'hasUnread', type: 'boolean', default: 'false', desc: '当前视图是否存在未读项，用于控制「全部已读」按钮显示。' },
  { name: 'readonly', type: 'boolean', default: 'false', desc: '只读模式，隐藏「已读」与「全部已读」操作按钮。' },
  { name: 'busy', type: 'boolean', default: 'false', desc: '标记已读请求进行中状态，禁用操作按钮防止重复提交。' },
  { name: 'title / triggerLabel / emptyText', type: 'string', default: "'通知中心' / '通知' / '暂无通知'", desc: '面板标题、触发按钮文字与空状态提示文案。' },
  { name: 'browserSupported / browserPermission', type: 'boolean / string', default: "false / 'unsupported'", desc: '浏览器桌面通知能力与授权状态（default / granted / denied）。' },
  { name: 'browserPromptText / browserBlockedText', type: 'string', default: '默认中文提示', desc: '未授权或被浏览器拦截时的引导条文案。' },
]

const notifEventsRows = [
  { name: 'update:activeTab', params: '(tabKey: string)', desc: '点击分源标签切换筛选时触发。' },
  { name: 'select', params: '(item: object)', desc: '点击某条通知主体时触发并自动收起浮层。' },
  { name: 'mark-read', params: '(item: object)', desc: '点击单条右侧「已读」按钮时触发（不关闭浮层）。' },
  { name: 'mark-all', params: '()', desc: '点击面板右上角「全部已读」时触发。' },
  { name: 'enable-browser', params: '()', desc: '点击桌面通知引导条中的「开启」按钮时触发。' },
  { name: 'open-change', params: '(open: boolean)', desc: '浮层展开或关闭时触发。' },
]

const notifComposableRows = [
  { name: 'useNotificationCenter(options)', signature: '{ fetchList, markOne, markAll, sources, currentSource, ... }', desc: '通用通知中心状态机，封装分源统计、相对时间格式化、乐观已读回滚与可选桌面推送。' },
  { name: 'displayItems / tabs / unread', signature: 'ComputedRef / Ref', desc: '可直接透传给 NotificationMenu 的响应式列表、标签栏与未读计数。' },
  { name: 'load / markRead / markAll / select', signature: 'async (...args) => Promise<void>', desc: '加载通知、乐观单条标已读（失败自动刷新回滚）、批量标已读与点击跳转处理。' },
]

// ── 4. AnnotateControls ─────────────────────────────────────────────────────
const annotEditing = ref(false)
const annotHideLayers = ref(false)
const annotMyCount = ref(2)
const annotOtherCount = ref(3)
const annotPeerCount = ref(1)

const annotPersistentCount = computed(() => annotMyCount.value + annotOtherCount.value)

function onToggleAnnotEdit() {
  annotEditing.value = !annotEditing.value
  toast(annotEditing.value ? '已进入批注编辑态（演示禁用全局快捷键）' : '已退出批注编辑态', 'info')
}

function onToggleAnnotLayers() {
  annotHideLayers.value = !annotHideLayers.value
  toast(annotHideLayers.value ? '已隐藏批注图层' : '已显示批注图层', 'info')
}

function onClearMyAnnot() {
  const prev = annotMyCount.value
  annotMyCount.value = 0
  toast(`已清空我在本页的 ${prev} 条持久标注`, 'success')
}

function addMyAnnot() {
  annotMyCount.value += 1
  if (annotHideLayers.value) annotHideLayers.value = false
}

function removeMyAnnot() {
  if (annotMyCount.value > 0) annotMyCount.value -= 1
}

function cyclePeerCount() {
  annotPeerCount.value = (annotPeerCount.value + 1) % 3
}

function resetAnnotDemo() {
  annotEditing.value = false
  annotHideLayers.value = false
  annotMyCount.value = 2
  annotOtherCount.value = 3
  annotPeerCount.value = 1
}

const codeAnnotateControls = `<AnnotateControls
  :editing="editing"
  :hide-layers="hideLayers"
  :persistent-count="myCount + peerSavedCount"
  :peer-count="onlinePeers"
  :my-count="myCount"
  show-clear
  :shortcut="false"
  @toggle-edit="editing = !editing"
  @toggle-layers="hideLayers = !hideLayers"
  @clear="clearMyStrokes"
/>`

const annotPropsRows = [
  { name: 'editing', type: 'boolean', default: 'false', desc: '是否处于批注编辑态（切换 filled/outlined 样式与图标文案）。' },
  { name: 'hideLayers', type: 'boolean', default: 'false', desc: '是否隐藏当前页面的批注图层，切换眼睛图标显隐状态。' },
  { name: 'persistentCount', type: 'number', default: '0', desc: '当前页持久化标注总数；非编辑态且无在线协作者时显示数字徽标。' },
  { name: 'peerCount', type: 'number', default: '0', desc: '当前在线协作者人数；> 0 时在按钮右侧展示实时绿点指示器。' },
  { name: 'myCount', type: 'number', default: '0', desc: '当前用户自己在本页的持久标注数，用于决定清空按钮是否可见。' },
  { name: 'showClear', type: 'boolean', default: 'false', desc: '是否允许展示「清空我的持久标注」按钮（同时要求 editing 为 true 且 myCount > 0）。' },
  { name: 'editTitle / doneTitle', type: 'string', default: "'开启全页标注（快捷键 D）' / '完成标注（Esc / D）'", desc: '未编辑态与编辑态的鼠标悬停提示文案。' },
  { name: 'shortcut', type: 'boolean', default: 'false', desc: '是否启用全局快捷键（D 切换编辑态、Esc 退出编辑态；自动避开输入框与已打开弹窗）。' },
  { name: 'suppressed', type: 'boolean', default: 'false', desc: '临时抑制全局快捷键响应。' },
]

const annotEventsRows = [
  { name: 'toggle-edit', params: '()', desc: '点击主按钮或触发快捷键切换编辑态时派发。' },
  { name: 'toggle-layers', params: '()', desc: '点击图层显隐眼睛按钮时派发。' },
  { name: 'clear', params: '()', desc: '点击清空本人持久标注图标按钮时派发。' },
]
</script>

<template>
  <!-- 1. LoginScreen & AccessDeniedScreen -->
  <template v-if="section === 'auth-screens'">
    <DemoBlock
      title="LoginScreen 极简单页登录视图"
      description="居中卡片结构，内置 BrandLogo、可选错误告警横幅与按钮/链接双形态。下方内嵌在定高容器内预览（实际全屏使用默认占满 100dvh）。"
      :code="codeLoginScreen"
      :padded="false"
    >
      <template #controls>
        <SegmentedTabs v-model="loginLogo" :items="LOGO_TABS" size="sm" aria-label="切换登录页标识" />
        <div class="ac-toggle-item">
          <span class="ac-toggle-lbl">错误提示</span>
          <M3Switch v-model="showLoginError" size="sm" aria-label="切换登录错误提示" />
        </div>
      </template>

      <div class="ac-auth-stage">
        <LoginScreen
          :logo="loginLogo"
          title="示例工作台"
          subtitle="使用组织统一身份认证登录"
          action-label="使用统一账号登录"
          action-href=""
          action-icon="login"
          :error="showLoginError ? '当前会话已过期，请重新完成身份验证。' : ''"
          @action="toast('已触发 LoginScreen @action 登录回调', 'info')"
        />
      </div>
    </DemoBlock>

    <DemoBlock
      title="AccessDeniedScreen 无权限引导页"
      description="展示当前登录身份胶囊、可切换的已授权平台卡片、账号中心主入口与退出登录按钮。"
      :code="codeAccessDenied"
      :padded="false"
    >
      <div class="ac-auth-stage ac-deny-stage" @click="onDenyStageClick">
        <AccessDeniedScreen
          logo="pad"
          title="暂无「星辰研发站」访问权限"
          message="当前账号尚未开通该工作区权限，你可以切换到已授权平台，或前往账号中心查看权限状态。"
          :user="{ name: '林然' }"
          :platforms="DENY_PLATFORMS"
          account-url="https://example.com/account"
          account-label="前往账号中心"
          show-logout
          @select-platform="(p) => toast(`触发 @select-platform：切换至「${p.name}」`, 'info')"
          @logout="toast('触发 @logout：退出当前登录态', 'info')"
        />
      </div>
    </DemoBlock>

    <ApiTable title="LoginScreen Props" kind="props" :rows="loginPropsRows" />
    <ApiTable title="LoginScreen Events" kind="events" :rows="loginEventsRows" />
    <ApiTable title="LoginScreen Slots" kind="slots" :rows="loginSlotsRows" />
    <ApiTable title="AccessDeniedScreen Props" kind="props" :rows="denyPropsRows" />
    <ApiTable title="AccessDeniedScreen Events" kind="events" :rows="denyEventsRows" />
    <ApiTable title="AccessDeniedScreen Slots" kind="slots" :rows="denySlotsRows" />
  </template>

  <!-- 2. UserMenu -->
  <template v-else-if="section === 'user-menu'">
    <DemoBlock
      title="UserMenu 标准态与紧凑态顶栏预览"
      description="支持外部账号入口（可选自动附加 return_to）、自定义功能菜单项、危险操作着色以及 Esc / 外部点击自动收起。"
      :code="codeUserMenu"
      surface="subtle"
    >
      <div class="ac-topbar-stage" @click="onUserMenuStageClick">
        <header class="ac-mock-topbar">
          <div class="ac-mock-brand">
            <BrandLogo variant="grid" :size="20" />
            <strong>示例工作台</strong>
          </div>
          <div class="ac-mock-right">
            <span class="ac-mode-tag">标准</span>
            <UserMenu
              :user="DEMO_USER"
              account-url="https://example.com/account"
              account-label="账号与安全"
              append-return-to
              :items="USER_MENU_ITEMS"
              @select="onUserMenuSelect"
              @logout="onUserMenuLogout"
            />
            <span class="ac-mode-sep" aria-hidden="true" />
            <span class="ac-mode-tag">紧凑</span>
            <UserMenu
              :user="DEMO_USER"
              compact
              account-url="https://example.com/account"
              account-label="账号与安全"
              :items="USER_MENU_ITEMS"
              @select="onUserMenuSelect"
              @logout="onUserMenuLogout"
            />
          </div>
        </header>

        <div class="ac-stage-body">
          <div class="ac-event-log">
            <StatusBadge tone="info" dot size="sm">实时回调</StatusBadge>
            <span class="doc-note">{{ userMenuLog }}</span>
          </div>
          <p class="ac-stage-tip">
            提示：分别点击右上角「标准」与「紧凑」触发器，可体验菜单展开动画、外链入口、自定义项与危险项样式。
          </p>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="UserMenu Props" kind="props" :rows="userMenuPropsRows" />
    <ApiTable title="UserMenu Events" kind="events" :rows="userMenuEventsRows" />
    <ApiTable title="UserMenu 实例方法（defineExpose）" kind="functions" :rows="userMenuExposeRows" />
  </template>

  <!-- 3. NotificationMenu -->
  <template v-else-if="section === 'notification-menu'">
    <DemoBlock
      title="NotificationMenu + useNotificationCenter 联动演示"
      description="内置 6 条多来源模拟通知（系统 / 协作，含「需处理」动作标签与外链标记），支持按标签筛选、单条乐观标已读、一键全部已读与数据重置。"
      :code="codeNotifMenu"
      surface="subtle"
    >
      <template #controls>
        <button type="button" class="m3-btn tonal sm" @click.stop="notifMenuRef?.open()">
          <span class="ms sm" aria-hidden="true">notifications</span>
          <span>展开通知面板</span>
        </button>
        <button type="button" class="m3-btn outlined sm" @click="resetNotifDemo">
          <span class="ms sm" aria-hidden="true">restart_alt</span>
          <span>重置未读数据</span>
        </button>
      </template>

      <div class="doc-col">
        <header class="ac-mock-topbar ac-topbar-card">
          <div class="ac-mock-brand">
            <BrandLogo variant="pad" :size="20" />
            <strong>星辰协作空间</strong>
          </div>
          <div class="ac-mock-right">
            <NotificationMenu
              ref="notifMenuRef"
              v-model:active-tab="notifTab"
              :items="notifDisplayItems"
              :unread="notifUnread"
              :tabs="notifTabs"
              :has-unread="notifHasUnread"
              :busy="notifBusy"
              :empty-text="notifEmptyText"
              @select="selectNotif"
              @mark-read="markNotifRead"
              @mark-all="markAllNotifs"
            />
          </div>
        </header>

        <div class="ac-notif-summary">
          <div class="doc-row">
            <span class="doc-state-pill">总未读：{{ notifUnread }}</span>
            <span class="doc-state-pill">系统未读：{{ notifUnreadBySource.system || 0 }}</span>
            <span class="doc-state-pill">协作未读：{{ notifUnreadBySource.collab || 0 }}</span>
            <span class="doc-state-pill">当前 Tab：{{ notifTab }}</span>
          </div>
          <p class="doc-note">{{ lastNotifMsg }}</p>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="NotificationMenu Props" kind="props" :rows="notifPropsRows" />
    <ApiTable title="NotificationMenu Events" kind="events" :rows="notifEventsRows" />
    <ApiTable title="useNotificationCenter 状态机 API" kind="functions" :rows="notifComposableRows" />
  </template>

  <!-- 4. AnnotateControls -->
  <template v-else-if="section === 'annotate-controls'">
    <DemoBlock
      title="AnnotateControls 画布批注工具栏演示"
      description="在模拟画布顶栏中交互切换编辑态、图层显隐、标注计数与清空操作（本示例显式设置 :shortcut='false' 以免全局 D/Esc 快捷键干扰文档检索）。"
      :code="codeAnnotateControls"
      surface="subtle"
    >
      <template #controls>
        <button type="button" class="m3-btn outlined sm" @click="resetAnnotDemo">
          <span class="ms sm" aria-hidden="true">restart_alt</span>
          <span>重置状态</span>
        </button>
      </template>

      <div class="ac-canvas-shell" :class="{ 'is-editing': annotEditing }">
        <header class="ac-mock-topbar">
          <div class="ac-mock-brand">
            <span class="ms sm" aria-hidden="true">layers</span>
            <strong>项目 Alpha · 交互评审画布</strong>
            <StatusBadge v-if="annotEditing" tone="accent" dot size="sm">编辑中</StatusBadge>
            <StatusBadge v-else-if="annotHideLayers" tone="warning" size="sm">图层已隐藏</StatusBadge>
            <StatusBadge v-else tone="success" size="sm">浏览模式</StatusBadge>
          </div>

          <div class="ac-mock-right">
            <AnnotateControls
              :editing="annotEditing"
              :hide-layers="annotHideLayers"
              :persistent-count="annotPersistentCount"
              :peer-count="annotPeerCount"
              :my-count="annotMyCount"
              show-clear
              :shortcut="false"
              @toggle-edit="onToggleAnnotEdit"
              @toggle-layers="onToggleAnnotLayers"
              @clear="onClearMyAnnot"
            />
          </div>
        </header>

        <div class="ac-canvas-stage">
          <div class="ac-canvas-wireframe">
            <div class="ac-wire-head">
              <span>示例界面预览区</span>
              <span class="mono-num">总标注 {{ annotPersistentCount }}（本人 {{ annotMyCount }} · 他人 {{ annotOtherCount }}）</span>
            </div>

            <div v-if="!annotHideLayers && annotPersistentCount > 0" class="ac-strokes-wrap">
              <span
                v-for="i in annotMyCount"
                :key="`mine-${i}`"
                class="ac-stroke-pin is-mine"
              >
                <span class="ms sm" aria-hidden="true">draw</span>
                <span>我的标注 #{{ i }}</span>
              </span>
              <span
                v-for="j in annotOtherCount"
                :key="`other-${j}`"
                class="ac-stroke-pin"
              >
                <span class="ms sm" aria-hidden="true">group</span>
                <span>协作者标注 #{{ j }}</span>
              </span>
            </div>
            <p v-else-if="annotHideLayers" class="doc-note">
              批注图层当前已隐藏，点击顶栏眼睛图标可重新显示全部标注。
            </p>
            <p v-else class="doc-note">
              当前画布暂无持久标注，点击下方按钮可模拟新增标注。
            </p>
          </div>

          <div class="ac-canvas-controls">
            <button type="button" class="m3-btn tonal sm" @click="addMyAnnot">
              <span class="ms sm" aria-hidden="true">add</span>
              <span>新增 1 条本人标注</span>
            </button>
            <button
              type="button"
              class="m3-btn outlined sm"
              :disabled="annotMyCount === 0"
              @click="removeMyAnnot"
            >
              <span class="ms sm" aria-hidden="true">remove</span>
              <span>减少本人标注</span>
            </button>
            <button type="button" class="m3-btn outlined sm" @click="cyclePeerCount">
              <span class="ms sm" aria-hidden="true">group</span>
              <span>切换在线协作者（当前 {{ annotPeerCount }} 人）</span>
            </button>
          </div>

          <div class="doc-row">
            <span class="doc-state-pill">editing={{ annotEditing }}</span>
            <span class="doc-state-pill">hideLayers={{ annotHideLayers }}</span>
            <span class="doc-state-pill">myCount={{ annotMyCount }}</span>
            <span class="doc-state-pill">persistentCount={{ annotPersistentCount }}</span>
            <span class="doc-state-pill">peerCount={{ annotPeerCount }}</span>
          </div>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="AnnotateControls Props" kind="props" :rows="annotPropsRows" />
    <ApiTable title="AnnotateControls Events" kind="events" :rows="annotEventsRows" />
  </template>
</template>

<style scoped>
.ac-toggle-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.ac-toggle-lbl {
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
  white-space: nowrap;
}

.ac-auth-stage :deep(.ge-login-wrap) {
  min-height: 360px;
}

.ac-deny-stage :deep(.ge-deny-wrap) {
  min-height: 440px;
}

.ac-topbar-stage {
  border: 1px solid var(--ss-line);
  border-radius: var(--ss-radius-md);
  background: var(--md-sys-color-surface);
  min-height: 296px;
  display: flex;
  flex-direction: column;
}

.ac-mock-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  min-height: 52px;
  padding: 8px 16px;
  border-bottom: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-lowest);
}

.ac-topbar-card {
  border: 1px solid var(--ss-line);
  border-radius: var(--ss-radius-md);
}

.ac-mock-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: var(--md-sys-color-on-surface);
}

.ac-mock-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.ac-mode-tag {
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-faint);
}

.ac-mode-sep {
  width: 1px;
  height: 18px;
  background: var(--ss-line);
  margin: 0 2px;
}

.ac-stage-body {
  flex: 1;
  padding: 18px 16px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 10px;
}

.ac-event-log {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 12px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
}

.ac-stage-tip {
  margin: 0;
  font-size: 12px;
  color: var(--md-sys-color-on-surface-faint);
}

.ac-notif-summary {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface);
}

.ac-canvas-shell {
  border: 1px solid var(--ss-line);
  border-radius: var(--ss-radius-md);
  background: var(--md-sys-color-surface);
  overflow: hidden;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.ac-canvas-shell.is-editing {
  border-color: var(--md-sys-color-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--md-sys-color-primary) 18%, transparent);
}

.ac-canvas-stage {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ac-canvas-wireframe {
  padding: 16px;
  border-radius: var(--ss-radius-md);
  border: 1px dashed var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-low);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ac-wire-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
}

.ac-strokes-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ac-stroke-pin {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: var(--ss-radius-pill);
  border: 1px solid var(--ss-line-strong);
  background: var(--md-sys-color-surface);
  font-size: 12px;
  color: var(--md-sys-color-on-surface-variant);
}

.ac-stroke-pin.is-mine {
  border-color: color-mix(in srgb, var(--md-sys-color-primary) 42%, transparent);
  background: color-mix(in srgb, var(--md-sys-color-primary) 10%, var(--md-sys-color-surface));
  color: var(--md-sys-color-on-surface);
  font-weight: 500;
}

.ac-canvas-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
