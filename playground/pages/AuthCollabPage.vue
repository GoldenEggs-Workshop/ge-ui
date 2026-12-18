<script setup>
import { onMounted, ref } from 'vue'
import {
  AccessDeniedScreen,
  BrandLogo,
  Button,
  LoginScreen,
  NotificationMenu,
  SegmentedTabs,
  StatusBadge,
  Switch,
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
  locale: { type: String, default: 'zh-CN' },
})

defineEmits(['navigate', 'open-palette', 'update:locale'])

// ── 1. LoginScreen & AccessDeniedScreen ─────────────────────────────────────
const showLoginError = ref(false)
const loginLogo = ref('grid')

const LOGO_TABS = [
  { value: 'grid', label: 'grid' },
  { value: 'pass', label: 'pass' },
  { value: 'flask', label: 'flask' },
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
  action-href=""
  action-icon="login"
  :error="errorMessage"
  @action="onLogin"
/>`

const codeAccessDenied = `<AccessDeniedScreen
  logo="flask"
  title="暂无「星辰研发站」访问权限"
  message="当前账号尚未开通该工作区权限，你可以切换到已授权平台，或前往账号中心查看权限状态。"
  :user="{ name: '林然' }"
  :platforms="platforms"
  account-url="https://example.com/account"
  show-logout
  @select-platform="(p) => switchTo(p)"
  @logout="onLogout"
/>`

const loginPropsRows = [
  { name: 'logo', type: "'grid' | 'pass' | 'flask' | 'egg'", default: "'grid'", desc: '顶部 BrandLogo 图形变体（亦支持 #logo 插槽完全替换）。' },
  { name: 'title', type: 'string', default: '必填', desc: '登录卡片主标题（平台名称）。' },
  { name: 'subtitle', type: 'string', default: "''", desc: '辅助说明文案。' },
  { name: 'actionLabel', type: 'string', default: 'locale.login.actionLabel', desc: '主登录按钮文案（留空自动随 ConfigProvider 切换「立即登录 / Sign in」）。' },
  { name: 'actionHref', type: 'string', default: "'/api/auth/login'", desc: '登录跳转地址；传入空字符串时渲染为 <button> 仅触发 @action。' },
  { name: 'actionIcon', type: 'string', default: "'login'", desc: '按钮左侧 Material Symbols 图标名称，传空字符串可隐藏。' },
  { name: 'error', type: 'string', default: "''", desc: '非空时展示红色错误提示横幅（role="alert"）。' },
]

const loginEventsRows = [
  { name: 'action', params: '()', desc: '点击登录按钮或登录链接时触发。' },
]

const loginSlotsRows = [
  { name: 'logo', desc: '自定义顶部品牌图标，作用域参数 { size }。' },
  { name: 'default', desc: '位于标题区与错误提示/主按钮之间的扩展内容区。' },
]

const denyPropsRows = [
  { name: 'logo', type: "'grid' | 'pass' | 'flask' | 'egg'", default: "'grid'", desc: '顶部 BrandLogo 图形变体（亦支持 #logo 插槽）。' },
  { name: 'title / message', type: 'string', default: 'locale.accessDenied.*', desc: '受限页主标题与引导说明（留空自动随语言包切换）。' },
  { name: 'user', type: '{ name, avatar? } | null', default: 'null', desc: '当前已登录用户信息胶囊（内置 Avatar），帮助确认是否切错账号。' },
  { name: 'platforms', type: 'Array<{ key, name, url, desc?, logo?, icon? }>', default: '[]', desc: '可跳转的已授权平台快捷卡片列表。' },
  { name: 'accountUrl / accountLabel / logoutLabel', type: 'string', default: "'' / locale.*", desc: '账号中心链接、主按钮文案与退出登录按钮文案。' },
  { name: 'showLogout', type: 'boolean', default: 'true', desc: '是否展示退出登录按钮。' },
]

const denyEventsRows = [
  { name: 'select-platform', params: '(platform: object)', desc: '点击任意可切换平台卡片时触发。' },
  { name: 'logout', params: '()', desc: '点击退出登录按钮时触发。' },
]

const denySlotsRows = [
  { name: 'logo', desc: '自定义顶部品牌图标，作用域参数 { size }。' },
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
  { name: 'user', type: '{ name, avatar?, roleLabel?, subtitle? }', default: '必填', desc: '当前登录用户信息；内置 Avatar 在无图时自动生成姓名首字占位。' },
  { name: 'accountUrl / accountLabel', type: 'string', default: "'' / locale.shell.accountCenter", desc: '账号中心链接与入口文案（留空随语言包切换）。' },
  { name: 'accountExternal / appendReturnTo', type: 'boolean', default: 'true / false', desc: '是否新标签页打开及是否自动附加当前页 return_to 参数。' },
  { name: 'items', type: 'Array<{ key?, label, icon?, href?, external?, danger? }>', default: '[]', desc: '自定义菜单项列表；提供 href 时渲染为链接，否则触发 select。' },
  { name: 'showLogout / logoutLabel', type: 'boolean / string', default: 'true / locale.shell.logout', desc: '是否显示底部退出登录操作及其文案。' },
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
      title: '陈默在「星辰组件体系」中指派了 1 项阻塞任务',
      body: '弱网重连场景偶发状态不同步，请协助复核日志并确认修复方案。',
      created_at: new Date(now - 5 * 60_000).toISOString(),
      read_at: null,
    },
    {
      id: 'n2',
      source: 'system',
      level: 'info',
      title: '版本 v1.0.0-rc.2 自动构建已完成',
      body: '持续集成流水线 #418 通过全部 142 项单元测试，制品已归档。',
      created_at: new Date(now - 26 * 60_000).toISOString(),
      read_at: null,
    },
    {
      id: 'n3',
      source: 'collab',
      level: 'info',
      title: '苏禾在设计规范中新增了 3 条评审意见',
      body: '详情头部与阶段进度轨间距已给出调整建议，点击可查看定位。',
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
      title: '周期版本摘要汇总已完成',
      body: '本周共归档 12 份版本发布摘要，均已通过完整性校验。',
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
  { name: 'items', type: 'NotificationEntry[]', default: '[]', desc: '格式化后的通知展示项列表（推荐由 useNotificationCenter 的 displayItems 提供）。' },
  { name: 'unread', type: 'number', default: '0', desc: '触发按钮与面板头部显示的未读总数（超过 99 自动展示 99+）。' },
  { name: 'tabs / activeTab', type: 'NotificationTabItem[] / string', default: "[] / ''", desc: '顶部来源筛选标签栏及当前激活标签 key（支持 v-model:activeTab）。' },
  { name: 'hasUnread / readonly / busy', type: 'boolean', default: 'false', desc: '控制「全部已读」可见性、只读隐藏操作按钮与请求中禁用态。' },
  { name: 'title / triggerLabel / emptyText', type: 'string', default: 'locale.notifications.*', desc: '面板标题、触发按钮文字与空状态提示文案（默认随 ConfigProvider 切换）。' },
  { name: 'browserSupported / browserPermission / browserPromptText / browserBlockedText', type: 'boolean / string', default: 'locale.notifications.*', desc: '浏览器桌面通知授权状态及引导文案。' },
]

const notifEventsRows = [
  { name: 'update:activeTab', params: '(tabKey: string)', desc: '点击分源标签切换筛选时触发。' },
  { name: 'select', params: '(item: NotificationEntry)', desc: '点击某条通知主体时触发并自动收起浮层。' },
  { name: 'mark-read', params: '(item: NotificationEntry)', desc: '点击单条右侧「已读」按钮时触发（不关闭浮层）。' },
  { name: 'mark-all', params: '()', desc: '点击面板右上角「全部已读」时触发。' },
  { name: 'enable-browser', params: '()', desc: '点击桌面通知引导条中的开启按钮时触发。' },
  { name: 'open-change', params: '(open: boolean)', desc: '浮层展开或关闭时触发（defineExpose 同时暴露 open / close）。' },
]

const notifComposableRows = [
  { name: 'useNotificationCenter(options)', signature: '{ fetchList, markOne, markAll, sources, currentSource, locale?, ... }', desc: '通用通知中心状态机，封装分源统计、相对时间格式化、乐观已读回滚与可选桌面推送。' },
  { name: 'displayItems / tabs / unread', signature: 'ComputedRef / Ref', desc: '可直接透传给 NotificationMenu 的响应式列表、标签栏与未读计数。' },
  { name: 'load / markRead / markAll / select', signature: 'async (...args) => Promise<void>', desc: '加载通知、乐观单条标已读（失败自动刷新回滚）、批量标已读与点击跳转处理。' },
]
</script>

<template>
  <!-- 1. LoginScreen & AccessDeniedScreen -->
  <template v-if="section === 'auth-screens'">
    <DemoBlock
      title="LoginScreen 极简单页登录视图"
      description="居中卡片结构，内置 BrandLogo（支持 #logo 插槽）、可选错误告警横幅与按钮/链接双形态；默认按钮文案自动跟随 ConfigProvider 双语切换。"
      :code="codeLoginScreen"
      :padded="false"
    >
      <template #controls>
        <SegmentedTabs v-model="loginLogo" :items="LOGO_TABS" size="sm" aria-label="切换登录页标识" />
        <Switch v-model="showLoginError" size="sm" label="错误提示" />
      </template>

      <div class="ac-auth-stage">
        <LoginScreen
          :logo="loginLogo"
          title="示例工作台"
          subtitle="使用组织统一身份认证登录"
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
          logo="flask"
          title="暂无「星辰研发站」访问权限"
          message="当前账号尚未开通该工作区权限，你可以切换到已授权平台，或前往账号中心查看权限状态。"
          :user="{ name: '林然' }"
          :platforms="DENY_PLATFORMS"
          account-url="https://example.com/account"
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
  <template v-else>
    <DemoBlock
      title="NotificationMenu + useNotificationCenter 联动演示"
      description="内置 6 条多来源模拟通知（系统 / 协作，含「需处理」动作标签），支持按标签筛选、单条乐观标已读、一键全部已读与数据重置。"
      :code="codeNotifMenu"
      surface="subtle"
    >
      <template #controls>
        <Button variant="tonal" size="sm" icon="notifications" @click.stop="notifMenuRef?.open()">
          展开通知面板
        </Button>
        <Button variant="outlined" size="sm" icon="restart_alt" @click="resetNotifDemo">
          重置未读数据
        </Button>
      </template>

      <div class="doc-col">
        <header class="ac-mock-topbar ac-topbar-card">
          <div class="ac-mock-brand">
            <BrandLogo variant="flask" :size="20" />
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
</template>

<style scoped>
.ac-auth-stage :deep(.ge-login-wrap) {
  min-height: 360px;
}

.ac-deny-stage :deep(.ge-deny-wrap) {
  min-height: 440px;
}

.ac-topbar-stage {
  border: 1px solid var(--ge-border);
  border-radius: var(--ge-radius-md);
  background: var(--ge-bg);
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
  border-bottom: 1px solid var(--ge-border);
  background: var(--ge-surface-lowest);
}

.ac-topbar-card {
  border: 1px solid var(--ge-border);
  border-radius: var(--ge-radius-md);
}

.ac-mock-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: var(--ge-fg);
}

.ac-mock-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.ac-mode-tag {
  font-size: 11.5px;
  color: var(--ge-fg-faint);
}

.ac-mode-sep {
  width: 1px;
  height: 18px;
  background: var(--ge-border);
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
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
}

.ac-stage-tip {
  margin: 0;
  font-size: 12px;
  color: var(--ge-fg-faint);
}

.ac-notif-summary {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-bg);
}
</style>
