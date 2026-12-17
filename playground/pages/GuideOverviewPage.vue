<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import pkg from '../../package.json'
import iconManifest from '../iconfont-manifest.json'
import {
  EmptyState,
  InlineBanner,
  M3Switch,
  MetricStrip,
  SearchInput,
  StatusBadge,
  buildPageNumbers,
  formatRelativeTime,
  paginateItems,
  toast,
} from '../../index.js'
import DemoBlock from '../components/DemoBlock.vue'
import ApiTable from '../components/ApiTable.vue'

const props = defineProps({
  section: { type: String, required: true },
  theme: { type: String, default: 'light' },
  accent: { type: String, default: 'mono' },
})

const emit = defineEmits(['navigate', 'open-palette'])

// ---------------------------------------------------------------------------
// Shared clipboard helper
// ---------------------------------------------------------------------------
async function copyText(text, successMsg = '已复制到剪贴板') {
  try {
    await navigator.clipboard.writeText(text)
    toast(successMsg, 'success')
  } catch {
    toast('复制失败，请手动选中复制', 'error')
  }
}

// ---------------------------------------------------------------------------
// 1. Getting Started
// ---------------------------------------------------------------------------
const OVERVIEW_METRICS = [
  { key: 'components', label: '内置组件', value: 45, sub: '表单、布局、弹窗、成员与详情' },
  { key: 'deps', label: '运行时第三方依赖', value: 0, sub: '仅依赖 vue ^3.5 对等包' },
  { key: 'esm', label: '纯源码直出', value: 'Vue 3.5+', sub: '原生 ESM，Vite 自动 Tree-Shake', mono: false },
  { key: 'layer', label: '浮层渲染引擎', value: 'Top-Layer', sub: 'Popover API + Teleport 不裁切', mono: false },
]

const QUICK_LINKS = [
  { id: 'm3-select', title: 'M3Select', icon: 'unfold_more', desc: 'Top-Layer 下拉选择器，键盘导航与 >10 项自动搜索' },
  { id: 'm3-dialog', title: 'M3Dialog', icon: 'web_asset', desc: '模态对话框，内置焦点圈禁、关闭回焦与移动端底抽屉' },
  { id: 'settings-layout', title: 'SettingsLayout', icon: 'settings', desc: '全宽无框左分割线设置布局，支持脏状态与移动端钻入' },
  { id: 'metric-strip', title: 'MetricStrip', icon: 'bar_chart', desc: '单条细线分隔 KPI 指标带，替代冗余多卡片堆叠' },
  { id: 'member-table', title: 'MemberTable', icon: 'group', desc: '统一成员列表，内置搜索、筛选插槽、分页与多选批量栏' },
  { id: 'detail-hero', title: 'DetailHero', icon: 'linear_scale', desc: '详情页统一头部与离散步数阶段进度轨' },
]

const INSTALL_PKG_CODE = `{
  "dependencies": {
    "@goldeneggs/ui": "^${pkg.version}",
    "vue": "^3.5.44"
  }
}`

const MAIN_JS_CODE = `import { createApp } from 'vue'
import '@goldeneggs/ui/styles' // 等价于 tokens.css + base.css
import './iconfont.css'         // 由 npm run icons 自动生成
import GeUI from '@goldeneggs/ui'
import App from './App.vue'

createApp(App).use(GeUI).mount('#app')`

const APP_VUE_CODE = `<script setup>
import { ConfirmDialog, ToastStack, toast } from '@goldeneggs/ui'

function onSave() {
  toast('配置已保存', 'success')
}
<\/script>

<template>
  <ToastStack />
  <ConfirmDialog />

  <main class="m3-page-stack">
    <button type="button" class="m3-btn filled" @click="onSave">
      <span class="ms sm" aria-hidden="true">check</span>
      <span>保存草稿</span>
    </button>
  </main>
</template>`

// ---------------------------------------------------------------------------
// 2. Tokens & Theming
// ---------------------------------------------------------------------------
const TOKEN_GROUPS = [
  {
    key: 'surface',
    title: 'Surface 容器层级（6 级 + 浮层）',
    desc: '通过轻微明度差建立空间层次，替代厚重阴影与多余嵌套边框。',
    tokens: [
      { name: '--md-sys-color-surface', role: '页面画布底层' },
      { name: '--md-sys-color-surface-container-lowest', role: '卡片 / 表格 / 输入容器' },
      { name: '--md-sys-color-surface-container-low', role: '次级区块 / 表头底色' },
      { name: '--md-sys-color-surface-container', role: '分段轨道 / 代码块底色' },
      { name: '--md-sys-color-surface-container-high', role: 'Tonal 按钮 / 选中态' },
      { name: '--md-sys-color-surface-container-highest', role: '进度条底轨 / 开关轨道' },
      { name: '--ss-raised', role: '弹窗 / 抽屉 / 浮层表面' },
    ],
  },
  {
    key: 'primary-ink',
    title: 'Primary & Ink（主色、文字与分割线）',
    desc: '单色高对比文字体系，配合顶部品牌色切换实时预览主色变化。',
    tokens: [
      { name: '--md-sys-color-primary', role: '主操作与选中强调色' },
      { name: '--md-sys-color-primary-hover', role: '主色悬停态' },
      { name: '--md-sys-color-on-primary', role: '主色背景上文字' },
      { name: '--md-sys-color-on-surface', role: '正文主文字' },
      { name: '--md-sys-color-on-surface-variant', role: '说明 / 副标题文字' },
      { name: '--md-sys-color-on-surface-faint', role: '弱提示 / 占位文字' },
      { name: '--ss-line', role: '常规分割线' },
      { name: '--ss-line-strong', role: '输入框与按钮边框线' },
    ],
  },
  {
    key: 'semantic',
    title: 'Semantic 语义状态色（含 -soft 柔底）',
    desc: '明暗主题及 prefers-color-scheme: dark 三套同步，严禁在业务侧硬编码 hex。',
    tokens: [
      { name: '--md-sys-color-success', role: '成功 / 已通过' },
      { name: '--md-sys-color-success-soft', role: '成功柔底' },
      { name: '--md-sys-color-warning', role: '警示 / 待确认' },
      { name: '--md-sys-color-warning-soft', role: '警示柔底' },
      { name: '--md-sys-color-error', role: '错误 / 危险操作' },
      { name: '--md-sys-color-error-soft', role: '错误柔底' },
      { name: '--md-sys-color-info', role: '信息 / 类型标记' },
      { name: '--md-sys-color-info-soft', role: '信息柔底' },
      { name: '--md-sys-color-accent', role: '辅助高亮色' },
    ],
  },
  {
    key: 'detail',
    title: 'Detail Surfaces（详情与阶段轨专用表面）',
    desc: '供 DetailHero、StageRail、PriorityCard 与聚焦脉冲共享的语义表面色。',
    tokens: [
      { name: '--ge-done-ink', role: '已完成文字' },
      { name: '--ge-done-bg', role: '已完成柔底' },
      { name: '--ge-done-line', role: '已完成描边' },
      { name: '--ge-info-surface', role: '信息提示卡片底色' },
      { name: '--ge-info-edge', role: '信息卡片边框' },
      { name: '--ge-info-badge', role: '信息角标底色' },
      { name: '--ge-info-ink', role: '信息卡片深字色' },
      { name: '--ge-alert-bg', role: '告警卡片底色' },
      { name: '--ge-alert-edge', role: '告警卡片边框' },
      { name: '--ge-on-alert', role: '危险实心按钮字色' },
      { name: '--ge-focus-bg', role: '定位脉冲高亮底色' },
      { name: '--ge-track-line', role: '阶段轨连线' },
    ],
  },
]

const RADIUS_TOKENS = [
  { name: '--ss-radius-sm', size: '6px', role: '小徽标 / 导航项' },
  { name: '--ss-radius-md', size: '10px', role: '输入框 / 筛选控件' },
  { name: '--ss-radius-lg', size: '14px', role: '卡片 / 表格 / 指标带' },
  { name: '--ss-radius-xl', size: '18px', role: '模态对话框容器' },
  { name: '--ss-radius-pill', size: '9999px', role: '按钮 / 胶囊 / 徽标' },
]

const SHADOW_TOKENS = [
  { name: '--ss-shadow-card', role: '静态容器细描边 + 微投影' },
  { name: '--ss-shadow-lift', role: '悬浮卡片 / 下拉菜单' },
  { name: '--ss-shadow-float', role: 'Top-Layer 弹窗与日期面板' },
]

const resolvedTokens = ref({})

function refreshResolvedTokens() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const cs = getComputedStyle(document.documentElement)
  const map = {}
  for (const g of TOKEN_GROUPS) {
    for (const t of g.tokens) {
      map[t.name] = cs.getPropertyValue(t.name).trim()
    }
  }
  resolvedTokens.value = map
}

onMounted(() => {
  refreshResolvedTokens()
})

watch(
  () => [props.theme, props.accent, props.section],
  () => {
    requestAnimationFrame(refreshResolvedTokens)
  },
)

const THEME_OVERRIDE_CODE = `/* 1. 在引入 @goldeneggs/ui/styles 之后覆盖品牌色与圆角 */
:root {
  --md-sys-color-primary: #4f46e5;
  --md-sys-color-primary-hover: #4338ca;
  --md-sys-color-on-primary: #ffffff;
  --ss-radius-md: 10px;
}

/* 2. 在根组件使用 useTheme 统一管理明暗切换与持久化 */
import { useTheme } from '@goldeneggs/ui'

const { theme, isDark, setTheme, toggleTheme } = useTheme({
  storageKey: 'workspace_theme',
  cookieName: 'app_theme',
  cookieDomain: '.example.com', // 同根域多应用共享偏好时可选配置
})`

// ---------------------------------------------------------------------------
// 3. Base Utility Classes & Buttons
// ---------------------------------------------------------------------------
const fieldProject = ref('项目 Alpha')
const fieldRepo = ref('acme/design-system')
const fieldErrorVal = ref('invalid slug!')
const fieldNote = ref('用于验证表单焦点态与多行输入自适应高度。')
const stackCompact = ref(false)
const pulseActive = ref(false)
let pulseTimer = null

function triggerPulse() {
  pulseActive.value = false
  requestAnimationFrame(() => {
    pulseActive.value = true
    clearTimeout(pulseTimer)
    pulseTimer = setTimeout(() => {
      pulseActive.value = false
    }, 1850)
  })
}

const SAMPLE_PJ_ROWS = [
  {
    name: '项目 Alpha',
    tag: '核心管线',
    summary: '统一前端基础设施升级与交互式文档站建设',
    pips: ['past', 'past', 'now', ''],
    stage: '集成验证',
    pct: '72%',
    owner: '林然',
    ownerSub: '架构组 · 6 人参与',
    badge: '推进正常',
    tone: 'success',
    updated: '12 分钟前更新',
  },
  {
    name: '设计系统 2.0',
    tag: '组件库',
    summary: '明暗主题 Token 收口与无障碍焦点管理',
    pips: ['past', 'now', '', ''],
    stage: '视觉评审',
    pct: '48%',
    owner: '陈默',
    ownerSub: '体验设计 · 4 人参与',
    badge: '待评审',
    tone: 'warning',
    updated: '2 小时前更新',
  },
  {
    name: '构建流水线',
    tag: '工具链',
    summary: '离线图标子集校验与自动化发版工作流',
    pips: ['past', 'past', 'past', 'now'],
    stage: '已交付',
    pct: '100%',
    owner: '周予安',
    ownerSub: '工程效率 · 3 人参与',
    badge: '已上线',
    tone: 'neutral',
    updated: '昨天归档',
    archived: true,
  },
]

const BUTTONS_CODE = `<!-- 按钮变体 -->
<button type="button" class="m3-btn filled">主要操作</button>
<button type="button" class="m3-btn tonal">次要填充</button>
<button type="button" class="m3-btn outlined">描边按钮</button>
<button type="button" class="m3-btn text">文本按钮</button>
<button type="button" class="m3-btn danger">危险柔底</button>
<button type="button" class="m3-btn danger-filled">危险确认</button>

<!-- 小尺寸（32px）与带图标按钮 -->
<button type="button" class="m3-btn filled sm">
  <span class="ms sm" aria-hidden="true">add</span>
  <span>新建条目</span>
</button>

<!-- 图标按钮 -->
<button type="button" class="m3-icon-btn" aria-label="编辑">
  <span class="ms" aria-hidden="true">edit</span>
</button>
<button type="button" class="m3-icon-btn sm active" aria-label="设置">
  <span class="ms" aria-hidden="true">settings</span>
</button>`

const INPUTS_CODE = `<div class="m3-field">
  <label class="m3-label" for="demo-project">项目名称</label>
  <input id="demo-project" v-model="name" class="m3-input" placeholder="输入项目名称" />
</div>

<div class="m3-field">
  <label class="m3-label" for="demo-note">补充说明</label>
  <textarea id="demo-note" v-model="note" class="m3-textarea" rows="3" />
</div>`

const LAYOUT_HELPERS_CODE = `<!-- 页面纵向堆叠：默认 20px，.compact 为 16px -->
<div class="m3-page-stack compact">
  <!-- 扁平实体列表行 -->
  <div class="m3-card ge-pj-list">
    <div class="ge-pj-thead">
      <span>项目</span><span>阶段</span><span>负责人</span><span style="text-align:right">状态</span>
    </div>
    <div class="ge-pj-row">...</div>
  </div>

  <!-- 图例说明条 + 复制胶囊 -->
  <div class="ge-legend-bar">
    <span class="ge-legend-item"><StatusBadge tone="success" dot label="正常" />按计划推进</span>
    <button type="button" class="ge-copy-pill">acme/design-system</button>
  </div>

  <!-- 骨架屏占位 -->
  <div class="m3-skel" style="height: 16px; width: 60%" />
  <div class="m3-skel m3-skel-pill" style="height: 22px; width: 88px" />
  <div class="m3-skel m3-skel-circle" style="width: 32px; height: 32px" />
</div>`

// ---------------------------------------------------------------------------
// 4. Anti-Drift Guide
// ---------------------------------------------------------------------------
const ANTI_DRIFT_RULES = [
  {
    num: '01',
    title: '零优先级重置（使用 :where() 避免压死组件样式）',
    reason: '业务样式表通常后置于 @goldeneggs/ui/styles。带类名前缀的重置（优先级 0,1,0）会直接覆盖组件内单类外边距规则（如 .ge-st-desc、.ge-ph-sub）。',
    badTitle: '反例（优先级 0,1,0 压死组件）',
    badCode: `/* 危险：.page 前缀使选择器优先级变为 (0,1,0) */
.page :where(h1, h2, p) {
  margin: 0;
}
/* 结果：.ge-st-desc { margin: 4px 0 0 } 被无声清零 */`,
    goodTitle: '正例（零优先级 0,0,0）',
    goodCode: `/* 安全：整个选择器包裹在 :where() 内，优先级为 (0,0,0) */
:where(.page) :where(h1, h2, p) {
  margin: 0;
}
/* 或仅在 scoped 样式中对自身元素设置 margin: 0 */`,
  },
  {
    num: '02',
    title: '不覆写共享原子类语义，不复制 base.css 规则',
    reason: '.mono、.m3-card、.m3-input:focus 等原子类在所有页面间保持契约一致；全局覆写会导致引入新组件时发生不可预期的内边距或字号畸变。',
    badTitle: '反例（污染全局基座类）',
    badCode: `/* 禁止：全局改动共享基座类 */
.mono { font-size: 11px; }
.m3-card { padding: 20px; } /* 破坏 .m3-card.ge-pj-list 零内边距 */

/* 禁止：复制 base.css 已提供的 .m3-input:focus 规则 */`,
    goodTitle: '正例（页面局部私有类扩展）',
    goodCode: `/* 仅给业务私有容器增加内边距或字号 */
.summary-panel {
  padding: 18px 20px;
}
.commit-sha {
  font-size: 12px; /* 搭配 .mono 使用 */
}`,
  },
  {
    num: '03',
    title: '零手写弹窗 / 抽屉 / 遗留按钮',
    reason: 'M3Dialog 与 SideSheet 内置 modalStack 焦点圈禁、关闭回焦、防拖选误关与 Top-Layer 浮层 Esc/Tab 协调；手写遮罩极易产生键盘陷阱与层级错乱。',
    badTitle: '反例（私有遮罩与遗留按钮类）',
    badCode: `<div class="overlay" @click="close">
  <div class="drawer">
    <button class="btn btn-ink">提交</button>
  </div>
</div>`,
    goodTitle: '正例（统一原语组件与 .m3-btn）',
    goodCode: `<M3Dialog v-if="open" title="编辑配置" @close="open = false">
  <!-- 表单内容 -->
  <template #foot>
    <button type="button" class="m3-btn outlined" @click="open = false">取消</button>
    <button type="button" class="m3-btn filled" @click="save">提交</button>
  </template>
</M3Dialog>`,
  },
  {
    num: '04',
    title: '克制卡片、杜绝框套框与网格等高对齐',
    reason: '优先采用单条细线分隔（MetricStrip、SettingsLayout、.ge-pj-list）；同级多栏卡片默认 align-items: stretch 保持底边齐平，仅“主栏 + sticky 侧栏”允许 align-items: start。',
    badTitle: '反例（框套框 + 同级卡片底边错位）',
    badCode: `.overview-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: start; /* 导致左右两张卡片底边长短不一 */
}
/* 在 .m3-card 内再套一层带边框的小卡片 */`,
    goodTitle: '正例（扁平分隔 + 同级等高 stretch）',
    goodCode: `<!-- KPI 用 MetricStrip，列表用 .ge-pj-list -->
<MetricStrip :items="kpis" />

.overview-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: stretch; /* 默认等高，空态居中对称 */
}`,
  },
  {
    num: '05',
    title: '语义色全量 Token 化（明暗双主题一致）',
    reason: '硬编码浅色 hex 在深色模式下会刺眼或对比度不足；统一引用 --md-sys-color-{success,warning,error,info} 及其 -soft 变体可自动适配明暗切换。',
    badTitle: '反例（写死十六进制语义色）',
    badCode: `.status-ok {
  color: #16a34a;
  background: #dcfce7;
  border: 1px solid #86efac;
}`,
    goodTitle: '正例（全量使用语义 Token）',
    goodCode: `.status-ok {
  color: var(--md-sys-color-success);
  background: var(--md-sys-color-success-soft);
  border: 1px solid color-mix(in srgb, var(--md-sys-color-success) 32%, transparent);
}`,
  },
  {
    num: '06',
    title: '动态图标保持可静态扫描（配合 ge-icons-check）',
    reason: 'ge-icons-build 通过正则静态收集图标名并离线裁剪 woff2 子集；运行时拼接的字符串无法被扫描，会导致生产环境图标退化为纯文本。',
    badTitle: '反例（不可静态分析的动态拼串）',
    badCode: `const prefix = 'arrow_'
const dir = isNext ? 'forward' : 'back'
// 扫描器无法识别运行时拼接结果
const iconName = prefix + dir`,
    goodTitle: '正例（显式字面量 / icon 属性 / ICON_PRESETS）',
    goodCode: `const ICON_PRESETS = ['rocket_launch', 'palette', 'settings', 'shield']

const navItems = [
  { key: 'home', label: '概览', icon: 'rocket_launch' },
  { key: 'prefs', label: '设置', icon: 'settings' },
]`,
  },
]

// ---------------------------------------------------------------------------
// 5. Self-Hosted Icons Workflow & Gallery
// ---------------------------------------------------------------------------
const ICON_PKG_SCRIPTS = `{
  "scripts": {
    "icons": "ge-icons-build",
    "check:icons": "ge-icons-check",
    "prebuild": "ge-icons-check"
  }
}`

const ICON_SCAN_RULES_CODE = `<!-- 1. 静态字面量与三元条件表达式 -->
<span class="ms" aria-hidden="true">rocket_launch</span>
<span class="ms" aria-hidden="true">{{ hidden ? 'visibility_off' : 'visibility' }}</span>

<!-- 2. 组件属性 icon / action-icon / empty-icon -->
<EmptyState icon="search" title="暂无结果" />
<InlineBanner tone="info" icon="info" title="离线校验已开启" />

<!-- 3. JS 闭集数组或对象 icon 属性 -->
const ICON_PRESETS = ['palette', 'settings', 'shield', 'tune']
const items = [{ key: 'build', icon: 'build', label: '构建' }]`

const iconQuery = ref('')
const iconFilled = ref(false)
const allIcons = computed(() => (Array.isArray(iconManifest?.icons) ? iconManifest.icons : []))
const filteredIcons = computed(() => {
  const q = iconQuery.value.trim().toLowerCase()
  if (!q) return allIcons.value
  return allIcons.value.filter((name) => name.toLowerCase().includes(q))
})
const iconBundleSizeText = computed(() => {
  const bytes = Number(iconManifest?.bytes || 0)
  return bytes > 0 ? `${(bytes / 1024).toFixed(1)} KB` : '按需构建'
})

function copyIconMarkup(name) {
  const cls = iconFilled.value ? 'ms fill' : 'ms'
  const snippet = `<span class="${cls}" aria-hidden="true">${name}</span>`
  copyText(snippet, `已复制 ${snippet}`)
}

// ---------------------------------------------------------------------------
// 6. Client Utilities Demo & API Reference
// ---------------------------------------------------------------------------
const totalOptions = [12, 48, 128]
const pageSizeOptions = [5, 10, 20]
const demoTotal = ref(48)
const demoPageSize = ref(10)
const demoPage = ref(1)

const demoItems = computed(() =>
  Array.from({ length: demoTotal.value }, (_, i) => `条目 #${String(i + 1).padStart(3, '0')}`),
)
const pageResult = computed(() => paginateItems(demoItems.value, demoPage.value, demoPageSize.value))
const pageButtons = computed(() => buildPageNumbers(pageResult.value.page, pageResult.value.totalPages))

watch([demoTotal, demoPageSize], () => {
  demoPage.value = 1
})

const nowTick = ref(Date.now())
const relativeSamples = computed(() => {
  const base = nowTick.value
  const presets = [
    { label: '15 秒前', ts: base - 15 * 1000 },
    { label: '4 分钟前', ts: base - 4 * 60 * 1000 },
    { label: '42 分钟前', ts: base - 42 * 60 * 1000 },
    { label: '3 小时前', ts: base - 3 * 3600 * 1000 },
    { label: '22 小时前', ts: base - 22 * 3600 * 1000 },
    { label: '5 天前', ts: base - 5 * 86400 * 1000 },
  ]
  return presets.map((p) => ({
    ...p,
    iso: new Date(p.ts).toISOString().slice(0, 19).replace('T', ' '),
    formatted: formatRelativeTime(p.ts, base),
  }))
})

const PAGINATION_DEMO_CODE = `import { paginateItems, buildPageNumbers } from '@goldeneggs/ui'

const res = paginateItems(items, page, 10)
// => { page, pageSize, total, totalPages, start, end, slice }

const buttons = buildPageNumbers(res.page, res.totalPages)
// => [1, '…', 4, 5, 6, '…', 13]`

const RELATIVE_TIME_CODE = `import { formatRelativeTime } from '@goldeneggs/ui'

formatRelativeTime(Date.now() - 15_000)      // '刚刚'
formatRelativeTime(Date.now() - 240_000)     // '4 分钟前'
formatRelativeTime('2026-08-10T09:00:00Z')   // '8月10日'`

const UTIL_THEME_ROWS = [
  {
    name: 'useTheme',
    signature: '(options?: string | ThemeOptions) => { theme, isDark, setTheme, toggleTheme }',
    desc: '统一管理明暗主题、系统 prefers-color-scheme 跟随及持久化（支持 localStorage 与跨子域 Cookie）。',
  },
  {
    name: 'applyTheme',
    signature: "(value: 'light' | 'dark') => void",
    desc: '直接将 data-theme 属性写入 document.documentElement，适合首屏无闪烁脚本调用。',
  },
  {
    name: 'readSharedPref',
    signature: '(storageKey: string, cookieName?: string) => string',
    desc: '优先读取共享 Cookie，回退到 localStorage，安全容错受限上下文。',
  },
  {
    name: 'writeSharedPref',
    signature: '(storageKey, value, { cookieName?, cookieDomain? }?) => void',
    desc: '同步写入 localStorage 与可选跨子域 Cookie（SameSite=Lax，HTTPS 下自动附加 Secure）。',
  },
]

const UTIL_FEEDBACK_ROWS = [
  {
    name: 'confirmDialog',
    signature: '(options: string | ConfirmOptions) => Promise<boolean>',
    desc: '驱动全局 <ConfirmDialog /> 弹出确认框，返回 Promise<boolean>，支持 danger / 文案定制。',
  },
  {
    name: 'promptDialog',
    signature: '(options: string | PromptOptions, defaultValue?: string) => Promise<string | null>',
    desc: '驱动全局 <ConfirmDialog /> 弹出单行/多行输入确认框，取消返回 null，支持 required / maxLength。',
  },
  {
    name: 'toast',
    signature: '(message: string, typeOrOptions?: ToastType | ToastOptions, duration?: number) => number',
    desc: '推送轻提示到全局 <ToastStack />，返回条目 ID；支持 info / success / error 与动作按钮。',
  },
  {
    name: 'dismissToast',
    signature: '(id: number) => void',
    desc: '立即关闭指定 ID 的轻提示并清理定时器（同时导出简写别名 dismiss）。',
  },
  {
    name: 'backdropClose',
    signature: 'Directive<HTMLElement, () => void>',
    desc: 'Vue 指令（app.use(GeUI) 注册为 v-backdrop-close），仅在 pointerdown 与 pointerup 均落于遮罩时关闭，防止框选文字误关弹窗。',
  },
]

const UTIL_MODAL_ROWS = [
  {
    name: 'pushModal',
    signature: '({ onEscape?, lockScroll?, container?, restoreFocus? }?) => () => void',
    desc: '将弹窗压入 LIFO 栈：引用计数锁滚动、Tab 焦点圈禁、Esc 协同浮层退让与关闭自动回焦，返回 popModal 清理函数。',
  },
  {
    name: 'activeModalCount',
    signature: '() => number',
    desc: '返回当前打开的模态层数量。',
  },
  {
    name: 'getFocusableElements',
    signature: '(container: HTMLElement | null) => HTMLElement[]',
    desc: '筛选容器内所有可见且未禁用的可聚焦元素，供焦点圈禁与键盘导航复用。',
  },
  {
    name: 'focusFirstInContainer',
    signature: '(container: HTMLElement | null) => boolean',
    desc: '按 [autofocus] -> 正文区首个控件 -> 容器首个控件顺序安全聚焦，返回是否成功。',
  },
]

const UTIL_CACHE_ROWS = [
  {
    name: 'setCachePrefix',
    signature: '(prefix: string) => void',
    desc: '配置 sessionStorage 键名前缀（默认 ge_vc:），隔离同域多个应用缓存。',
  },
  {
    name: 'setCacheScope',
    signature: '(userId: string) => void',
    desc: '按当前用户 ID 隔离内存与 sessionStorage 缓存；传入空字符串（登出时）自动清空全部缓存。',
  },
  {
    name: 'getCached',
    signature: '<T>(key: string, maxAgeMs?: number) => T | null',
    desc: '读取未过期的 SWR 缓存（默认 TTL 10 分钟），先查内存再回查 sessionStorage。',
  },
  {
    name: 'setCached',
    signature: '(key: string, data: unknown) => void',
    desc: '写入内存缓存并在序列化体积 ≤ 512 KB 时持久化到 sessionStorage。',
  },
  {
    name: 'removeCached',
    signature: '(key: string) => void',
    desc: '移除当前作用域下指定 key 的内存与 sessionStorage 缓存。',
  },
  {
    name: 'clearViewCache',
    signature: '() => void',
    desc: '清空内存缓存及当前前缀下的全部 sessionStorage 条目。',
  },
]

const UTIL_REALTIME_ROWS = [
  {
    name: 'startRealtime',
    signature: '(config: { url: string, key: string }) => void',
    desc: '启动轻量 WebSocket 实时广播连接，内置 25s 心跳与指数退避重连。',
  },
  {
    name: 'stopRealtime',
    signature: '() => void',
    desc: '主动关闭实时连接并重置重连计时器与频道加入状态。',
  },
  {
    name: 'subscribe',
    signature: '(topic: string, fn: () => void) => () => void',
    desc: '订阅广播主题并在无订阅者时自动离队，返回取消订阅函数。',
  },
  {
    name: 'useLive',
    signature: '(topics: string[], refresh: () => void, { fallbackMs?: number }?) => void',
    desc: 'Vue 组合式封装：聚合多主题防抖刷新、标签页切回刷新，以及未连接时的轮询兜底（默认 30s）。',
  },
  {
    name: 'connected',
    signature: 'Ref<boolean>',
    desc: '响应式连接状态，仅在 WebSocket 打开且全部已订阅主题加入成功时为 true。',
  },
]

const UTIL_POPOVER_ROWS = [
  {
    name: 'registerActivePopover / unregisterActivePopover',
    signature: '(closeFn: () => void, getPanelEl?: () => HTMLElement | null) => void',
    desc: '维护全局单活浮层注册表，打开新浮层时自动关闭前一个浮层，并与 modalStack 协调 Esc/Tab。',
  },
  {
    name: 'closeActivePopover',
    signature: '(except?: () => void) => void',
    desc: '关闭当前已注册的活动浮层（可排除指定回调）。',
  },
  {
    name: 'hasActivePopover / isInsideActivePopover',
    signature: '() => boolean / (node: Node | null) => boolean',
    desc: '检测是否存在已展开浮层以及节点是否落在浮层面板内。',
  },
  {
    name: 'resolvePortalTarget',
    signature: '(triggerEl: Element | null) => Element',
    desc: '自动识别触发器是否位于原生 <dialog open> 内，返回最合适的 Teleport 目标容器。',
  },
  {
    name: 'openTopLayer / closeTopLayer',
    signature: '(panelEl: HTMLElement | null) => void',
    desc: '安全调用原生 Popover API（showPopover / hidePopover），不兼容浏览器自动降级 fixed 定位。',
  },
  {
    name: 'computePopoverStyle',
    signature: '(triggerEl, panelEl, { matchTriggerWidth?, minWidth?, gap? }?) => Record<string, string>',
    desc: '按视口边界自动翻转上下/左右位置，计算不溢出屏幕的 fixed 定位样式。',
  },
]

const UTIL_DATA_ROWS = [
  {
    name: 'paginateItems',
    signature: '<T>(items: T[], page?: number, pageSize?: number) => PaginationResult<T>',
    desc: '纯函数前端分页计算，自动钳制越界页码并返回 start / end / totalPages / slice。',
  },
  {
    name: 'buildPageNumbers',
    signature: "(page: number, totalPages: number) => Array<number | '…'>",
    desc: '生成紧凑页码按钮序列（超过 7 页自动折叠为省略号）。',
  },
  {
    name: 'filterCommandItems',
    signature: '(items: CommandItem[], query: string, { limit?: number }?) => CommandItem[]',
    desc: '多词匹配并按完全匹配 > 前缀匹配 > 包含 > 副标题/关键词评分排序。',
  },
  {
    name: 'groupCommandItems',
    signature: '(items: CommandItem[]) => Array<{ name: string, items: CommandItem[] }>',
    desc: '按原顺序将速搜条目归类为分组数组，供 <CommandPalette /> 渲染。',
  },
  {
    name: 'useNotificationCenter',
    signature: '(options?: NotificationCenterOptions) => NotificationCenterState',
    desc: '零业务耦合通知中心组合式状态机：支持乐观已读、分源页签计数、站内轻提示与浏览器桌面推送。',
  },
  {
    name: 'formatRelativeTime',
    signature: '(iso: string | number | null, now?: number) => string',
    desc: '将时间戳或 ISO 字符串格式化为紧凑中文相对时间（刚刚 / N 分钟前 / N 小时前 / M月D日）。',
  },
]
</script>

<template>
  <!-- ==================== 1. 快速开始 ==================== -->
  <div v-if="section === 'getting-started'" class="m3-page-stack">
    <MetricStrip :items="OVERVIEW_METRICS" />

    <InlineBanner
      tone="info"
      compact
      title="支持渐进式接入"
      description="存量项目若暂不启用全局基础样式，可先单独引入 @goldeneggs/ui/styles/tokens.css 获取明暗主题变量。"
    />

    <div class="doc-grid-2">
      <section class="gs-code-card">
        <header class="gs-code-head">
          <div>
            <strong>1. 安装依赖</strong>
            <span class="gs-code-file mono">package.json</span>
          </div>
          <button
            type="button"
            class="ge-copy-pill"
            @click="copyText(INSTALL_PKG_CODE, '已复制 package.json 片段')"
          >
            <span class="ms sm" aria-hidden="true">content_copy</span>
            <span>复制</span>
          </button>
        </header>
        <pre class="doc-code-block gs-code-pre"><code>{{ INSTALL_PKG_CODE }}</code></pre>
      </section>

      <section class="gs-code-card">
        <header class="gs-code-head">
          <div>
            <strong>2. 入口挂载样式与指令</strong>
            <span class="gs-code-file mono">src/main.js</span>
          </div>
          <button
            type="button"
            class="ge-copy-pill"
            @click="copyText(MAIN_JS_CODE, '已复制 main.js 片段')"
          >
            <span class="ms sm" aria-hidden="true">content_copy</span>
            <span>复制</span>
          </button>
        </header>
        <pre class="doc-code-block gs-code-pre"><code>{{ MAIN_JS_CODE }}</code></pre>
      </section>
    </div>

    <DemoBlock
      title="3. 根组件挂载全局反馈（App.vue）"
      description="在根组件放置 <ToastStack /> 与 <ConfirmDialog /> 后，应用内任意模块均可直接调用 toast() / confirmDialog() / promptDialog()。"
      :code="APP_VUE_CODE"
      default-open
    >
      <div class="doc-row">
        <button
          type="button"
          class="m3-btn filled"
          @click="toast('配置已保存，ToastStack 正在运行', 'success')"
        >
          <span class="ms sm" aria-hidden="true">check</span>
          <span>测试 Toast 提示</span>
        </button>
        <button
          type="button"
          class="m3-btn outlined"
          @click="emit('open-palette')"
        >
          <span class="ms sm" aria-hidden="true">search</span>
          <span>打开全局速搜</span>
          <kbd class="doc-kbd">⌘K</kbd>
        </button>
        <button
          type="button"
          class="m3-btn tonal"
          @click="emit('navigate', 'tokens')"
        >
          <span class="ms sm" aria-hidden="true">palette</span>
          <span>查看设计 Token</span>
        </button>
      </div>
    </DemoBlock>

    <section class="doc-col">
      <div class="gs-sec-head">
        <h3 class="gs-sec-title">高频组件直达</h3>
        <span class="doc-note">点击卡片直接进入交互式文档页</span>
      </div>
      <div class="doc-grid-3">
        <button
          v-for="card in QUICK_LINKS"
          :key="card.id"
          type="button"
          class="gs-nav-card"
          @click="emit('navigate', card.id)"
        >
          <div class="gs-nav-top">
            <span class="gs-nav-ico">
              <span class="ms" aria-hidden="true">{{ card.icon }}</span>
            </span>
            <span class="ms sm gs-nav-arrow" aria-hidden="true">arrow_forward</span>
          </div>
          <strong class="gs-nav-title">{{ card.title }}</strong>
          <p class="gs-nav-desc">{{ card.desc }}</p>
        </button>
      </div>
    </section>
  </div>

  <!-- ==================== 2. 设计 Token 与换肤 ==================== -->
  <div v-else-if="section === 'tokens'" class="m3-page-stack">
    <InlineBanner
      tone="info"
      compact
      :title="`当前预览：${theme === 'dark' ? '深色模式' : '浅色模式'} · 强调色 ${accent}`"
      description="点击任意色块、圆角或阴影卡片即可直接复制 var(--token-name)；可在页面顶栏切换明暗主题与品牌强调色实时观察色值变化。"
    />

    <section v-for="group in TOKEN_GROUPS" :key="group.key" class="doc-col">
      <div class="gs-sec-head">
        <h3 class="gs-sec-title">{{ group.title }}</h3>
        <span class="doc-note">{{ group.desc }}</span>
      </div>

      <div class="tok-grid">
        <button
          v-for="t in group.tokens"
          :key="t.name"
          type="button"
          class="tok-card"
          :title="`点击复制 var(${t.name})`"
          @click="copyText(`var(${t.name})`, `已复制 var(${t.name})`)"
        >
          <span class="tok-swatch" :style="{ background: `var(${t.name})` }" />
          <span class="tok-meta">
            <code class="tok-name">{{ t.name }}</code>
            <span class="tok-role">{{ t.role }}</span>
            <span v-if="resolvedTokens[t.name]" class="tok-val mono">{{ resolvedTokens[t.name] }}</span>
          </span>
        </button>
      </div>
    </section>

    <div class="doc-grid-2">
      <section class="doc-col">
        <h3 class="gs-sec-title">圆角体系（点击复制）</h3>
        <div class="tok-scale-list">
          <button
            v-for="r in RADIUS_TOKENS"
            :key="r.name"
            type="button"
            class="tok-radius-item"
            @click="copyText(`var(${r.name})`, `已复制 var(${r.name})`)"
          >
            <span class="tok-radius-box" :style="{ borderRadius: `var(${r.name})` }" />
            <span class="tok-meta">
              <code class="tok-name">{{ r.name }}</code>
              <span class="tok-role">{{ r.size }} · {{ r.role }}</span>
            </span>
          </button>
        </div>
      </section>

      <section class="doc-col">
        <h3 class="gs-sec-title">阴影层级（点击复制）</h3>
        <div class="tok-shadow-list">
          <button
            v-for="s in SHADOW_TOKENS"
            :key="s.name"
            type="button"
            class="tok-shadow-item"
            :style="{ boxShadow: `var(${s.name})` }"
            @click="copyText(`var(${s.name})`, `已复制 var(${s.name})`)"
          >
            <code class="tok-name">{{ s.name }}</code>
            <span class="tok-role">{{ s.role }}</span>
          </button>
        </div>
      </section>
    </div>

    <section class="doc-col">
      <h3 class="gs-sec-title">系统字体栈（零外链阻塞）</h3>
      <div class="doc-grid-2">
        <button
          type="button"
          class="tok-font-card"
          @click="copyText('var(--ss-font)', '已复制 var(--ss-font)')"
        >
          <span class="tok-font-kicker mono">var(--ss-font)</span>
          <p class="tok-font-sample-sans">克制、清晰的界面排印 · Interface Typography 0123456789</p>
          <span class="tok-role">优先匹配各操作系统原生无衬线字体，零外部字体加载抖动。</span>
        </button>

        <button
          type="button"
          class="tok-font-card"
          @click="copyText('var(--ss-mono)', '已复制 var(--ss-mono)')"
        >
          <span class="tok-font-kicker mono">var(--ss-mono)</span>
          <p class="tok-font-sample-mono mono">v{{ pkg.version }} · 2026-12-17 18:30 · 98.42% · acme/ui</p>
          <span class="tok-role">搭配 .mono / .mono-num 开启等宽与表格数字对齐（tabular-nums）。</span>
        </button>
      </div>
    </section>

    <DemoBlock
      title="品牌换肤与明暗持久化示例"
      description="仅需覆写 3 个主色 Token 即可完成品牌换肤；配合 useTheme 自动跟随系统外观。"
      :code="THEME_OVERRIDE_CODE"
      default-open
    >
      <div class="doc-row">
        <StatusBadge tone="accent" label="Primary 主色" />
        <StatusBadge tone="success" dot label="Success 语义" />
        <StatusBadge tone="warning" dot label="Warning 语义" />
        <StatusBadge tone="error" dot label="Error 语义" />
        <StatusBadge tone="info" dot label="Info 语义" />
      </div>
    </DemoBlock>
  </div>

  <!-- ==================== 3. 基础原子类与按钮 ==================== -->
  <div v-else-if="section === 'styles'" class="m3-page-stack">
    <DemoBlock
      title="按钮体系 (.m3-btn / .m3-icon-btn)"
      description="统一胶囊圆角与 36px（标准）/ 32px（.sm 筛选栏）高度，点击任意按钮可体验反馈。"
      :code="BUTTONS_CODE"
    >
      <div class="doc-col">
        <div class="doc-row">
          <button type="button" class="m3-btn filled" @click="toast('触发 .m3-btn.filled', 'info')">filled 主按钮</button>
          <button type="button" class="m3-btn tonal" @click="toast('触发 .m3-btn.tonal', 'info')">tonal 次要</button>
          <button type="button" class="m3-btn outlined" @click="toast('触发 .m3-btn.outlined', 'info')">outlined 描边</button>
          <button type="button" class="m3-btn text" @click="toast('触发 .m3-btn.text', 'info')">text 文本</button>
          <button type="button" class="m3-btn danger" @click="toast('触发 .m3-btn.danger', 'error')">danger 柔底</button>
          <button type="button" class="m3-btn danger-filled" @click="toast('触发 .m3-btn.danger-filled', 'error')">danger-filled 危险</button>
        </div>

        <div class="doc-row">
          <button type="button" class="m3-btn filled sm" @click="toast('触发 .m3-btn.filled.sm', 'success')">
            <span class="ms sm" aria-hidden="true">add</span>
            <span>新建 (.sm)</span>
          </button>
          <button type="button" class="m3-btn tonal sm" @click="toast('触发 .m3-btn.tonal.sm', 'info')">
            <span class="ms sm" aria-hidden="true">refresh</span>
            <span>同步</span>
          </button>
          <button type="button" class="m3-btn outlined sm" @click="toast('触发 .m3-btn.outlined.sm', 'info')">
            <span class="ms sm" aria-hidden="true">edit</span>
            <span>编辑</span>
          </button>
          <button type="button" class="m3-btn danger sm" @click="toast('触发 .m3-btn.danger.sm', 'error')">
            <span class="ms sm" aria-hidden="true">delete</span>
            <span>移除</span>
          </button>
          <span class="st-divider" aria-hidden="true" />
          <button type="button" class="m3-btn filled sm" disabled>禁用主按钮</button>
          <button type="button" class="m3-btn outlined sm" disabled>禁用描边</button>
        </div>

        <div class="doc-row">
          <button type="button" class="m3-icon-btn" aria-label="编辑" title=".m3-icon-btn (36px)" @click="toast('点击 .m3-icon-btn', 'info')">
            <span class="ms" aria-hidden="true">edit</span>
          </button>
          <button type="button" class="m3-icon-btn active" aria-label="已激活图标按钮" title=".m3-icon-btn.active" @click="toast('点击 .m3-icon-btn.active', 'info')">
            <span class="ms" aria-hidden="true">tune</span>
          </button>
          <button type="button" class="m3-icon-btn sm" aria-label="刷新" title=".m3-icon-btn.sm (32px)" @click="toast('点击 .m3-icon-btn.sm', 'info')">
            <span class="ms" aria-hidden="true">refresh</span>
          </button>
          <button type="button" class="m3-icon-btn sm" aria-label="设置" title=".m3-icon-btn.sm" @click="toast('点击设置图标按钮', 'info')">
            <span class="ms" aria-hidden="true">settings</span>
          </button>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="表单输入框 (.m3-field / .m3-input / .m3-textarea)"
      description="统一焦点外光环与圆角边界，支持错误态与禁用态组合。"
      :code="INPUTS_CODE"
    >
      <div class="doc-grid-2">
        <div class="m3-field">
          <label class="m3-label" for="style-demo-name">项目名称（可聚焦输入）</label>
          <input id="style-demo-name" v-model="fieldProject" type="text" class="m3-input" placeholder="输入项目名称" />
        </div>

        <div class="m3-field">
          <label class="m3-label" for="style-demo-disabled">只读 / 禁用输入框</label>
          <input id="style-demo-disabled" :value="fieldRepo" type="text" class="m3-input st-input-disabled" disabled />
        </div>

        <div class="m3-field">
          <label class="m3-label" for="style-demo-error">校验失败态示例</label>
          <input
            id="style-demo-error"
            v-model="fieldErrorVal"
            type="text"
            class="m3-input st-input-error"
            aria-invalid="true"
          />
          <span class="st-field-err">仅允许小写字母、数字、斜杠与连字符</span>
        </div>

        <div class="m3-field">
          <label class="m3-label" for="style-demo-note">多行说明（{{ fieldNote.length }} 字）</label>
          <textarea id="style-demo-note" v-model="fieldNote" class="m3-textarea" rows="2" />
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="共享布局与辅助类"
      description="涵盖 .m3-page-stack、.ge-pj-list 扁平项目行、.ge-legend-bar 图例条、.ge-copy-pill 复制胶囊、.ge-focus-pulse 定位脉冲与 .m3-skel 骨架屏。"
      :code="LAYOUT_HELPERS_CODE"
    >
      <template #controls>
        <M3Switch v-model="stackCompact" size="sm" state-text on-text="compact (16px)" off-text="default (20px)" aria-label="切换页面堆叠间距" />
        <button type="button" class="m3-btn outlined sm" @click="triggerPulse">
          <span class="ms sm" aria-hidden="true">bolt</span>
          <span>触发定位脉冲</span>
        </button>
      </template>

      <div class="m3-page-stack" :class="{ compact: stackCompact }">
        <div class="m3-card ge-pj-list">
          <div class="ge-pj-thead">
            <span>项目名称</span>
            <span>当前阶段</span>
            <span>负责人</span>
            <span style="text-align: right">状态</span>
          </div>
          <div
            v-for="(row, idx) in SAMPLE_PJ_ROWS"
            :key="row.name"
            class="ge-pj-row"
            :class="{ 'is-archived': row.archived, 'ge-focus-pulse': idx === 0 && pulseActive }"
          >
            <div class="ge-pj-main">
              <div class="ge-pj-title-line">
                <span class="ge-pj-name">{{ row.name }}</span>
                <span class="ge-pj-tag">{{ row.tag }}</span>
              </div>
              <p class="ge-pj-sum">{{ row.summary }}</p>
            </div>
            <div class="ge-pj-stage">
              <div class="ge-pj-pips">
                <span v-for="(p, i) in row.pips" :key="i" class="ge-pj-pip" :class="p" />
              </div>
              <div class="ge-pj-stage-meta">
                <span class="ge-pj-stage-name">{{ row.stage }}</span>
                <span class="ge-pj-pct mono-num">{{ row.pct }}</span>
              </div>
            </div>
            <div class="ge-pj-owner">
              <span class="ge-pj-owner-name">{{ row.owner }}</span>
              <span class="ge-pj-owner-sub">{{ row.ownerSub }}</span>
            </div>
            <div class="ge-pj-state">
              <div class="ge-pj-badges">
                <StatusBadge :tone="row.tone" dot :label="row.badge" />
              </div>
              <span class="ge-pj-state-sub">{{ row.updated }}</span>
            </div>
          </div>
        </div>

        <div class="ge-legend-bar">
          <span class="ge-legend-item">
            <StatusBadge tone="success" dot label="推进正常" />
            <span>按里程碑如期推进</span>
          </span>
          <span class="ge-legend-item">
            <StatusBadge tone="warning" dot label="待评审" />
            <span>等待设计或技术确认</span>
          </span>
          <span class="ge-legend-item">
            <span>复制胶囊：</span>
            <button
              type="button"
              class="ge-copy-pill"
              @click="copyText('acme/design-system', '已复制仓库标识 acme/design-system')"
            >
              <span>acme/design-system</span>
              <span class="ms sm" aria-hidden="true">content_copy</span>
            </button>
          </span>
        </div>

        <div class="st-skel-demo">
          <span class="m3-skel m3-skel-circle" style="width: 36px; height: 36px" />
          <div class="st-skel-lines">
            <span class="m3-skel" style="height: 14px; width: 42%" />
            <span class="m3-skel" style="height: 12px; width: 76%" />
          </div>
          <span class="m3-skel m3-skel-pill" style="height: 24px; width: 84px" />
        </div>
      </div>
    </DemoBlock>
  </div>

  <!-- ==================== 4. 防样式漂移指南 ==================== -->
  <div v-else-if="section === 'anti-drift'" class="m3-page-stack">
    <InlineBanner
      tone="warning"
      title="多应用共享同一组件库时的防漂移铁律"
      description="组件库更新后，如果各消费侧保持以下 6 条约束并固化静态源码守卫，即可在不回归视觉的前提下平滑同步升级。"
    />

    <section v-for="rule in ANTI_DRIFT_RULES" :key="rule.num" class="drift-card">
      <header class="drift-head">
        <span class="drift-num mono">{{ rule.num }}</span>
        <div class="drift-meta">
          <h3 class="drift-title">{{ rule.title }}</h3>
          <p class="drift-reason">{{ rule.reason }}</p>
        </div>
      </header>

      <div class="doc-grid-2 drift-compare">
        <div class="drift-pane is-bad">
          <div class="drift-pane-bar">
            <span class="ms sm" aria-hidden="true">close</span>
            <span>{{ rule.badTitle }}</span>
          </div>
          <pre class="drift-pre"><code>{{ rule.badCode }}</code></pre>
        </div>

        <div class="drift-pane is-good">
          <div class="drift-pane-bar">
            <span class="ms sm" aria-hidden="true">check</span>
            <span>{{ rule.goodTitle }}</span>
          </div>
          <pre class="drift-pre"><code>{{ rule.goodCode }}</code></pre>
        </div>
      </div>
    </section>
  </div>

  <!-- ==================== 5. 自托管图标工作流 ==================== -->
  <div v-else-if="section === 'icons'" class="m3-page-stack">
    <div class="doc-grid-2">
      <section class="gs-code-card">
        <header class="gs-code-head">
          <div>
            <strong>1. 配置离线构建与预检脚本</strong>
            <span class="gs-code-file mono">package.json</span>
          </div>
          <button
            type="button"
            class="ge-copy-pill"
            @click="copyText(ICON_PKG_SCRIPTS, '已复制图标脚本配置')"
          >
            <span class="ms sm" aria-hidden="true">content_copy</span>
            <span>复制</span>
          </button>
        </header>
        <pre class="doc-code-block gs-code-pre"><code>{{ ICON_PKG_SCRIPTS }}</code></pre>
        <p class="ico-card-foot">
          运行 <code>npm run icons</code> 生成 <code>src/assets/fonts/material-symbols-subset.woff2</code>、<code>src/iconfont.css</code> 与 <code>scripts/iconfont-manifest.json</code>；构建时 <code>prebuild</code> 离线校验不漏图标。
        </p>
      </section>

      <section class="gs-code-card">
        <header class="gs-code-head">
          <div>
            <strong>2. 静态扫描识别规则</strong>
            <span class="gs-code-file mono">icon-utils.mjs</span>
          </div>
          <button
            type="button"
            class="ge-copy-pill"
            @click="copyText(ICON_SCAN_RULES_CODE, '已复制静态扫描示例')"
          >
            <span class="ms sm" aria-hidden="true">content_copy</span>
            <span>复制</span>
          </button>
        </header>
        <pre class="doc-code-block gs-code-pre"><code>{{ ICON_SCAN_RULES_CODE }}</code></pre>
        <p class="ico-card-foot">
          自动扫描 <code>src/</code>、<code>server/</code> 与 <code>@goldeneggs/ui/components/</code>，同时过滤三元条件中的 <code>=== 'state'</code> 比较常量。
        </p>
      </section>
    </div>

    <section class="doc-col">
      <div class="ico-gallery-bar">
        <div class="ico-gallery-info">
          <h3 class="gs-sec-title">当前子集交互式图标画廊</h3>
          <span class="doc-state-pill">
            <span>{{ iconManifest.family || 'Material Symbols Rounded' }}</span>
            <span>·</span>
            <span>{{ filteredIcons.length }} / {{ allIcons.length }} 个</span>
            <span>·</span>
            <span>{{ iconBundleSizeText }}</span>
          </span>
        </div>

        <div class="doc-row">
          <M3Switch v-model="iconFilled" size="sm" state-text on-text="FILL=1" off-text="FILL=0" aria-label="切换图标实心样式" />
          <SearchInput
            v-model="iconQuery"
            placeholder="过滤图标名，如 search / check…"
            width="240px"
            aria-label="搜索子集图标"
          />
        </div>
      </div>

      <p class="doc-note">
        点击任意图标卡片，立即复制
        <code>&lt;span class="{{ iconFilled ? 'ms fill' : 'ms' }}" aria-hidden="true"&gt;图标名&lt;/span&gt;</code>
        代码片段。
      </p>

      <div v-if="filteredIcons.length" class="ico-grid">
        <button
          v-for="name in filteredIcons"
          :key="name"
          type="button"
          class="ico-tile"
          :title="`点击复制 ${name}`"
          @click="copyIconMarkup(name)"
        >
          <span class="ms ico-glyph" :class="{ fill: iconFilled }" aria-hidden="true">{{ name }}</span>
          <span class="ico-label mono">{{ name }}</span>
        </button>
      </div>

      <EmptyState
        v-else
        compact
        icon="search"
        title="未找到匹配的图标"
        description="尝试更换英文关键词，或在项目中运行 npm run icons 重新扫描生成子集。"
      >
        <template #action>
          <button type="button" class="m3-btn outlined sm" @click="iconQuery = ''">清空搜索</button>
        </template>
      </EmptyState>
    </section>
  </div>

  <!-- ==================== 6. 客户端工具函数 ==================== -->
  <div v-else-if="section === 'utilities'" class="m3-page-stack">
    <DemoBlock
      title="分页计算器：paginateItems + buildPageNumbers"
      description="纯函数分页与紧凑页码折叠，自动钳制越界页码，MemberTable 与列表页通用。"
      :code="PAGINATION_DEMO_CODE"
    >
      <template #controls>
        <div class="doc-row">
          <span class="doc-note">总数：</span>
          <button
            v-for="n in totalOptions"
            :key="n"
            type="button"
            class="m3-chip"
            :class="{ active: demoTotal === n }"
            @click="demoTotal = n"
          >
            {{ n }} 条
          </button>
          <span class="doc-note">每页：</span>
          <button
            v-for="ps in pageSizeOptions"
            :key="ps"
            type="button"
            class="m3-chip"
            :class="{ active: demoPageSize === ps }"
            @click="demoPageSize = ps"
          >
            {{ ps }}
          </button>
        </div>
      </template>

      <div class="doc-col">
        <div class="doc-row">
          <span class="doc-state-pill">
            第 {{ pageResult.start }}–{{ pageResult.end }} 条 / 共 {{ pageResult.total }} 条（第 {{ pageResult.page }} / {{ pageResult.totalPages }} 页）
          </span>
        </div>

        <div class="util-slice-wrap">
          <span v-for="item in pageResult.slice" :key="item" class="util-slice-chip mono">{{ item }}</span>
        </div>

        <div class="doc-row">
          <button
            type="button"
            class="m3-btn outlined sm"
            :disabled="pageResult.page <= 1"
            @click="demoPage = pageResult.page - 1"
          >
            上一页
          </button>
          <template v-for="(btn, idx) in pageButtons" :key="`${btn}-${idx}`">
            <span v-if="btn === '…'" class="util-ellipsis">…</span>
            <button
              v-else
              type="button"
              class="m3-btn sm"
              :class="btn === pageResult.page ? 'filled' : 'outlined'"
              @click="demoPage = btn"
            >
              {{ btn }}
            </button>
          </template>
          <button
            type="button"
            class="m3-btn outlined sm"
            :disabled="pageResult.page >= pageResult.totalPages"
            @click="demoPage = pageResult.page + 1"
          >
            下一页
          </button>
        </div>
      </div>
    </DemoBlock>

    <DemoBlock
      title="相对时间格式化：formatRelativeTime"
      description="用于通知中心、动态流与日报时间戳，自动在 1 分钟、1 小时、24 小时边界切换中文表述。"
      :code="RELATIVE_TIME_CODE"
    >
      <template #controls>
        <button type="button" class="m3-btn outlined sm" @click="nowTick = Date.now()">
          <span class="ms sm" aria-hidden="true">refresh</span>
          <span>刷新基准时间</span>
        </button>
      </template>

      <div class="util-time-grid">
        <div v-for="row in relativeSamples" :key="row.label" class="util-time-row">
          <span class="util-time-src">{{ row.label }}</span>
          <span class="util-time-iso mono">{{ row.iso }}</span>
          <StatusBadge tone="neutral" :label="row.formatted" />
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="主题与跨站偏好（theme.js / prefs.js）" kind="functions" :rows="UTIL_THEME_ROWS" />
    <ApiTable title="全局确认弹窗、轻提示与遮罩指令（confirm.js / toast.js / backdropClose.js）" kind="functions" :rows="UTIL_FEEDBACK_ROWS" />
    <ApiTable title="弹窗栈与无障碍焦点管理（modalStack.js）" kind="functions" :rows="UTIL_MODAL_ROWS" />
    <ApiTable title="用户隔离 SWR 视图缓存（viewCache.js）" kind="functions" :rows="UTIL_CACHE_ROWS" />
    <ApiTable title="实时广播与轮询兜底（realtime.js）" kind="functions" :rows="UTIL_REALTIME_ROWS" />
    <ApiTable title="Top-Layer 浮层工具集（floatingPopover.js）" kind="functions" :rows="UTIL_POPOVER_ROWS" />
    <ApiTable title="分页、速搜与通知状态机（pagination.js / commandPalette.js / notifications.js）" kind="functions" :rows="UTIL_DATA_ROWS" />
  </div>
</template>

<style scoped>
/* Section headings */
.gs-sec-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.gs-sec-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}

/* Setup code cards */
.gs-code-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--ss-line);
  border-radius: var(--ss-radius-lg);
  background: var(--md-sys-color-surface-container-lowest);
  overflow: hidden;
  min-width: 0;
}

.gs-code-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 11px 14px;
  border-bottom: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
  font-size: 13px;
}

.gs-code-head > div {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.gs-code-file {
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-variant);
}

.gs-code-pre {
  flex: 1;
  border: 0;
  border-radius: 0;
}

/* Quick link cards */
.gs-nav-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 15px 16px;
  border-radius: var(--ss-radius-lg);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-lowest);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.gs-nav-card:hover {
  border-color: var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-low);
}

.gs-nav-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.gs-nav-ico {
  width: 32px;
  height: 32px;
  border-radius: var(--ss-radius-md);
  background: var(--md-sys-color-surface-container);
  color: var(--md-sys-color-on-surface);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.gs-nav-arrow {
  color: var(--md-sys-color-on-surface-faint);
  transition: transform 0.15s ease, color 0.15s ease;
}

.gs-nav-card:hover .gs-nav-arrow {
  color: var(--md-sys-color-on-surface);
  transform: translateX(2px);
}

.gs-nav-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}

.gs-nav-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--md-sys-color-on-surface-variant);
}

/* Tokens grid */
.tok-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
  gap: 10px;
}

.tok-card {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 12px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-lowest);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  min-width: 0;
  transition: border-color 0.14s ease, background-color 0.14s ease;
}

.tok-card:hover {
  border-color: var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-low);
}

.tok-swatch {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid var(--ss-line-strong);
  flex: none;
}

.tok-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.tok-name {
  font-family: var(--ss-mono);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tok-role {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-variant);
}

.tok-val {
  font-size: 11px;
  color: var(--md-sys-color-on-surface-faint);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tok-scale-list,
.tok-shadow-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tok-radius-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-lowest);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.14s ease;
}

.tok-radius-item:hover {
  border-color: var(--ss-line-strong);
}

.tok-radius-box {
  width: 34px;
  height: 34px;
  flex: none;
  border: 1.5px solid var(--md-sys-color-primary);
  background: var(--md-sys-color-surface-container);
}

.tok-shadow-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 16px;
  border: 0;
  border-radius: var(--ss-radius-lg);
  background: var(--ss-raised);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.tok-font-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border-radius: var(--ss-radius-lg);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-lowest);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.14s ease;
}

.tok-font-card:hover {
  border-color: var(--ss-line-strong);
}

.tok-font-kicker {
  font-size: 11.5px;
  color: var(--md-sys-color-info);
}

.tok-font-sample-sans {
  margin: 0;
  font-family: var(--ss-font);
  font-size: 15px;
  font-weight: 500;
  color: var(--md-sys-color-on-surface);
}

.tok-font-sample-mono {
  margin: 0;
  font-size: 13.5px;
  color: var(--md-sys-color-on-surface);
}

/* Styles demo helpers */
.st-divider {
  width: 1px;
  height: 20px;
  background: var(--ss-line);
  margin: 0 4px;
}

.st-input-disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background: var(--md-sys-color-surface-container-low);
}

.st-input-error {
  border-color: var(--md-sys-color-error);
}

.st-input-error:focus {
  border-color: var(--md-sys-color-error);
  box-shadow: 0 0 0 3px var(--md-sys-color-error-soft);
}

.st-field-err {
  font-size: 12px;
  color: var(--md-sys-color-error);
}

.st-skel-demo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-lowest);
}

.st-skel-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

/* Anti-drift guide */
.drift-card {
  border: 1px solid var(--ss-line);
  border-radius: var(--ss-radius-lg);
  background: var(--md-sys-color-surface-container-lowest);
  overflow: hidden;
}

.drift-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 15px 18px;
  border-bottom: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
}

.drift-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--ss-radius-sm);
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface);
  font-size: 12px;
  font-weight: 700;
  flex: none;
}

.drift-meta {
  min-width: 0;
}

.drift-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}

.drift-reason {
  margin: 4px 0 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--md-sys-color-on-surface-variant);
}

.drift-compare {
  padding: 14px;
  align-items: stretch;
}

.drift-pane {
  display: flex;
  flex-direction: column;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  overflow: hidden;
  min-width: 0;
}

.drift-pane.is-bad {
  border-color: color-mix(in srgb, var(--md-sys-color-error) 30%, var(--ss-line));
}

.drift-pane.is-good {
  border-color: color-mix(in srgb, var(--md-sys-color-success) 32%, var(--ss-line));
}

.drift-pane-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 600;
  border-bottom: 1px solid var(--ss-line);
}

.drift-pane.is-bad .drift-pane-bar {
  background: var(--md-sys-color-error-soft);
  color: var(--md-sys-color-error);
}

.drift-pane.is-good .drift-pane-bar {
  background: var(--md-sys-color-success-soft);
  color: var(--md-sys-color-success);
}

.drift-pre {
  margin: 0;
  padding: 12px 14px;
  flex: 1;
  background: var(--md-sys-color-surface-container);
  font-family: var(--ss-mono);
  font-size: 12px;
  line-height: 1.65;
  color: var(--md-sys-color-on-surface);
  overflow-x: auto;
}

/* Icons workflow & gallery */
.ico-card-foot {
  margin: 0;
  padding: 10px 14px;
  border-top: 1px solid var(--ss-line);
  font-size: 12px;
  line-height: 1.55;
  color: var(--md-sys-color-on-surface-variant);
}

.ico-card-foot code {
  font-family: var(--ss-mono);
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface);
}

.ico-gallery-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.ico-gallery-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.ico-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
  gap: 8px;
}

.ico-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 14px 8px 12px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-lowest);
  color: var(--md-sys-color-on-surface);
  font: inherit;
  cursor: pointer;
  min-width: 0;
  transition: border-color 0.14s ease, background-color 0.14s ease;
}

.ico-tile:hover {
  border-color: var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-low);
}

.ico-glyph {
  font-size: 24px;
}

.ico-label {
  max-width: 100%;
  font-size: 11px;
  color: var(--md-sys-color-on-surface-variant);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Utilities demos */
.util-slice-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.util-slice-chip {
  padding: 3px 9px;
  border-radius: var(--ss-radius-sm);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
  font-size: 12px;
  color: var(--md-sys-color-on-surface);
}

.util-ellipsis {
  padding: 0 4px;
  color: var(--md-sys-color-on-surface-faint);
}

.util-time-grid {
  display: flex;
  flex-direction: column;
}

.util-time-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 9px 0;
  border-bottom: 1px solid var(--ss-line);
  font-size: 13px;
}

.util-time-row:first-child {
  padding-top: 0;
}

.util-time-row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.util-time-src {
  font-weight: 500;
  color: var(--md-sys-color-on-surface);
  min-width: 84px;
}

.util-time-iso {
  font-size: 12px;
  color: var(--md-sys-color-on-surface-variant);
  flex: 1;
}
</style>
