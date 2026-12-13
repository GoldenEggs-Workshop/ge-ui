<script setup>
import { ref, watch } from 'vue'
import {
  BrandLogo,
  ConfirmDialog,
  M3DatePicker,
  M3Select,
  M3TimePicker,
  PlatformSwitcherDialog,
  SideSheet,
  ToastStack,
  confirmDialog,
  toast,
} from '../index.js'

const theme = ref('light')
const accent = ref('mono')
const stage = ref('dev')
const owner = ref('u2')
const dueDate = ref('2026-12-20')
const startTime = ref('10:00')
const endTime = ref('18:30')
const sheetOpen = ref(false)
const switcherOpen = ref(false)
const currentApp = ref('hub')
const activeNav = ref('components')

const stageOptions = [
  { value: 'idea', label: '需求评审', sub: '等待确认范围' },
  { value: 'dev', label: '研发中', sub: '迭代进行中' },
  { value: 'qa', label: '测试验收', sub: '等待发布' },
  { value: 'live', label: '已上线' },
  { value: 'archived', label: '已归档', disabled: true },
]

const memberOptions = Array.from({ length: 14 }, (_, i) => ({
  value: `u${i + 1}`,
  label: `成员 ${String(i + 1).padStart(2, '0')}`,
  sub: i % 3 === 0 ? '前端 / UI' : i % 3 === 1 ? '服务端' : '产品设计',
}))

const sampleApps = [
  { key: 'hub', name: '示例工作台', desc: '使用内置 grid 图标预设', logo: 'grid', color: '#10b981' },
  { key: 'game', name: '示例游戏平台', desc: '使用内置 pad 图标预设', logo: 'pad', color: '#6366f1' },
  { key: 'studio', name: '示例小游戏中心', desc: '使用内置 egg 图标预设', logo: 'egg', color: '#e3ac52' },
  { key: 'mods', name: '自定义插槽新应用', desc: '通过 #icon 插槽扩展，无需改 UI 库', icon: 'extension', color: '#0ea5e9' },
]

const ACCENT_PRESETS = {
  mono: { label: '默认单色', primary: '', hover: '', onPrimary: '' },
  indigo: { label: '靛蓝品牌', primary: '#4f46e5', hover: '#4338ca', onPrimary: '#ffffff' },
  emerald: { label: '翠绿品牌', primary: '#059669', hover: '#047857', onPrimary: '#ffffff' },
}

watch(
  [theme, accent],
  ([t, a]) => {
    document.documentElement.setAttribute('data-theme', t)
    const p = ACCENT_PRESETS[a] || ACCENT_PRESETS.mono
    const root = document.documentElement.style
    if (p.primary) {
      root.setProperty('--md-sys-color-primary', p.primary)
      root.setProperty('--md-sys-color-primary-hover', p.hover)
      root.setProperty('--md-sys-color-on-primary', p.onPrimary)
    } else {
      root.removeProperty('--md-sys-color-primary')
      root.removeProperty('--md-sys-color-primary-hover')
      root.removeProperty('--md-sys-color-on-primary')
    }
  },
  { immediate: true },
)

async function openConfirm(danger = false) {
  const ok = await confirmDialog({
    title: danger ? '确认删除项目' : '确认发布版本',
    message: danger
      ? '删除后将无法恢复，所有关联配置会一并清理。确认继续吗？'
      : '确认将当前预览配置应用到工作台吗？',
    confirmText: danger ? '确认删除' : '立即发布',
    danger,
  })
  toast(ok ? (danger ? '已执行删除操作' : '已发布成功') : '已取消操作', ok ? 'success' : 'info')
}

function fireActionToast() {
  toast('已归档当前条目', {
    type: 'info',
    duration: 4500,
    action: {
      label: '撤销',
      run: () => toast('已撤销归档', 'success'),
    },
  })
}

function onSelectApp(item) {
  currentApp.value = item.key
  toast(`已切换到「${item.name}」`, 'success')
}
</script>

<template>
  <ToastStack />
  <ConfirmDialog />

  <div class="pg-shell">
    <header class="pg-bar">
      <div class="pg-bar-left">
        <BrandLogo variant="grid" :size="26" />
        <div class="pg-title-group">
          <strong>@goldeneggs/ui</strong>
          <span class="pg-ver">v0.2.0</span>
        </div>
      </div>

      <div class="pg-bar-right">
        <div class="pg-accent-row">
          <button
            v-for="(preset, key) in ACCENT_PRESETS"
            :key="key"
            type="button"
            class="m3-chip"
            :class="{ active: accent === key }"
            @click="accent = key"
          >
            {{ preset.label }}
          </button>
        </div>
        <button
          type="button"
          class="m3-icon-btn"
          :title="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
          @click="theme = theme === 'dark' ? 'light' : 'dark'"
        >
          <span class="ms">{{ theme === 'dark' ? 'light_mode' : 'dark_mode' }}</span>
        </button>
      </div>
    </header>

    <main class="pg-main">
      <section class="pg-hero">
        <h1>Material Design 3 Monochrome 组件库</h1>
        <p>
          零运行时第三方依赖 · 纯 ESM 直出 · Top-Layer 浮层引擎 · 支持多 App 换肤与自托管图标子集。
        </p>
        <div class="adm-nav" role="tablist">
          <button type="button" :aria-current="activeNav === 'components' ? 'page' : undefined" @click="activeNav = 'components'">
            表单与选择器
          </button>
          <button type="button" :aria-current="activeNav === 'overlays' ? 'page' : undefined" @click="activeNav = 'overlays'">
            弹窗、抽屉与提示
          </button>
          <button type="button" :aria-current="activeNav === 'primitives' ? 'page' : undefined" @click="activeNav = 'primitives'">
            基础样式与骨架屏
          </button>
        </div>
      </section>

      <!-- Section 1: Pickers & Forms -->
      <section v-if="activeNav === 'components'" class="pg-grid">
        <article class="m3-card pg-card">
          <h2>M3Select 下拉选择器</h2>
          <p class="pg-hint">支持键盘上下导航、禁用项、副标题；超过 10 项自动出现搜索框。</p>
          <div class="pg-stack">
            <div class="m3-field">
              <label class="m3-label">项目阶段（标准 5 项）</label>
              <M3Select v-model="stage" :options="stageOptions" aria-label="项目阶段" />
            </div>
            <div class="m3-field">
              <label class="m3-label">负责人（14 项自动开启搜索）</label>
              <M3Select v-model="owner" :options="memberOptions" aria-label="负责人" />
            </div>
            <div class="pg-row">
              <M3Select v-model="stage" :options="stageOptions" size="sm" inline aria-label="小号下拉" />
              <M3Select v-model="stage" :options="stageOptions" size="xs" inline aria-label="紧凑下拉" />
            </div>
          </div>
        </article>

        <article class="m3-card pg-card">
          <h2>M3DatePicker & M3TimePicker</h2>
          <p class="pg-hint">替代原生 date / time 控件，统一跨浏览器视觉与时区体验。</p>
          <div class="pg-stack">
            <div class="m3-field">
              <label class="m3-label">目标交付日期（支持清空与范围限制）</label>
              <M3DatePicker v-model="dueDate" min="2026-01-01" max="2027-12-31" clearable />
            </div>
            <div class="m3-field">
              <label class="m3-label">工作时段（带常用时间预设）</label>
              <div class="pg-row">
                <M3TimePicker v-model="startTime" size="sm" />
                <span class="pg-muted">至</span>
                <M3TimePicker v-model="endTime" size="sm" />
              </div>
            </div>
            <div class="pg-state mono-num">
              当前值：stage={{ stage }} · owner={{ owner }} · date={{ dueDate || '未选' }} · {{ startTime }}–{{ endTime }}
            </div>
          </div>
        </article>
      </section>

      <!-- Section 2: Dialogs, Drawer, Toast, Switcher -->
      <section v-else-if="activeNav === 'overlays'" class="pg-grid">
        <article class="m3-card pg-card">
          <h2>ConfirmDialog & ToastStack</h2>
          <p class="pg-hint">彻底替代原生 window.confirm / alert，支持危险态与带操作按钮的轻提示。</p>
          <div class="pg-row wrap">
            <button type="button" class="m3-btn filled" @click="openConfirm(false)">普通确认弹窗</button>
            <button type="button" class="m3-btn danger" @click="openConfirm(true)">危险确认弹窗</button>
            <button type="button" class="m3-btn tonal" @click="toast('这是一条普通信息', 'info')">Info Toast</button>
            <button type="button" class="m3-btn tonal" @click="toast('保存成功', 'success')">Success Toast</button>
            <button type="button" class="m3-btn outlined" @click="toast('网络请求失败，请重试', 'error')">Error Toast</button>
            <button type="button" class="m3-btn outlined" @click="fireActionToast">带撤销按钮 Toast</button>
          </div>
        </article>

        <article class="m3-card pg-card">
          <h2>SideSheet & PlatformSwitcherDialog</h2>
          <p class="pg-hint">侧滑抽屉内置防拖选误关闭；平台切换器支持自定义 #icon 插槽扩展新 App。</p>
          <div class="pg-row wrap">
            <button type="button" class="m3-btn filled" @click="sheetOpen = true">
              <span class="ms" style="font-size: 18px">dock_to_left</span>
              <span>打开侧滑抽屉</span>
            </button>
            <button type="button" class="m3-btn outlined" @click="switcherOpen = true">
              <span class="ms" style="font-size: 18px">apps</span>
              <span>打开应用切换器</span>
            </button>
          </div>
          <div class="pg-logos">
            <div class="pg-logo-item"><BrandLogo variant="grid" :size="32" /><span>grid</span></div>
            <div class="pg-logo-item"><BrandLogo variant="pad" :size="32" /><span>pad</span></div>
            <div class="pg-logo-item"><BrandLogo variant="egg" :size="32" /><span>egg</span></div>
          </div>
        </article>
      </section>

      <!-- Section 3: Base CSS Primitives & Skeletons -->
      <section v-else class="pg-grid">
        <article class="m3-card pg-card">
          <h2>基础按钮、输入与状态</h2>
          <div class="pg-stack">
            <div class="pg-row wrap">
              <button type="button" class="m3-btn filled">Filled</button>
              <button type="button" class="m3-btn tonal">Tonal</button>
              <button type="button" class="m3-btn outlined">Outlined</button>
              <button type="button" class="m3-btn danger">Danger</button>
              <button type="button" class="m3-btn filled sm">Small</button>
            </div>
            <div class="m3-field">
              <label class="m3-label">标准文本输入（.m3-input）</label>
              <input type="text" class="m3-input" placeholder="输入项目名称…" />
            </div>
            <div class="pg-row">
              <span class="live-dot" />
              <span class="pg-muted">实时在线指示灯（.live-dot）</span>
              <span class="live-dot off" style="margin-left: 12px" />
              <span class="pg-muted">离线态</span>
            </div>
          </div>
        </article>

        <article class="m3-card pg-card">
          <h2>M3 骨架屏（零闪烁冷启动）</h2>
          <p class="pg-hint">配合 viewCache 实现跨页面 SWR 无白屏切换。</p>
          <div class="pg-stack">
            <div class="pg-row">
              <span class="m3-skel m3-skel-circle" style="width: 36px; height: 36px" />
              <div style="flex: 1; display: grid; gap: 6px">
                <span class="m3-skel" style="width: 45%; height: 14px" />
                <span class="m3-skel" style="width: 75%; height: 11px" />
              </div>
            </div>
            <span class="m3-skel" style="width: 100%; height: 64px" />
            <div class="pg-row">
              <span class="m3-skel m3-skel-pill" style="width: 76px; height: 26px" />
              <span class="m3-skel m3-skel-pill" style="width: 96px; height: 26px" />
            </div>
          </div>
        </article>
      </section>
    </main>

    <SideSheet v-if="sheetOpen" title="项目详情抽屉（Top-Layer 验证）" width="460px" @close="sheetOpen = false">
      <div class="pg-stack">
        <p class="pg-hint">在抽屉内部嵌套 M3Select 与 M3DatePicker，浮层仍通过 Top-Layer 正常越界显示、不会被裁切。</p>
        <div class="m3-field">
          <label class="m3-label">阶段</label>
          <M3Select v-model="stage" :options="stageOptions" />
        </div>
        <div class="m3-field">
          <label class="m3-label">日期</label>
          <M3DatePicker v-model="dueDate" clearable />
        </div>
        <div class="m3-field">
          <label class="m3-label">备注</label>
          <textarea class="m3-textarea" placeholder="选中文字拖到左侧遮罩也不会误关闭抽屉…" />
        </div>
      </div>
      <template #foot>
        <button type="button" class="m3-btn outlined" @click="sheetOpen = false">取消</button>
        <button type="button" class="m3-btn filled" @click="sheetOpen = false; toast('抽屉表单已保存', 'success')">保存</button>
      </template>
    </SideSheet>

    <PlatformSwitcherDialog
      v-if="switcherOpen"
      :platforms="sampleApps"
      :current="currentApp"
      title="切换工作台"
      subtitle="纯 Props 驱动，新 App 可通过 #icon 插槽自定义品牌图标"
      footnote="演示模式：点击仅切换选中态"
      @select="onSelectApp"
      @close="switcherOpen = false"
    />
  </div>
</template>

<style scoped>
.pg-shell { min-height: 100dvh; display: flex; flex-direction: column; }
.pg-bar {
  position: sticky; top: 0; z-index: 40;
  height: 58px; padding: 0 22px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  background: color-mix(in srgb, var(--md-sys-color-surface) 88%, transparent);
  backdrop-filter: blur(12px); border-bottom: 1px solid var(--ss-line);
}
.pg-bar-left, .pg-bar-right, .pg-accent-row, .pg-title-group {
  display: flex; align-items: center; gap: 10px;
}
.pg-ver {
  font-size: 11.5px; font-weight: 600; padding: 2px 8px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface-variant);
}
.pg-main {
  width: 100%; max-width: 1040px; margin: 0 auto;
  padding: 28px 20px 64px; display: grid; gap: 22px;
}
.pg-hero { display: grid; gap: 10px; }
.pg-hero h1 { margin: 0; font-size: 24px; letter-spacing: -0.02em; }
.pg-hero p { margin: 0; color: var(--md-sys-color-on-surface-variant); }
.pg-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.pg-card { padding: 20px 22px; display: grid; gap: 14px; align-content: start; }
.pg-card h2 { margin: 0; font-size: 16px; }
.pg-hint { margin: 0; font-size: 13px; color: var(--md-sys-color-on-surface-variant); }
.pg-stack { display: grid; gap: 14px; }
.pg-row { display: flex; align-items: center; gap: 10px; }
.pg-row.wrap { flex-wrap: wrap; }
.pg-muted { font-size: 13px; color: var(--md-sys-color-on-surface-variant); }
.pg-state {
  font-size: 12px; padding: 10px 12px; border-radius: var(--ss-radius-md);
  background: var(--md-sys-color-surface-container); color: var(--md-sys-color-on-surface-variant);
}
.pg-logos {
  display: flex; gap: 16px; padding-top: 8px; border-top: 1px solid var(--ss-line);
}
.pg-logo-item {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  font-size: 12px; color: var(--md-sys-color-on-surface-variant);
}
@media (max-width: 760px) {
  .pg-grid { grid-template-columns: 1fr; }
  .pg-accent-row { display: none; }
}
</style>
