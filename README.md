# @goldeneggs/ui

> **关于本库**：`@goldeneggs/ui` 是 **GoldenEggs** 为自有应用体系维护的内部共享 Vue 3 组件库（因多项目构建分发需要公开发布至 npm）。组件形态与 API 会优先随内部需求演进，不承诺面向外部的长期向后兼容；同时代码以 **MIT 协议**完全开源，**欢迎直接使用、参考实现、直接把代码拿去改造，也欢迎提 Issue 或建议一起交流**。

轻量、克制的 **Material Design 3 Monochrome × Stageshow** Vue 3 组件库，覆盖 **55 个领域无关组件**、CSS `@layer` 样式分层、单命名空间 `--ge-*` Token、`ConfigProvider` 双语国际化与离线自托管图标工具链。

> **在线交互式组件文档与 Demo**：[`https://goldeneggs-workshop.github.io/ge-ui/`](https://goldeneggs-workshop.github.io/ge-ui/)（覆盖全部组件实时交互预览、中/英文即时切换、品牌色换肤、Token 色板、可折叠源码、API 参考与离线图标检索）

- **零运行时第三方依赖**（仅需 `vue ^3.5`），纯 ESM 源码直出，由业务侧 Vite 直接编译与 Tree-Shake；
- **CSS `@layer` 样式分层架构**：内置 `@layer ge.tokens, ge.reset, ge.base, ge.patterns`，宿主未分层样式天然可覆写；存量或 Tailwind 项目可跳过 `reset.css` 按需引入；
- **单命名空间 `--ge-*` / `.ge-*` 体系**：明暗双主题与系统 `prefers-color-scheme` 同步，零裸 `:root` 别名污染；
- **内置 `ConfigProvider` 国际化**：开箱支持简体中文（`zh-CN`）、英文（`en-US`）及任意局部文案覆写，驱动全库组件实时响应；
- **全 Top-Layer 浮层引擎**：`Select`、`DatePicker`、`TimePicker`、`Tooltip`、`Popover`、`DropdownMenu` 基于 Popover API + Teleport，嵌在 `<dialog showModal()>` 或 `overflow: hidden` 容器内绝不裁切；
- **内置自托管图标子集脚本**：构建期按源码实际使用自动裁剪 Material Symbols Rounded（~100KB woff2），运行时零外部字体请求；
- **完整 TypeScript 类型提示**：完整 `types/index.d.ts`，VS Code / Cursor / Volar 开箱即得 Props / Events / Slots / 工具函数补全。

---

## 快速开始（3 分钟起一个新 App）

### 1. 安装

在业务项目 `package.json` 中加入：

```json
{
  "dependencies": {
    "@goldeneggs/ui": "^1.0.0",
    "vue": "^3.5.44"
  }
}
```

### 2. 入口引入分层样式与指令（`src/main.js`）

```js
import { createApp } from 'vue'
import '@goldeneggs/ui/styles' // 依次声明并加载 @layer ge.tokens, ge.reset, ge.base, ge.patterns
import './iconfont.css'        // 由 npm run icons 自动生成的本地图标字体
import GeUI from '@goldeneggs/ui'
import App from './App.vue'

createApp(App).use(GeUI).mount('#app')
```

> **渐进接入 / 跳过 Reset**：若宿主项目已使用 Tailwind CSS 或自有全局重置，可跳过 `reset.css` 按需组合：
> ```js
> import '@goldeneggs/ui/styles/tokens.css'
> import '@goldeneggs/ui/styles/base.css'
> import '@goldeneggs/ui/styles/patterns.css'
> ```

### 3. 根组件挂载 `ConfigProvider` 与全局反馈（`src/App.vue`）

```vue
<script setup>
import { ref } from 'vue'
import {
  Button,
  ConfigProvider,
  ConfirmDialog,
  DatePicker,
  Select,
  ToastStack,
  confirmDialog,
  toast,
} from '@goldeneggs/ui'

const locale = ref('zh-CN') // 支持 'zh-CN' | 'en-US' | Partial<LocaleConfig>
const stage = ref('dev')
const due = ref('')

async function onDelete() {
  const ok = await confirmDialog({
    title: '删除条目',
    message: '删除后不可恢复，确认继续吗？',
    confirmText: '删除',
    danger: true,
  })
  if (ok) toast('已删除', 'success')
}
</script>

<template>
  <ConfigProvider :locale="locale">
    <ToastStack />
    <ConfirmDialog />

    <Select
      v-model="stage"
      :options="[
        { value: 'idea', label: '立项中' },
        { value: 'dev', label: '开发中', sub: '进行中' },
        { value: 'live', label: '已上线' },
      ]"
    />
    <DatePicker v-model="due" clearable placeholder="目标日期" />
    <Button variant="danger" @click="onDelete">删除</Button>
  </ConfigProvider>
</template>
```

---

## 主题切换、单命名空间 Token 与国际化

### 切换明暗主题

```js
import { useTheme } from '@goldeneggs/ui'

const { theme, isDark, setTheme, toggleTheme } = useTheme({
  storageKey: 'app_theme',
  cookieName: 'app_theme',      // 可选：跨同根域共享主题偏好
  cookieDomain: '.example.com', // 可选
})
```

不设 `data-theme` 时自动跟随系统 `prefers-color-scheme`。

### 品牌换肤（覆写 `--ge-*` Token）

由于 `@goldeneggs/ui` 的全部 Token 声明在 `@layer ge.tokens` 中，宿主侧普通 `:root` 样式天然拥有更高优先级，无需 `!important`：

```css
:root {
  --ge-primary: #4f46e5;
  --ge-primary-hover: #4338ca;
  --ge-on-primary: #ffffff;
  --ge-accent: #10b981;
  --ge-radius-md: 10px;
  --ge-radius-lg: 14px;
}
```

### 国际化（`ConfigProvider` + `utils/locale.js`）

- 传字符串切换内置语言包：`<ConfigProvider locale="zh-CN">` 或 `<ConfigProvider locale="en-US">`。
- 传对象局部覆写任意分组文案：`<ConfigProvider :locale="{ select: { placeholder: 'Pick one…' } }">`。
- 组合式函数 `provideLocale()` / `useLocale()` / `resolveLocale()` 与 `zhCN` / `enUS` 均从根入口导出。

### 常用基础原子类与布局模式（`base.css` / `patterns.css`）

- **按钮**：`.ge-btn`（变体 `filled` / `tonal` / `outlined` / `text` / `danger` / `danger-filled`，尺寸 `xs` / `sm` / `lg`）、`.ge-icon-btn`（推荐使用 `<Button>` 原语）。
- **表单**：`.ge-field`、`.ge-label`、`.ge-input` / `.ge-textarea`（`.is-invalid` 校验红框；推荐使用 `<FormField>` / `<Input>` / `<Textarea>`）。
- **页面与列表**：`.ge-page-stack`（`20px`）/ `.ge-page-stack.compact`（`16px`）、`.ge-card`（默认零内边距）、`.ge-table-wrap` + `.ge-table`、`.ge-list` + `.ge-list-head` + `.ge-list-row`（扁平通栏实体列表）、`.ge-aside-flat` + `.ge-aside-sec`（扁平侧栏）、`.ge-st-*`（设置区共享排版）。
- **辅助与状态**：`.ge-legend-bar` + `.ge-legend-item`、`.ge-copy-pill`、`.ge-focus-pulse`、`.ge-skel` / `.ge-skel-pill` / `.ge-skel-circle`、`.ge-live-dot`、`.ge-mono` / `.ge-mono-num`。
- **语义色 Token**：`--ge-success` / `--ge-warning` / `--ge-error` / `--ge-info` 及对应 `-soft` 柔底，明暗与 `prefers-color-scheme: dark` 三套同步。

---

## 全量 55 个组件速查表

### 基础原语（11）

| 组件 | 用途 | 核心 Props / 特性 |
|---|---|---|
| `Button` | 全变体按钮与链接按钮 | `variant`, `size` (`xs\|sm\|md\|lg`), `icon`, `iconRight`, `iconOnly`, `loading`, `disabled`, `block`, `href`, `target` |
| `Input` | 单行输入框 | `modelValue`, `type`, `size` (`sm\|md\|lg`), `clearable`, `prefixIcon`, `suffixIcon`, `invalid`, `readonly`, `disabled`; Slots: `#prefix`, `#suffix` |
| `Textarea` | 多行文本域 | `modelValue`, `rows`, `autosize`, `maxlength`, `showCount`, `invalid`, `readonly`, `disabled` |
| `Checkbox` | 复选框（布尔/数组双模） | `modelValue`, `value`, `indeterminate`, `label`, `description`, `size` (`sm\|md`), `disabled` |
| `FormField` | 表单字段包装器 | `label`, `required`, `hint`, `error`, `forId`, `inline`; Slots: `#label`, `#hint`, `#error` |
| `Avatar` | 头像与自动首字回退 | `src`, `name`, `size` (`xs\|sm\|md\|lg\|number`), `shape` (`circle\|rounded`) |
| `Skeleton` | 骨架屏占位 | `variant` (`text\|rect\|pill\|circle`), `width`, `height`, `lines`, `animated` |
| `ConfigProvider` | 全局国际化与主题上下文 | `locale` (`'zh-CN'\|'en-US'\|Partial<LocaleConfig>`), `theme` (`''\|'light'\|'dark'`) |
| `StatusBadge` | 语义状态徽标 | `label`, `tone` (`neutral\|success\|warning\|error\|info\|accent`), `dot`, `size` (`sm\|md`) |
| `BrandLogo` | 几何 SVG 品牌标识与循环加载动效 | `size`, `variant` (`grid\|pass\|flask\|egg`), `animated`, `cutout`, `label`; Slot: `#default` 自定义 SVG |
| `Switch` | 无障碍 `role="switch"` 开关 | `modelValue`, `label`, `description`, `stateText`, `onText`, `offText`, `size` (`md\|sm`), `disabled` |

### 表单选择器与筛选（6）

| 组件 | 用途 | 核心 Props / 特性 |
|---|---|---|
| `Select` | Top-Layer 下拉选择器 | `modelValue`, `options`, `size` (`xs\|sm\|md\|lg`), `inline`, `searchable`（>10 项自动开启）, `placeholder`, `disabled` |
| `DatePicker` | Top-Layer 月历选择器（支持方向键网格导航） | `modelValue` (`YYYY-MM-DD`), `min`, `max`, `clearable`, `size` (`md\|sm`), `inline`, `disabled` |
| `TimePicker` | Top-Layer 时分选择器 | `modelValue` (`HH:MM`), `size` (`xs\|sm\|md`), `placeholder`, `disabled`（内置快捷预设） |
| `FilterBar` | 32px 统一筛选工具栏 | `compact`; Slots: `default`, `#right`, `#sub` |
| `FilterChips` | 单选/多选胶囊筛选组 | `modelValue`, `items`, `multiple`, `scrollable`, `size` (`md\|sm`) |
| `SearchInput` | 带清空按钮搜索框 | `modelValue`, `placeholder`, `size` (`sm\|md`), `width`, `disabled`; `@clear` |

### 布局与导航（10）

| 组件 | 用途 | 核心 Props / 特性 |
|---|---|---|
| `AppShell` | 统一应用壳层（折叠侧栏 + 面包屑顶栏 + 移动底栏） | `appName`, `logo` (`grid\|pass\|flask\|egg`), `breadcrumbs`, `navItems`, `footerItems`, `activeKey`, `primaryAction`, `user`, `showSearch`, `v-model:collapsed` |
| `PageHeader` | 统一页面标题栏 | `title`, `subtitle`, `backLabel`; `@back`; Slots: `#title`, `#subtitle`, `#meta`, `#actions` |
| `BackBar` | 轻量顶部返回条 | `label`, `href`; `@back`; Slot: `#extra` |
| `SegmentedTabs` | 分段选项卡（WAI-ARIA 方向键导航） | `modelValue`, `items`, `label`, `size` (`md\|sm`), `scrollable` |
| `UnderlineTabs` | 下划线详情页签（WAI-ARIA 方向键导航） | `modelValue`, `items`, `variant` (`default\|prominent`), `hideIcons`; Slot: `#actions` |
| `TwoColumnLayout` | 主内容 + 右侧栏响应式双栏布局 | `sidebarWidth`, `singleColumn`, `asideLabel`; Slots: `#main` / `default`, `#aside` |
| `SettingsLayout` | 全宽左分割线设置布局（含移动端钻入） | `sections`（支持 `group` / `tag` / `count` / `badgeTone` / `dotTone` / `dirty` / `conflict` / `danger`）, `v-model`, `v-model:mobileDetail`, `navWidth` |
| `CollapsePanel` | CSS Grid 0fr→1fr 平滑折叠容器 | `v-model:open`; Slot: `#default="{ open, toggle, setOpen }"`（折叠态自动注入 `inert`） |
| `PageTransition` | 零闪烁仅入场切页动效 | Slot: `default`（自动响应 `prefers-reduced-motion`） |
| `BootScreen` | 全屏冷启动加载页 | `logo` (`grid\|pass\|flask\|egg`), `label`, `size` (`48`), `animated` (`true`); Slot: `#logo` |

### 弹窗、浮层与反馈（11）

| 组件 | 用途 | 核心 Props / 特性 |
|---|---|---|
| `Dialog` | 模态对话框（支持 `v-model:open` 与 `v-if`） | `open`, `title`, `width`, `closable`, `mobileSheet`; 焦点圈禁、回焦与浮层 Esc 协调 |
| `SideSheet` | 右侧滑出抽屉（支持 `v-model:open`） | `open`, `title`, `width`, `closable`; 防拖选误关、锁滚动与焦点恢复 |
| `ConfirmDialog` | 全局 Promise 确认/输入弹窗 | 由 `confirmDialog()` / `promptDialog()` 驱动，原生 `<dialog>` Top-Layer 渲染 |
| `ToastStack` | 全局轻提示队列 | 由 `toast()` / `dismissToast()` 驱动，支持 `info` / `success` / `warning` / `error` 与动作按钮 |
| `Tooltip` | Top-Layer 悬浮提示气泡 | `content`, `placement` (`top\|bottom\|left\|right`), `delay`, `disabled`; Slot: `#content` |
| `Popover` | Top-Layer 自定义浮层卡片 | `v-model:open`, `placement`, `align`, `matchTriggerWidth`, `minWidth`, `gap`, `trigger` (`click\|manual`) |
| `DropdownMenu` | Top-Layer WAI-ARIA 下拉菜单 | `items`（图标/快捷键/分割线/禁用/外链/危险项）, `placement`, `align`; Slots: `#trigger`, `#header`, `#footer` |
| `CommandPalette` | `Cmd/Ctrl+K` 全局速搜面板 | `v-model:open`, `items`, `placeholder`, `emptyText`, `shortcut`; `@select` |
| `PlatformSwitcherDialog` | 纯配置化多工作区切换弹窗 | `v-model:open`, `platforms`, `current`, `accountItem`, `openInNewTab`; Slots: `#icon`, `#meta` |
| `InlineBanner` | 语义内联横幅 | `tone` (`info\|success\|warning\|error`), `icon`, `title`, `description`, `compact`, `role`; Slot: `#actions` |
| `ConflictResolver` | 乐观并发字段冲突决策面板 | `items`, `title`, `serverLabel`, `draftLabel`, `mono`; `@resolve(key, 'server' \| 'local')` |

### 数据、表格、流程与摘要（13）

| 组件 | 用途 | 核心 Props / 特性 |
|---|---|---|
| `DataTable` | 通用数据表格（多选、分页、骨架与空态） | `items`, `columns`, `rowKey`, `loading`, `pageSize`, `selectable`, `v-model:selectedKeys`, `rowSelectable`, `compact`, `rowClickable`; Slots: `#cell-*`, `#empty`, `#footer` |
| `Pagination` | 独立分页器 | `v-model:page`, `v-model:pageSize`, `total`, `pageSizeOptions`, `showTotal`, `showSizeChanger`, `compact`; `@change` |
| `MetricStrip` | 单条细线分隔 KPI 指标带 | `items`, `columns`, `compact`, `borderless`; `@select` |
| `EmptyState` | 标准/紧凑空状态占位 | `icon`, `title`, `description`, `compact`; Slots: `#icon`, `#action` |
| `MemberTable` | 基于 `DataTable` 的统一成员列表 | `items`, `columns`, `v-model:search`, `v-model:selectedKeys`, `selectable`, `refreshable`; Slots: `#filters`, `#toolbar-right`, `#bulk-actions`, `#member-badges`, `#cell-*` |
| `CompactMemberList` | 面向窄侧栏的紧凑成员列表 | `items`, `maxVisible`, `emptyText`, `moreLabel`; `@more` |
| `DetailHero` | 详情页统一头部（`flat` / `card`） | `title`, `subtitle`, `variant`, `steps`, `currentStep` (0-based), `activeStep` (0-based), `interactiveSteps`, `progress`; `@select-step` |
| `StageRail` | 0-based 离散阶段进度轨 | `items`, `currentStep` (0-based), `activeStep` (0-based), `activeKey`, `dashedFuture`; `@select({ item, index, key })` |
| `PriorityCard` | 重点行动 / 信息 / 阻塞告警卡片 | `tone` (`neutral\|info\|error`), `kicker`, `title`, `description`, `icon`, `thumbnail`, `alertBadge`, `actionLabel`, `actionTone`; `@action` |
| `ActivityHeatmap` | 纯二元日历活跃热力图（自适应周数与防月标重叠） | `activeDates`, `endDate`, `weeks`, `autoWeeks`, `minWeeks`, `maxWeeks`, `fluid`, `selectedDate`, `clickable`, `showLegend`, `showSummary`, `compact`; `@select` |
| `ContextNotesCard` | 默认折叠只读参考背景卡片（含零自由输入预设单选反馈弹窗） | `title`, `subtitle`, `items`, `loading`, `defaultOpen`, `flagOptions`, `submittingId`, `compact`; `@flag`, `@toggle`; Slot: `#item-actions` |
| `DigestCard` | 领域无关结构化摘要卡片 | `report`, `fallbackMeta`, `sourceLabels`, `statusLabels`, `versionLabels`, `sourcesSummary`, `canOpen`, `canEdit`, `allowGenerate`, `ready`, `busy`, `activeRun`, `loadVersions` |
| `DigestPanel` | 摘要列表与版本修订面板（草稿保护） | `reports`, `loading`, `canEdit`, `allowGenerate`, `ready`, `busy`, `activeRun`, `activeRuns`, `today`, `initialVisible`, `loadVersions`, `sourceLabels`, `sourcesSummary`; `@generate`, `@revise`, `@cancel-pending`, `@refresh` |

### 认证、账号与通知（4）

| 组件 | 用途 | 核心 Props / 特性 |
|---|---|---|
| `LoginScreen` | 极简单页登录视图 | `logo`, `title`, `subtitle`, `actionLabel`, `actionHref`, `actionIcon`, `error`; `@action`; Slot: `#logo` |
| `AccessDeniedScreen` | 无权限访问引导页 | `logo`, `title`, `message`, `user`, `platforms`, `accountUrl`, `accountLabel`, `logoutLabel`, `showLogout`; `@select-platform`, `@logout` |
| `UserMenu` | 顶栏用户头像下拉菜单 | `user`, `accountUrl`, `accountLabel`, `appendReturnTo`, `items`, `showLogout`, `compact`; `@select`, `@logout` |
| `NotificationMenu` | 统一通知中心浮层（配套 `useNotificationCenter`） | `items`, `unread`, `tabs`, `v-model:activeTab`, `hasUnread`, `busy`, `readonly`; `@select`, `@mark-read`, `@mark-all`, `@enable-browser` |

---

## 客户端工具函数

| 模块 / 导出 | 说明 |
|---|---|
| `LOCALE_KEY` / `zhCN` / `enUS` / `resolveLocale` / `provideLocale` / `useLocale` | 国际化语言包与响应式上下文注入工具 |
| `useTheme(options?)` / `applyTheme(val)` / `readSharedPref` / `writeSharedPref` | 明暗主题状态、系统跟随及 `localStorage` / 跨子域 Cookie 持久化 |
| `confirmDialog(opts)` / `promptDialog(opts, defaultValue?)` | 异步确认框与单行/多行输入确认框（Promise 驱动，替代原生弹窗） |
| `toast(msg, typeOrOpts, duration)` / `dismissToast(id)` | 全局轻提示队列，支持 `info` / `success` / `warning` / `error` 与撤销动作条 |
| `backdropClose`（`v-backdrop-close`） | 防止选中文字拖到遮罩时误关弹窗的 Vue 指令 |
| `pushModal` / `activeModalCount` / `getFocusableElements` / `focusFirstInContainer` | LIFO 模态栈、引用计数锁滚动、Tab 焦点圈禁与关闭自动回焦 |
| `setCacheScope` / `setCachePrefix` / `getCached` / `setCached` / `removeCached` / `clearViewCache` | 按用户隔离的 Memory + `sessionStorage` SWR 缓存，登出自动清空 |
| `paginateItems` / `buildPageNumbers` / `filterCommandItems` / `groupCommandItems` | 纯函数前端分页计算、紧凑页码折叠与速搜前缀评分排序 |
| `formatRelativeTime(iso, now?, locale?)` / `useNotificationCenter(options?)` | 双语相对时间格式化与零业务耦合通知中心状态机 |
| `floatingPopover` 工具集 | Popover Top-Layer 定位翻转与全局单活浮层注册表 |
| `sanitizeHref(raw)` | 链接协议白名单净化（仅放行安全相对路径与 `http:`/`https:`/`mailto:`，拦截 `javascript:`/`data:`/`vbscript:`/`//` 及控制字符） |

---

## 消费侧防样式漂移最佳实践

1. **利用 `@layer` 分层，按需跳过 `reset.css`**：全量样式位于 `@layer ge.tokens, ge.reset, ge.base, ge.patterns`；业务侧未分层样式可自然覆写，不必堆砌 `!important`；如与外部 reset（如 Tailwind Preflight）共存，跳过 `reset.css` 单独引入其余三层即可。
2. **零优先级全局重置**：若业务侧仍需全局重置边距，务必用零优先级 `:where(...)` 包裹，避免压过组件内部单类规则（如 `.ge-st-desc`、`.ge-ph-sub`）。
3. **禁止覆写共享基座类语义**：不要在全局修改 `.ge-mono` 字号或给 `.ge-card` 强加全局 `padding`。
4. **零手写遮罩与原生选择器**：弹窗/抽屉一律用 `Dialog` / `SideSheet`，按钮优先用 `Button` / `.ge-btn`，表格与分页用 `DataTable` / `Pagination`，语义色全部走 `--ge-*` Token。
5. **动态图标保持可静态扫描**：`ge-icons-build` 会扫描 `<span class="ms">literal</span>`、`icon="..."`、`icon: '...'` 与 `ICON_PRESETS` 数组；避免将图标名藏在运行时动态拼串中。

---

## v0.9 → v1.0 迁移指引

`v1.0.0` 完成了公开组件库的标准化收口，主要破坏性变更如下：

1. **样式变量与类名统一单命名空间**：
   - CSS Token 全部收敛至 `--ge-*`（`styles/tokens.css`，位于 `@layer ge.tokens`），不再暴露旧版双前缀与裸 `:root` 全局别名。
   - 基础原子类与共享布局类全部统一至 `.ge-*`（`.ge-btn`、`.ge-icon-btn`、`.ge-card`、`.ge-input`、`.ge-textarea`、`.ge-page-stack`、`.ge-table-wrap`、`.ge-table`、`.ge-list-*`、`.ge-skel` 等）。
2. **组件重命名**：
   - `M3Select` → `Select` · `M3DatePicker` → `DatePicker` · `M3TimePicker` → `TimePicker` · `M3Switch` → `Switch` · `M3Dialog` → `Dialog`
   - `ProjectReportCard` → `DigestCard` · `ProjectDailyPanel` → `DigestPanel`（数据字段与标签映射全面领域无关化，`modelReady` → `ready`，`showProjectHeader` → `showHeader`，`projectHref` → `href`，`canOpenProject` → `canOpen`，`rawProject` → `fallbackMeta`）
3. **移除 / 迁出的旧组件与模块**：
   - `AnnotateControls`：已迁出至专用批注包 `@goldeneggs/markup`。
   - `AsideCard` / `SettingsSection`：改用 `patterns.css` 扁平布局类（`.ge-aside-flat` / `.ge-aside-sec`、`.ge-st-panel` / `.ge-st-subblock`）或 `.ge-card`。
   - `MemberRolesDialog` / `RepoChip`：属具体业务组合，改在应用侧用 `Dialog` + `Select` / `StatusBadge` 组合。
   - `utils/realtime.js`：移除与特定后端协议绑定的客户端模块，由业务应用自行管理实时通道。
4. **API 行为标准化**：
   - `StageRail` 与 `DetailHero` 全部统一为 **0-based** `currentStep` / `activeStep`，且 `StageRail` `@select` 统一回传 `{ item, index, key }`。
   - `PriorityCard` `tone` 收口为 `'neutral' | 'info' | 'error'`（默认 `'neutral'`）。
   - `BrandLogo` 仅保留 `'grid' | 'pad' | 'egg'` 三种几何变体，并新增 `#default` 自定义 SVG 插槽。
   - `Dialog`、`SideSheet`、`PlatformSwitcherDialog`、`CollapsePanel` 全面支持 `v-model:open`（同时向后兼容 `v-if`）。
   - `ToastStack` / `toast()` 新增 `'warning'` 语义级别。

---

## 自托管 Material Symbols 图标工作流

无需在 `index.html` 外链 Google Fonts。消费项目只需在 `package.json` 添加：

```json
{
  "scripts": {
    "icons": "ge-icons-build",
    "check:icons": "ge-icons-check",
    "prebuild": "ge-icons-check"
  }
}
```

- 运行 `npm run icons`：自动扫描当前项目 `src/`、`server/`（如有）以及 `@goldeneggs/ui/components/` 用到的所有图标，生成 `src/assets/fonts/material-symbols-subset.woff2`、`src/iconfont.css` 与 `scripts/iconfont-manifest.json`。
- 运行 `npm run build`：自动触发离线 `ge-icons-check` 守卫，防止遗漏图标上线。

---

## 本地交互式文档站与测试

```bash
npm install
npm run dev              # 启动本地交互式文档站（实时试用明暗主题、品牌换肤与中/英双语）
npm run icons:playground # 重新裁剪文档站离线图标子集
npm run build:playground # 构建静态文档站至 dist-playground/
npm test                 # 运行单元测试与组件测试套件
```

## License

[MIT](./LICENSE)
