# @goldeneggs/ui

轻量、克制的 **Material Design 3 Monochrome × Stageshow** Vue 3 组件与基础交互库。

> **在线交互式组件文档与 Demo**：[`https://goldeneggs-workshop.github.io/ge-ui/`](https://goldeneggs-workshop.github.io/ge-ui/)（覆盖全部 45 个组件实时交互预览、可折叠源码、API 参考、Token 色板、防漂移指南与离线图标检索）

- **零运行时第三方依赖**（仅需 `vue ^3.5`），纯 ESM 源码直出，由业务侧 Vite 直接编译与 tree-shake；
- **全 Top-Layer 浮层引擎**：下拉框、日历、时间选择器基于 Popover API + Teleport，嵌在 `<dialog showModal()>` 或 `overflow: hidden` 容器内也绝不裁切；
- **明暗双主题 + 易换肤 Token**：支持 `data-theme="light" | "dark"` 及系统深浅色自适应，业务应用覆盖少量 CSS 变量即可换肤；
- **内置自托管图标子集脚本**：构建期按源码实际使用自动裁剪 Material Symbols Rounded（~70KB woff2），运行时零外部字体请求；
- **完整 TypeScript 类型提示**：手写 `types/index.d.ts`，VS Code / Cursor / Volar 开箱即得 Props / Events / 工具函数补全。

---

## 快速开始（3 分钟起一个新 App）

### 1. 安装

在业务项目 `package.json` 中加入：

```json
{
  "dependencies": {
    "@goldeneggs/ui": "^0.9.12",
    "vue": "^3.5.44"
  }
}
```

### 2. 入口引入样式与指令（`src/main.js`）

```js
import { createApp } from 'vue'
import '@goldeneggs/ui/styles' // 等价于依次引入 tokens.css + base.css
import './iconfont.css'         // 由 npm run icons 自动生成的本地图标字体
import GeUI from '@goldeneggs/ui'
import App from './App.vue'

createApp(App).use(GeUI).mount('#app')
```

> 存量项目若只希望渐进引入主题变量、暂不启用全局基础样式，可单独引入 `import '@goldeneggs/ui/styles/tokens.css'`。

### 3. 在根组件挂载全局弹窗与轻提示（`src/App.vue`）

```vue
<script setup>
import { ref } from 'vue'
import { ConfirmDialog, M3DatePicker, M3Select, ToastStack, confirmDialog, toast } from '@goldeneggs/ui'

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
  <ToastStack />
  <ConfirmDialog />

  <M3Select
    v-model="stage"
    :options="[
      { value: 'idea', label: '立项中' },
      { value: 'dev', label: '开发中', sub: '进行中' },
      { value: 'live', label: '已上线' },
    ]"
  />
  <M3DatePicker v-model="due" clearable placeholder="目标日期" />
  <button type="button" class="m3-btn danger" @click="onDelete">删除</button>
</template>
```

---

## 主题切换与品牌换肤

### 切换明暗主题

```js
document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
```

不设 `data-theme` 时自动跟随系统 `prefers-color-scheme`。

### 新 App 定制主题色 / 圆角

在导入 `@goldeneggs/ui/styles` 后，覆盖所需 Token 即可：

```css
:root {
  --md-sys-color-primary: #2563eb;
  --md-sys-color-primary-hover: #1d4ed8;
  --md-sys-color-on-primary: #ffffff;
  --md-sys-color-accent: #10b981;
  --ss-radius-md: 10px;
  --ss-radius-lg: 14px;
}
```

常用基础原子类（来自 `styles/base.css`）：
- 按钮：`.m3-btn`（变体 `filled` / `tonal` / `outlined` / `text` / `danger` / `danger-filled` / `sm`）、`.m3-icon-btn`
- 页面堆叠与辅助条：`.m3-page-stack`（`20px` 间距）/ `.m3-page-stack.compact`（`16px` 间距）、`.ge-legend-bar` + `.ge-legend-item`、`.ge-copy-pill`、`.ge-focus-pulse`
- 卡片、列表与表格：`.m3-card`（默认零内边距）、`.ge-pj-list` + `.ge-pj-row`（扁平项目/实体列表行）、`.ge-aside-flat`（扁平侧栏）、`.ge-st-*`（设置区共享排版）、`.m3-table-wrap` + `.m3-table`
- 表单与筛选：`.m3-field`、`.m3-label`、`.m3-input`、`.m3-textarea`、`.m3-chip`（筛选栏 `sm` 控件统一锁定 `32px` 高度）
- 弹窗与导航：`M3Dialog` / `SideSheet`（内置 `modalStack` 焦点圈禁、关闭回焦与浮层协调）、`.m3-tab`
- 语义色变量（`styles/tokens.css`，明/暗及 `prefers-color-scheme: dark` 三套同步）：`--md-sys-color-{success,warning,error,info}` 及对应 `-soft` 变体
- 骨架屏与状态：`.m3-skel` / `.m3-skel-pill` / `.m3-skel-circle`、`.live-dot`、`.mono` / `.mono-num`

---

## 组件速查

| 组件 | 用途 | 核心 Props | Events / Slots |
|---|---|---|---|
| `M3Select` | Top-Layer 自定义下拉（键盘导航，>10 项自动开启搜索） | `modelValue`, `options`（字符串或 `{ value, label, sub, disabled }`）, `size` (`md\|sm\|xs`), `inline`, `searchable`, `placeholder`, `searchPlaceholder`, `emptyText`, `disabled` | `update:modelValue`, `change` |
| `M3DatePicker` | Top-Layer 月历选择器（`YYYY-MM-DD`） | `modelValue`, `min`, `max`, `clearable`, `size` (`md\|sm`), `inline`, `placeholder`, `todayText`, `clearText`, `disabled` | `update:modelValue`, `change` |
| `M3TimePicker` | Top-Layer 时分选择器（`HH:MM`，带常用预设） | `modelValue`, `size` (`md\|sm\|xs`), `placeholder`, `disabled` | `update:modelValue`, `change` |
| `ConfirmDialog` | 全局 Promise 确认/输入弹窗（替代 `window.confirm` 与 `window.prompt`） | 无（由 `confirmDialog()` / `promptDialog()` 驱动） | — |
| `ToastStack` | 全局轻提示队列（支持 `info` / `success` / `error` 与动作按钮） | 无（由 `toast()` 驱动） | — |
| `SideSheet` | 右侧滑出抽屉（内置防拖选误关闭、Esc 关闭、焦点圈禁/回焦、背景锁滚动） | `title`, `width`（默认 `440px`） | `@close`；Slots：`default`、`#title`、`#foot` |
| `AppShell` | 统一应用骨架（默认收起固定图标轴零跳动侧栏 + 顶栏回主页/多级面包屑/搜索 + 移动端底栏 + 主题切换 + `UserMenu`） | `appName`, `logo`, `title`, `breadcrumbs`, `homeHref`, `navItems`, `footerItems`, `mobileNavItems`, `activeKey`, `primaryAction`, `user`, `accountUrl`, `userMenuItems`, `showSearch`, `theme`, `collapsed`, `defaultCollapsed`（默认 `true`）, `cookieDomain`, `maxWidth`（默认 `1360px`）, `padded` | `@navigate`, `@go-home`, `@breadcrumb-click`, `@footer-click`, `@search`, `@switch-platform`, `@primary-action`, `@toggle-theme`, `@user-menu-select`, `@logout`, `@update:collapsed` |
| `MemberTable` | 统一成员列表（含搜索、左侧筛选插槽、前端分页、勾选多选与 `#bulk-actions` 批量操作栏） | `items`, `columns`, `rowKey`, `search`, `selectable`, `selectedKeys`, `rowSelectable`, `pageSize`, `loading`, `refreshable`, `emptyTitle` | `@update:search`, `@update:selectedKeys`, `@refresh`; Slots：`#filters`、`#bulk-actions`、`#member-badges`、`#cell-*` |
| `CommandPalette` | `Cmd/Ctrl+K` 全局速搜面板（前缀优先排序与分组） | `open`, `items`, `placeholder`, `emptyText` | `@update:open`, `@select` |
| `M3Switch` | 统一 M3 开关控件（`role="switch"`） | `modelValue`, `disabled`, `ariaLabel` | `update:modelValue`, `change` |
| `FilterBar` / `FilterChips` / `SearchInput` | 统一工具栏、多选/单选胶囊筛选与带清空搜索框（`sm` 统一 `32px` 高度） | `FilterChips`: `modelValue`, `items`, `multiple`, `scrollable`, `size`; `SearchInput`: `modelValue`, `placeholder`, `width`, `size` | `update:modelValue`, `change`, `clear` |
| `PageTransition` / `BootScreen` | 无闪烁入场切换动效与全屏启动页 | `BootScreen`: `logo`, `label` | Slot：`default` |
| `UserMenu` / `AccessDeniedScreen` | 顶栏右上角用户下拉菜单与无权访问引导页 | `AccessDeniedScreen`: `logo`, `title`, `message`, `user`, `platforms`, `accountUrl` | `@select`, `@logout` |
| `CollapsePanel` / `MemberRolesDialog` | 折叠面板与成员角色管理弹窗 | `CollapsePanel`: `open` | — |
| `NotificationMenu` | 统一顶栏通知触发按钮与通知中心浮层（零业务耦合，配套 `useNotificationCenter`） | `items`, `unread`, `tabs`, `activeTab`, `hasUnread`, `busy`, `emptyText`, `readonly` | `@update:activeTab`, `@select`, `@mark-read`, `@mark-all`, `@enable-browser` |
| `AnnotateControls` | 统一顶栏全页标注开关、协作态指示与图层显隐按钮（内置 `D`/`Esc` 快捷键） | `editing`, `hideLayers`, `persistentCount`, `peerCount`, `myCount`, `showClear` | `@toggle-edit`, `@toggle-layers`, `@clear` |
| `LoginScreen` | 统一单页登录视图 | `logo`, `title`, `subtitle`, `actionLabel`, `actionHref`, `actionIcon`, `error` | `@action`；Slot：`default` |
| `M3Dialog` | 统一模态对话框（移动端自动底抽屉、防误关、Esc/Tab 焦点圈禁与关闭回焦、浮层协调、锁滚动） | `title`, `width`（默认 `520px`）, `closable`, `mobileSheet` | `@close`；Slots：`default`、`#title`、`#foot` |
| `PageHeader` | 统一页面标题栏 | `title`, `subtitle`, `backLabel` | `@back`；Slots：`#title`、`#meta`、`#subtitle`、`#actions` |
| `SettingsLayout` / `SettingsSection` | 全宽无套框左分割线设置布局（支持移动端分类钻入）与分组块 | `SettingsLayout`: `sections`, `modelValue`, `navWidth`, `mobileTitle` | `update:modelValue`; Slots：`default`、`#nav-foot` |
| `InlineBanner` | 统一内联语义横幅（`info`/`success`/`warning`/`error`，默认图标可被 `ge-icons-build` 自动扫描） | `tone`, `icon`, `title`, `description`, `compact`, `role` | Slots：`default`、`#actions` |
| `MetricStrip` | 单条细线分隔 KPI 指标带（替代臃肿的多卡片 KPI 栅格，支持点击交互与无边框模式） | `items`, `columns`, `compact`, `borderless` | `@select` |
| `ConflictResolver` | 通用乐观并发字段冲突决策面板（对比服务端最新值与本地草稿） | `title`, `items`, `serverLabel`, `draftLabel`, `acceptServerText`, `keepDraftText`, `mono` | `@resolve(key, 'server' \| 'local')` |
| `DetailHero` / `StageRail` / `PriorityCard` / `RepoChip` / `BackBar` | 实体详情页头部（含 `flat` 变体）、阶段轨、重点状态条、代码仓芯片与返回栏 | `DetailHero`: `title`, `flat`, `stages`, ...; `StageRail`: `stages`, `currentIndex`, `viewingIndex` | 见 `types/index.d.ts` |
| `UnderlineTabs` / `TwoColumnLayout` / `AsideCard` / `CompactMemberList` | 详情页下划线页签（含 `prominent`/`hideIcons`/`#actions`）、主侧双栏布局、侧栏卡片与紧凑成员列表 | `UnderlineTabs`: `modelValue`, `items`, `prominent`, `hideIcons` | `update:modelValue`; Slots：`#actions` 等 |
| `ProjectReportCard` / `ProjectDailyPanel` | 结构化日报卡片与版本修订面板（保留失败草稿，版本号推进后才关闭） | 见 `types/index.d.ts` | 见 `types/index.d.ts` |
| `SegmentedTabs` | 统一分段选项卡（防 flex 拉伸，支持 `label`/`scrollable`/`tag`/`href`） | `modelValue`, `items` (`{ value, label, icon?, tag?, count?, href?, disabled? }`), `label`, `scrollable`, `size` (`md\|sm`), `ariaLabel` | `update:modelValue`, `change` |
| `EmptyState` | 统一空状态占位 | `icon`, `title`, `description`, `compact` | Slots：`#icon`、`#action` |
| `StatusBadge` | 统一状态徽标 | `label`, `tone` (`neutral\|success\|warning\|error\|info\|accent`), `dot`, `size` (`sm\|md`) | Slot：`default` |
| `BrandLogo` | 轻量几何 SVG 图标 | `size`（默认 `28`）, `variant`, `label` | — |
| `PlatformSwitcherDialog` | 纯配置化多应用切换弹窗（支持 `disabled`/`statusLabel` 置灰与 `accountItem` 新标签页） | `platforms`, `current`, `accountItem`, `title`, `subtitle`, `openInNewTab` | `@close`, `@select`；Slots：`#icon`、`#meta` |

---

## 消费侧防样式漂移最佳实践

在多应用共享本组件库时，以下实践可避免跨应用视觉与交互漂移：

1. **禁止高优先级全局重置**：业务样式表通常在 `@goldeneggs/ui/styles` 之后加载；若编写 `.page :where(h1, p) { margin: 0 }`（优先级 `0,1,0`），会压过组件库内部单类规则（如 `.ge-st-desc`、`.ge-ph-sub`）。全局 reset 务必使用零优先级 `:where(...)` 包裹。
2. **禁止覆写基础原子类语义**：不要在业务全局覆盖 `.mono` 字号或给 `.m3-card` 强加全局 `padding`，也不要复制 `styles/base.css` 中已有的 `.m3-page-stack > ...` / `.m3-input:focus` 规则。
3. **优先使用组合原语，少写私有遮罩与框套框**：弹窗与抽屉一律用 `M3Dialog` / `SideSheet`（自动获得 `modalStack` 焦点圈禁、关闭回焦与浮层 Esc 协调），按钮一律用 `.m3-btn`，横幅/指标带/冲突对比优先用 `InlineBanner` / `MetricStrip` / `ConflictResolver`；同级多栏卡片网格默认 `align-items: stretch` 防底边错位。
4. **语义色全部走 CSS Token**：使用 `--md-sys-color-{success,warning,error,info}` 及 `-soft` / `color-mix(...)`，避免硬编码 hex 导致暗色模式失真。
5. **动态图标保持可静态扫描**：`ge-icons-build` 会扫描 `<span class="ms">literal</span>`、`icon: '...'` 属性与 `ICON_PRESETS` 数组；避免将图标名藏在无法静态识别的动态拼接中。

---

## 客户端工具函数

| 模块 / 导出 | 说明 |
|---|---|
| `useTheme(storageKey?)` / `applyTheme(val)` | 统一明暗主题状态、系统跟随与 `localStorage` 持久化 |
| `confirmDialog(opts)` | 弹出确认框并返回 `Promise<boolean>`；支持 `{ title, message, confirmText, cancelText, danger }` |
| `promptDialog(opts, defaultValue?)` | 弹出文本输入确认框并返回 `Promise<string \| null>`；支持 `{ title, message, defaultValue, placeholder, multiline, required, maxLength }` |
| `toast(msg, typeOrOpts, duration)` / `dismissToast(id)` | 展示轻提示；支持 `toast('已保存', 'success')` 或 `toast('已删除', { type: 'info', action: { label: '撤销', run } })` |
| `backdropClose`（`v-backdrop-close`） | 防止选中文字拖到遮罩时误关弹窗的 Vue 指令 |
| `setCacheScope` / `setCachePrefix` / `getCached` / `setCached` / `removeCached` / `clearViewCache` | 按用户隔离的 Memory + `sessionStorage` SWR 缓存，切 Tab 零闪烁，登出自动清空 |
| `startRealtime` / `stopRealtime` / `subscribe` / `useLive` / `connected` | Phoenix / Supabase Realtime WebSocket 轻量客户端（心跳、指数退避、未连上自动轮询兜底） |
| `floatingPopover` 工具集 | Popover Top-Layer 定位与互斥管理，供自定义浮层组件复用 |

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

- 运行 `npm run icons`：自动扫描当前项目 `src/`、`server/`（如有）以及 `@goldeneggs/ui/components/` 用到的所有 `<span class="ms">icon_name</span>`，生成并提交 `src/assets/fonts/material-symbols-subset.woff2`、`src/iconfont.css` 与 `scripts/iconfont-manifest.json`。
- 运行 `npm run build`：自动触发离线 `ge-icons-check` 守卫，防止遗漏图标上线。

---

## 本地交互式文档站与测试

```bash
npm install
npm run dev              # 打开本地交互式文档与组件 Demo（实时试用明暗主题与品牌换肤）
npm run icons:playground # 同步文档站离线图标子集
npm run build:playground # 构建静态文档站至 dist-playground/（由 GitHub Actions 自动部署至 GitHub Pages）
npm test                 # 运行 Node 内置单测、公开仓边界与文档全量覆盖校验
```

## 公开仓安全红线

本仓库为公开 UI 基座，**严禁提交任何业务代码、密钥、内部接口路径或内部域名**；所有业务路由、平台地址与文案均由消费项目通过 Props / 环境变量注入。
