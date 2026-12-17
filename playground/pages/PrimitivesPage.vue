<script setup>
import { computed, ref } from 'vue'
import {
  Avatar,
  Button,
  Checkbox,
  ConfigProvider,
  DatePicker,
  EmptyState,
  FormField,
  Input,
  Pagination,
  SegmentedTabs,
  Select,
  Skeleton,
  StatusBadge,
  Switch,
  Textarea,
  toast,
} from '../../index.js'
import ApiTable from '../components/ApiTable.vue'
import DemoBlock from '../components/DemoBlock.vue'

const props = defineProps({
  section: { type: String, required: true },
  theme: { type: String, default: 'light' },
  accent: { type: String, default: 'mono' },
  locale: { type: String, default: 'zh-CN' },
})

const emit = defineEmits(['navigate', 'open-palette', 'update:locale'])

// Keep icon names passed to prefix-icon / suffix-icon / icon-right scannable by ge-icons-build.
const ICON_PRESETS = ['mail', 'send', 'share', 'star', 'arrow_forward', 'open_in_new', 'visibility', 'visibility_off']

// ---------------------------------------------------------------------------
// 1. Button
// ---------------------------------------------------------------------------
const btnLoading = ref(false)
let btnLoadingTimer = null

function triggerButtonLoading() {
  if (btnLoading.value) return
  btnLoading.value = true
  clearTimeout(btnLoadingTimer)
  btnLoadingTimer = setTimeout(() => {
    btnLoading.value = false
    toast('异步提交完成', 'success')
  }, 1400)
}

const BUTTON_CODE = `<Button variant="filled">主要操作</Button>
<Button variant="tonal">次要填充</Button>
<Button variant="outlined">描边按钮</Button>
<Button variant="text">文本按钮</Button>
<Button variant="danger">危险柔底</Button>
<Button variant="danger-filled">危险确认</Button>

<!-- 尺寸、图标、仅图标、加载态与链接态 -->
<Button variant="filled" size="sm" icon="add">新建条目</Button>
<Button variant="outlined" size="sm" icon-right="arrow_forward">下一步</Button>
<Button variant="tonal" icon="edit" icon-only aria-label="编辑" />
<Button variant="filled" :loading="saving" @click="onSubmit">提交</Button>
<Button variant="outlined" href="https://example.com" target="_blank" icon-right="open_in_new">
  外部链接
</Button>`

const BUTTON_PROPS = [
  { name: 'variant', type: "'filled' | 'tonal' | 'outlined' | 'text' | 'danger' | 'danger-filled'", default: "'outlined'", desc: '按钮视觉变体。' },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", default: "'md'", desc: '高度规格：xs（28px）、sm（32px 筛选栏对齐）、md（36px）、lg（40px）。' },
  { name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", desc: '原生 <button> type 属性（未传 href 时生效）。' },
  { name: 'href', type: 'string', default: "''", desc: '传入后自动渲染为 <a> 链接按钮；禁用或加载态自动阻断跳转。' },
  { name: 'target', type: 'string', default: "''", desc: '链接打开方式；target="_blank" 时自动附加 rel="noopener noreferrer"。' },
  { name: 'icon', type: 'string', default: "''", desc: '左侧 Material Symbols 图标名称（loading 时自动替换为旋转指示器）。' },
  { name: 'iconRight', type: 'string', default: "''", desc: '右侧 Material Symbols 图标名称（iconOnly 模式隐藏）。' },
  { name: 'iconOnly', type: 'boolean', default: 'false', desc: '圆形仅图标按钮模式（渲染为 .ge-icon-btn，需配合 aria-label）。' },
  { name: 'loading', type: 'boolean', default: 'false', desc: '加载态：显示旋转指示器、设置 aria-busy 并阻止重复点击。' },
  { name: 'disabled', type: 'boolean', default: 'false', desc: '禁用交互与点击事件。' },
  { name: 'block', type: 'boolean', default: 'false', desc: '设为 true 时按钮撑满父容器宽度（width: 100%）。' },
  { name: 'ariaLabel', type: 'string', default: "''", desc: '无障碍名称（iconOnly 按钮必填）。' },
]

const BUTTON_EVENTS = [
  { name: 'click', params: '(event: MouseEvent)', desc: '非禁用且非加载态点击时触发。' },
]

const BUTTON_SLOTS = [
  { name: 'default', desc: '按钮文本或自定义行内内容。' },
]

// ---------------------------------------------------------------------------
// 2. Input & Textarea
// ---------------------------------------------------------------------------
const inpEmail = ref('linran@example.com')
const inpSecret = ref('ge-token-2026')
const inpShowSecret = ref(false)
const inpSlug = ref('invalid slug!')
const inpSm = ref('sm 32px 筛选栏对齐')
const inpMd = ref('md 36px 默认输入')
const inpLg = ref('lg 40px 大号输入')

const taSummary = ref('支持按输入内容自动撑高高度，无需手动拖拽右下角。\n尝试继续回车多输入几行查看效果。')
const taLimited = ref('本版本统一了设计 Token 与 CSS @layer 分层，并引入 ConfigProvider 双语支持。')

const INPUT_CODE = `<Input
  v-model="email"
  type="email"
  prefix-icon="mail"
  clearable
  placeholder="输入工作邮箱"
/>

<Input v-model="secret" :type="show ? 'text' : 'password'" placeholder="输入访问密钥">
  <template #suffix>
    <Button variant="text" size="xs" :icon="show ? 'visibility_off' : 'visibility'" icon-only aria-label="切换明文" @click="show = !show" />
  </template>
</Input>

<Input v-model="slug" invalid placeholder="仅允许小写字母与连字符" />`

const TEXTAREA_CODE = `<Textarea
  v-model="summary"
  :rows="2"
  autosize
  placeholder="输入多行说明，高度随内容自动增长…"
/>

<Textarea
  v-model="releaseNote"
  :rows="3"
  :maxlength="120"
  show-count
  placeholder="最多 120 字的版本摘要…"
/>`

const INPUT_PROPS = [
  { name: 'modelValue', type: 'string | number', default: "''", desc: '输入框当前值（v-model）。' },
  { name: 'type', type: "'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'tel'", default: "'text'", desc: '受限安全输入类型集合，不开放原生日期/时间/取色器。' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", desc: '控件高度：sm（32px）、md（36px）、lg（40px）。' },
  { name: 'placeholder', type: 'string', default: "''", desc: '占位提示文案。' },
  { name: 'clearable', type: 'boolean', default: 'false', desc: '有值且非禁用/只读时显示右侧一键清空按钮。' },
  { name: 'prefixIcon / suffixIcon', type: 'string', default: "''", desc: '内置前置 / 后置 Material Symbols 图标名。' },
  { name: 'invalid', type: 'boolean', default: 'false', desc: '校验错误态：红色描边与 aria-invalid="true"。' },
  { name: 'disabled / readonly', type: 'boolean', default: 'false', desc: '禁用或只读态。' },
  { name: 'maxlength', type: 'number', default: 'undefined', desc: '最大字符长度限制。' },
  { name: 'id / name / autocomplete / ariaLabel', type: 'string', default: "''", desc: '透传至内部 <input> 的表单与无障碍属性。' },
]

const INPUT_EVENTS = [
  { name: 'update:modelValue / input', params: '(value: string, event?: Event)', desc: '每次键入或清空时同步更新值。' },
  { name: 'change / focus / blur', params: '(value?, event)', desc: '标准输入失焦与值变更事件。' },
  { name: 'clear', params: '()', desc: '点击清空按钮时触发并自动回焦输入框。' },
]

const INPUT_SLOTS = [
  { name: 'prefix', desc: '自定义前置区域（如协议前缀 https:// 或状态图标）。' },
  { name: 'suffix', desc: '自定义后置区域（如密码显隐按钮或单位标签）。' },
]

const INPUT_EXPOSE = [
  { name: 'focus / blur / inputEl', signature: '() => void / Ref<HTMLInputElement>', desc: '通过模板 ref 控制内部原生输入框焦点。' },
]

const TEXTAREA_PROPS = [
  { name: 'modelValue', type: 'string', default: "''", desc: '文本域内容（v-model）。' },
  { name: 'rows', type: 'number', default: '3', desc: '初始可见行数。' },
  { name: 'autosize', type: 'boolean', default: 'false', desc: '按内容自动计算 scrollHeight 增长高度并隐藏纵向拖拽柄。' },
  { name: 'placeholder', type: 'string', default: "''", desc: '占位提示文案。' },
  { name: 'maxlength', type: 'number', default: 'undefined', desc: '最大字符数限制。' },
  { name: 'showCount', type: 'boolean', default: 'false', desc: '在右下角显示当前字数（配置 maxlength 时显示 n / max）。' },
  { name: 'invalid / disabled / readonly', type: 'boolean', default: 'false', desc: '错误、禁用或只读态。' },
  { name: 'id / ariaLabel', type: 'string', default: "''", desc: '表单关联 id 与无障碍标签。' },
]

const TEXTAREA_EVENTS = [
  { name: 'update:modelValue / input / change / focus / blur', params: '(value?, event)', desc: '文本域输入与焦点事件（defineExpose 同时暴露 focus / blur / textareaEl）。' },
]

// ---------------------------------------------------------------------------
// 3. Checkbox
// ---------------------------------------------------------------------------
const chkSingle = ref(true)
const chkSmall = ref(false)
const PERM_OPTIONS = [
  { value: 'read', label: '读取工作区数据', desc: '允许查看项目列表、里程碑与只读摘要' },
  { value: 'write', label: '编辑与提交变更', desc: '允许创建任务、上传文件与维护排期' },
  { value: 'release', label: '执行版本发布', desc: '允许打标预发与正式版本产物' },
  { value: 'audit', label: '导出审计日志', desc: '仅限安全管理员启用（示例禁用）', disabled: true },
]
const chkPerms = ref(['read', 'write'])
const enabledPermValues = PERM_OPTIONS.filter((p) => !p.disabled).map((p) => p.value)
const allPermsChecked = computed(() => enabledPermValues.every((v) => chkPerms.value.includes(v)))
const somePermsChecked = computed(
  () => enabledPermValues.some((v) => chkPerms.value.includes(v)) && !allPermsChecked.value,
)

function toggleAllPerms(checked) {
  chkPerms.value = checked ? [...enabledPermValues] : []
}

const CHECKBOX_CODE = `<!-- 单个布尔绑定 -->
<Checkbox v-model="agreed" label="启用自动校验" description="提交前自动运行静态边界检查" />

<!-- 数组多选 + 全选半选态（indeterminate） -->
<Checkbox
  :model-value="allSelected"
  :indeterminate="someSelected"
  label="全选可用权限"
  @update:model-value="toggleAll"
/>
<Checkbox v-for="p in options" :key="p.value" v-model="selected" :value="p.value" :label="p.label" />`

const CHECKBOX_PROPS = [
  { name: 'modelValue', type: 'boolean | Array<string | number | boolean>', default: 'false', desc: '布尔值（单选开关）或数组（多选组绑定）。' },
  { name: 'value', type: 'string | number | boolean', default: 'undefined', desc: '数组模式下当前复选框代表的值。' },
  { name: 'indeterminate', type: 'boolean', default: 'false', desc: '半选视觉态（显示减号图标并同步原生 DOM indeterminate 属性）。' },
  { name: 'label', type: 'string', default: "''", desc: '右侧主标签文案（也可通过默认插槽自定义）。' },
  { name: 'description', type: 'string', default: "''", desc: '标签下方的次级说明文案。' },
  { name: 'size', type: "'sm' | 'md'", default: "'md'", desc: '勾选框尺寸：sm（16px，适合表格行）、md（18px）。' },
  { name: 'disabled', type: 'boolean', default: 'false', desc: '禁用交互。' },
  { name: 'ariaLabel', type: 'string', default: "''", desc: '无文字标签时的无障碍名称。' },
]

const CHECKBOX_EVENTS = [
  { name: 'update:modelValue / change', params: '(value: boolean | Array, event?)', desc: '勾选状态变化时触发（defineExpose 暴露 focus / inputEl）。' },
]

// ---------------------------------------------------------------------------
// 4. FormField
// ---------------------------------------------------------------------------
const ffInline = ref(false)
const ffForm = ref({
  name: 'ge-ui-docs',
  email: 'team@example.com',
  bio: '面向多应用共享的轻量设计系统。',
  agree: true,
})
const ffSubmitted = ref(false)

const ffNameError = computed(() => {
  if (!ffForm.value.name.trim()) return '工作区标识不能为空'
  if (!/^[a-z0-9-]+$/.test(ffForm.value.name.trim())) return '仅允许小写字母、数字与连字符'
  return ''
})

const ffEmailError = computed(() => {
  if (!ffForm.value.email.trim()) return '请填写负责人联系邮箱'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ffForm.value.email.trim())) return '邮箱格式不正确'
  return ''
})

function submitFormFieldDemo() {
  ffSubmitted.value = true
  if (ffNameError.value || ffEmailError.value || !ffForm.value.agree) {
    toast('请先修正标红的校验项', 'warning')
    return
  }
  toast(`表单校验通过：${ffForm.value.name}`, 'success')
}

const FORM_FIELD_CODE = `<FormField
  label="工作区标识"
  for-id="ws-slug"
  required
  :inline="inline"
  hint="将用于生成访问路径，仅支持小写字母、数字和连字符。"
  :error="nameError"
>
  <Input id="ws-slug" v-model="form.name" :invalid="Boolean(nameError)" clearable />
</FormField>`

const FORM_FIELD_PROPS = [
  { name: 'label', type: 'string', default: "''", desc: '字段标题文案（可用 #label 插槽自定义）。' },
  { name: 'required', type: 'boolean', default: 'false', desc: '是否在标签后显示红色必填星标 *。' },
  { name: 'hint', type: 'string', default: "''", desc: '控件下方的弱提示文案（出现 error 时自动隐藏让位）。' },
  { name: 'error', type: 'string', default: "''", desc: '校验错误文案，渲染为带 role="alert" 的红色提示行。' },
  { name: 'forId', type: 'string', default: "''", desc: '绑定到 <label for> 的目标控件 id，点击标题即可聚焦控件。' },
  { name: 'inline', type: 'boolean', default: 'false', desc: '桌面端采用左右横排（标签最小宽 96px），≤640px 自动回退纵向堆叠。' },
]

const FORM_FIELD_SLOTS = [
  { name: 'default', desc: '表单控件主体（如 Input、Textarea、Select、DatePicker 等）。' },
  { name: 'label / hint / error', desc: '分别覆写默认标签、帮助提示或错误提示渲染内容。' },
]

// ---------------------------------------------------------------------------
// 5. Avatar
// ---------------------------------------------------------------------------
const DEMO_AVATAR_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#10b981"/>' +
      '</linearGradient></defs>' +
      '<rect width="80" height="80" fill="url(#g)"/>' +
      '<circle cx="40" cy="31" r="13" fill="rgba(255,255,255,0.92)"/>' +
      '<path d="M18 70 C20 53 60 53 62 70 Z" fill="rgba(255,255,255,0.92)"/>' +
      '</svg>',
  )

const avatarSimulateBroken = ref(false)
const AVATAR_STACK = [
  { name: '林然', src: DEMO_AVATAR_SVG },
  { name: '陈默', src: '' },
  { name: '苏禾', src: '' },
  { name: 'Alex Chen', src: '' },
  { name: '周屿', src: '' },
]

const AVATAR_CODE = `<!-- 尺寸档位（xs / sm / md / lg / 自定义像素） -->
<Avatar name="林然" size="xs" />
<Avatar name="陈默" size="sm" />
<Avatar name="苏禾" size="md" :src="photoUrl" />
<Avatar name="Alex" size="lg" shape="rounded" />
<Avatar name="周屿" :size="52" shape="rounded" />`

const AVATAR_PROPS = [
  { name: 'src', type: 'string', default: "''", desc: '头像图片地址；加载失败（@error）时自动无闪烁回退到姓名首字占位。' },
  { name: 'name', type: 'string', default: "''", desc: '用户名，用于提取首字（英文自动大写）及设置 role="img" / aria-label。' },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | number", default: "'md'", desc: '内置档位 xs(22) / sm(28) / md(34) / lg(44) 或任意正数像素值。' },
  { name: 'shape', type: "'circle' | 'rounded'", default: "'circle'", desc: '圆形头像或圆角方形头像（var(--ge-radius-md)）。' },
]

// ---------------------------------------------------------------------------
// 6. Skeleton
// ---------------------------------------------------------------------------
const skelAnimated = ref(true)

const SKELETON_CODE = `<!-- 四种基础形态与多行文本 -->
<Skeleton variant="circle" width="40px" :animated="animated" />
<Skeleton variant="text" :lines="3" :animated="animated" />
<Skeleton variant="pill" width="84px" height="24px" :animated="animated" />
<Skeleton variant="rect" height="64px" :animated="animated" />`

const SKELETON_PROPS = [
  { name: 'variant', type: "'text' | 'rect' | 'pill' | 'circle'", default: "'text'", desc: '占位形状，各自带有合理的默认高度（14px / 48px / 24px / 36px）。' },
  { name: 'width', type: 'string', default: "'100%'", desc: 'CSS 宽度；circle 未传宽度时自动与 height 等宽。' },
  { name: 'height', type: 'string', default: "''", desc: 'CSS 高度；留空时按 variant 默认值生效。' },
  { name: 'lines', type: 'number', default: '1', desc: '渲染多行骨架条，末行自动缩短至 72% 宽度模拟自然段落。' },
  { name: 'animated', type: 'boolean', default: 'true', desc: '是否开启柔和扫光动画（自动响应 prefers-reduced-motion: reduce）。' },
]

// ---------------------------------------------------------------------------
// 7. ConfigProvider
// ---------------------------------------------------------------------------
const cpMode = ref('zh-CN')
const cpModeTabs = [
  { value: 'zh-CN', label: '简体中文 (zh-CN)' },
  { value: 'en-US', label: 'English (en-US)' },
  { value: 'custom', label: '局部自定义覆写' },
]
const cpSelectVal = ref('')
const cpDateVal = ref('')
const cpSwitchVal = ref(true)
const cpPage = ref(2)
const cpPageSize = ref(10)

const CUSTOM_LOCALE_OVERRIDE = {
  select: { placeholder: '请挑选一个目标…', empty: '找不到对应条目' },
  datePicker: { placeholder: '指定计划日', today: '今日', clear: '重置' },
  switch: { on: '运行中', off: '已休眠' },
  pagination: {
    prev: '前页',
    next: '后页',
    summary: (s, e, t) => `当前展示 ${s}–${e} / 总量 ${t}`,
    pageSize: (n) => `每页 ${n}`,
  },
  table: { emptyTitle: '这里暂时空空如也' },
}

const cpResolvedLocale = computed(() => (cpMode.value === 'custom' ? CUSTOM_LOCALE_OVERRIDE : cpMode.value))

const CONFIG_PROVIDER_CODE = `<script setup>
import { ref } from 'vue'
import { ConfigProvider, DatePicker, Pagination, Select, Switch } from '@goldeneggs/ui'

const locale = ref('en-US') // 支持 'zh-CN' | 'en-US' | Partial<LocaleConfig>
<\/script>

<template>
  <ConfigProvider :locale="locale">
    <Select v-model="stage" :options="options" />
    <DatePicker v-model="due" clearable />
    <Switch v-model="enabled" state-text />
    <Pagination v-model:page="page" :total="64" show-size-changer />
  </ConfigProvider>
</template>`

const CONFIG_PROVIDER_PROPS = [
  { name: 'locale', type: "'zh-CN' | 'en-US' | 'zh' | 'en' | Partial<LocaleConfig>", default: "'zh-CN'", desc: '内置语言包标识，或仅覆写部分分组文案的浅合并对象；支持响应式动态切换与嵌套覆盖。' },
  { name: 'theme', type: "'' | 'light' | 'dark'", default: "''", desc: '可选同步调用 applyTheme 写入 documentElement[data-theme]；留空时不干预外部 useTheme。' },
]

const CONFIG_PROVIDER_SLOTS = [
  { name: 'default', desc: '子树内所有 @goldeneggs/ui 组件自动通过 useLocale() 响应语言切换。' },
]

const LOCALE_FN_ROWS = [
  { name: 'zhCN / enUS', signature: 'LocaleConfig', desc: '内置完整简体中文与英文语言包对象。' },
  { name: 'resolveLocale', signature: "(input?) => LocaleConfig", desc: "将 'zh-CN' / 'en-US' 或局部覆写对象解析并合并为完整 LocaleConfig。" },
  { name: 'provideLocale', signature: '(localeRefOrValue) => ComputedRef<LocaleConfig>', desc: '在自定义根组件中手动注入响应式语言包（ConfigProvider 内部即调用此函数）。' },
  { name: 'useLocale', signature: '() => ComputedRef<LocaleConfig>', desc: '在任意子组件中读取当前生效的语言包 ComputedRef（无 Provider 时默认回退 zhCN）。' },
]
</script>

<template>
  <!-- ==================== 1. Button ==================== -->
  <div v-if="section === 'button'" class="ge-page-stack">
    <DemoBlock
      title="六种语义变体、四档尺寸、图标与异步加载态"
      description="统一封装 .ge-btn 与 .ge-icon-btn 原子样式，支持按钮与原生链接双态渲染，loading 态自动防重点击。"
      :code="BUTTON_CODE"
    >
      <div class="doc-col">
        <div class="doc-row">
          <Button variant="filled" @click="toast('filled 主按钮', 'info')">主要操作</Button>
          <Button variant="tonal" @click="toast('tonal 次要按钮', 'info')">次要填充</Button>
          <Button variant="outlined" @click="toast('outlined 描边按钮', 'info')">描边按钮</Button>
          <Button variant="text" @click="toast('text 文本按钮', 'info')">文本按钮</Button>
          <Button variant="danger" @click="toast('danger 柔底危险', 'warning')">危险柔底</Button>
          <Button variant="danger-filled" @click="toast('danger-filled 危险确认', 'error')">危险确认</Button>
        </div>

        <div class="doc-row">
          <Button variant="filled" size="xs" icon="add">xs (28px)</Button>
          <Button variant="filled" size="sm" icon="add">sm (32px)</Button>
          <Button variant="filled" size="md" icon="send">md (36px)</Button>
          <Button variant="filled" size="lg" icon-right="arrow_forward">lg (40px)</Button>
          <Button variant="outlined" size="sm" disabled>禁用态</Button>
        </div>

        <div class="doc-row">
          <Button variant="filled" size="sm" icon="send" :loading="btnLoading" @click="triggerButtonLoading">
            {{ btnLoading ? '提交中…' : '点击体验 loading 1.4s' }}
          </Button>
          <Button variant="outlined" size="sm" href="#/getting-started" icon-right="open_in_new">
            链接模式 (href)
          </Button>
          <span class="pr-sep" aria-hidden="true" />
          <Button variant="outlined" size="sm" icon="edit" icon-only aria-label="编辑" @click="toast('编辑图标按钮', 'info')" />
          <Button variant="tonal" size="sm" icon="share" icon-only aria-label="分享" @click="toast('分享图标按钮', 'info')" />
          <Button variant="filled" size="sm" icon="star" icon-only aria-label="收藏" @click="toast('收藏图标按钮', 'success')" />
          <Button variant="danger" size="sm" icon="delete" icon-only aria-label="删除" @click="toast('删除图标按钮', 'error')" />
        </div>

        <div class="pr-block-wrap">
          <Button variant="tonal" block icon="check">block 通栏按钮（占满父容器宽度）</Button>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="Button Props" kind="props" :rows="BUTTON_PROPS" />
    <ApiTable title="Button Events" kind="events" :rows="BUTTON_EVENTS" />
    <ApiTable title="Button Slots" kind="slots" :rows="BUTTON_SLOTS" />
  </div>

  <!-- ==================== 2. Input & Textarea ==================== -->
  <div v-else-if="section === 'input-textarea'" class="ge-page-stack">
    <DemoBlock
      title="Input 单行输入框（前后缀、清空、尺寸与状态）"
      description="支持 sm / md / lg 三档高度、prefix-icon / suffix-icon、自定义插槽、clearable 清空及 invalid / readonly / disabled 状态。"
      :code="INPUT_CODE"
    >
      <div class="doc-grid-2">
        <div class="ge-field">
          <label class="ge-label" for="pr-inp-email">前缀图标 + 一键清空</label>
          <Input
            id="pr-inp-email"
            v-model="inpEmail"
            type="email"
            prefix-icon="mail"
            clearable
            placeholder="输入邮箱地址"
          />
        </div>

        <div class="ge-field">
          <label class="ge-label" for="pr-inp-secret">密码显隐切换（#suffix 插槽）</label>
          <Input
            id="pr-inp-secret"
            v-model="inpSecret"
            :type="inpShowSecret ? 'text' : 'password'"
            prefix-icon="lock"
            placeholder="输入访问密钥"
          >
            <template #suffix>
              <Button
                variant="text"
                size="xs"
                :icon="inpShowSecret ? 'visibility_off' : 'visibility'"
                icon-only
                :aria-label="inpShowSecret ? '隐藏密钥' : '显示密钥'"
                @click="inpShowSecret = !inpShowSecret"
              />
            </template>
          </Input>
        </div>

        <div class="ge-field">
          <label class="ge-label" for="pr-inp-invalid">校验失败态（invalid）</label>
          <Input
            id="pr-inp-invalid"
            v-model="inpSlug"
            invalid
            clearable
            placeholder="输入合法标识符"
          />
        </div>

        <div class="ge-field">
          <label class="ge-label" for="pr-inp-ro">只读与禁用对比</label>
          <div class="doc-grid-2">
            <Input id="pr-inp-ro" model-value="readonly 只读值" readonly aria-label="只读示例" />
            <Input model-value="disabled 禁用值" disabled aria-label="禁用示例" />
          </div>
        </div>
      </div>

      <div class="pr-size-row">
        <Input v-model="inpSm" size="sm" aria-label="小尺寸输入框" />
        <Input v-model="inpMd" size="md" aria-label="标准尺寸输入框" />
        <Input v-model="inpLg" size="lg" aria-label="大尺寸输入框" />
      </div>
    </DemoBlock>

    <DemoBlock
      title="Textarea 多行文本域（autosize 自动撑高与字数统计）"
      description="开启 autosize 自动贴合多行输入高度；开启 show-count + maxlength 在右下角以等宽数字实时计数。"
      :code="TEXTAREA_CODE"
    >
      <div class="doc-grid-2">
        <div class="ge-field">
          <label class="ge-label" for="pr-ta-auto">autosize 自动撑高</label>
          <Textarea id="pr-ta-auto" v-model="taSummary" :rows="2" autosize placeholder="输入任意多行文本…" />
        </div>

        <div class="ge-field">
          <label class="ge-label" for="pr-ta-count">maxlength="120" + show-count</label>
          <Textarea
            id="pr-ta-count"
            v-model="taLimited"
            :rows="3"
            :maxlength="120"
            show-count
            placeholder="输入变更摘要…"
          />
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="Input Props" kind="props" :rows="INPUT_PROPS" />
    <ApiTable title="Input Events" kind="events" :rows="INPUT_EVENTS" />
    <ApiTable title="Input Slots" kind="slots" :rows="INPUT_SLOTS" />
    <ApiTable title="Input 实例方法（defineExpose）" kind="functions" :rows="INPUT_EXPOSE" />
    <ApiTable title="Textarea Props" kind="props" :rows="TEXTAREA_PROPS" />
    <ApiTable title="Textarea Events" kind="events" :rows="TEXTAREA_EVENTS" />
  </div>

  <!-- ==================== 3. Checkbox ==================== -->
  <div v-else-if="section === 'checkbox'" class="ge-page-stack">
    <DemoBlock
      title="单选开关、数组多选与全选半选态（indeterminate）"
      description="支持布尔值与数组双向绑定，内置键盘焦点环与禁用样式，同时作为 DataTable / MemberTable 勾选列底层原语。"
      :code="CHECKBOX_CODE"
    >
      <div class="doc-grid-2">
        <div class="pr-box">
          <span class="ge-label">单选布尔值与尺寸</span>
          <Checkbox
            v-model="chkSingle"
            label="发布前自动运行边界测试"
            description="确保公共样式与组件不含硬编码内部域名或原生弹窗"
          />
          <div class="doc-row">
            <Checkbox v-model="chkSmall" size="sm" label="紧凑尺寸 sm (16px)" />
            <Checkbox :model-value="true" size="sm" disabled label="禁用已选" />
            <Checkbox :model-value="false" size="sm" disabled label="禁用未选" />
          </div>
          <span class="doc-state-pill">chkSingle = {{ chkSingle }}</span>
        </div>

        <div class="pr-box">
          <div class="pr-chk-master">
            <Checkbox
              :model-value="allPermsChecked"
              :indeterminate="somePermsChecked"
              label="全选可用权限（支持半选态）"
              @update:model-value="toggleAllPerms"
            />
            <StatusBadge
              :tone="allPermsChecked ? 'success' : somePermsChecked ? 'warning' : 'neutral'"
              size="sm"
            >
              已选 {{ chkPerms.length }} / {{ enabledPermValues.length }}
            </StatusBadge>
          </div>
          <div class="pr-chk-list">
            <Checkbox
              v-for="opt in PERM_OPTIONS"
              :key="opt.value"
              v-model="chkPerms"
              :value="opt.value"
              :label="opt.label"
              :description="opt.desc"
              :disabled="opt.disabled"
            />
          </div>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="Checkbox Props" kind="props" :rows="CHECKBOX_PROPS" />
    <ApiTable title="Checkbox Events" kind="events" :rows="CHECKBOX_EVENTS" />
  </div>

  <!-- ==================== 4. FormField ==================== -->
  <div v-else-if="section === 'form-field'" class="ge-page-stack">
    <DemoBlock
      title="完整表单字段组合（必填、帮助提示、实时校验与横排切换）"
      description="统一管理标签、必填星标、帮助文案与 role='alert' 校验错误提示，减少表单页面重复结构代码。"
      :code="FORM_FIELD_CODE"
    >
      <template #controls>
        <Switch v-model="ffInline" size="sm" label="inline 横排模式" />
      </template>

      <form class="doc-col pr-form" @submit.prevent="submitFormFieldDemo">
        <FormField
          label="工作区标识"
          for-id="ff-demo-name"
          required
          :inline="ffInline"
          hint="仅允许小写字母、数字和连字符，用于生成唯一路径。"
          :error="ffNameError"
        >
          <Input
            id="ff-demo-name"
            v-model="ffForm.name"
            :invalid="Boolean(ffNameError)"
            clearable
            placeholder="例如：design-system"
          />
        </FormField>

        <FormField
          label="负责人邮箱"
          for-id="ff-demo-email"
          required
          :inline="ffInline"
          hint="构建异常与版本发布通知将发送至此地址。"
          :error="ffEmailError"
        >
          <Input
            id="ff-demo-email"
            v-model="ffForm.email"
            type="email"
            prefix-icon="mail"
            :invalid="Boolean(ffEmailError)"
            clearable
            placeholder="name@example.com"
          />
        </FormField>

        <FormField
          label="项目简介"
          for-id="ff-demo-bio"
          :inline="ffInline"
          hint="简述定位与主要交付目标（可选，最多 120 字）。"
        >
          <Textarea id="ff-demo-bio" v-model="ffForm.bio" :rows="2" :maxlength="120" show-count autosize />
        </FormField>

        <FormField
          label="合规确认"
          :inline="ffInline"
          :error="ffSubmitted && !ffForm.agree ? '提交前请勾选确认项' : ''"
        >
          <Checkbox v-model="ffForm.agree" label="我已确认该配置仅包含公开展示字段" />
        </FormField>

        <div class="doc-row">
          <Button type="submit" variant="filled" size="sm" icon="check">提交校验</Button>
          <Button
            variant="outlined"
            size="sm"
            @click="ffForm.name = 'Bad Slug!'; ffForm.email = 'not-an-email'"
          >
            填充非法值测试报错
          </Button>
          <Button
            variant="text"
            size="sm"
            @click="ffForm = { name: 'ge-ui-docs', email: 'team@example.com', bio: '面向多应用共享的轻量设计系统。', agree: true }; ffSubmitted = false"
          >
            恢复默认
          </Button>
        </div>
      </form>
    </DemoBlock>

    <ApiTable title="FormField Props" kind="props" :rows="FORM_FIELD_PROPS" />
    <ApiTable title="FormField Slots" kind="slots" :rows="FORM_FIELD_SLOTS" />
  </div>

  <!-- ==================== 5. Avatar ==================== -->
  <div v-else-if="section === 'avatar'" class="ge-page-stack">
    <DemoBlock
      title="尺寸档位、形状变体与图片破损自动回退"
      description="无图或图片加载失败时自动提取姓名首字呈现高对比单色占位；内置 referrerpolicy='no-referrer' 适配外链头像。"
      :code="AVATAR_CODE"
    >
      <template #controls>
        <Switch v-model="avatarSimulateBroken" size="sm" label="模拟图片加载失败" />
      </template>

      <div class="doc-col">
        <div class="doc-row">
          <div class="pr-ava-item">
            <Avatar name="林然" size="xs" />
            <span class="ge-mono pr-ava-lbl">xs (22px)</span>
          </div>
          <div class="pr-ava-item">
            <Avatar name="陈默" size="sm" />
            <span class="ge-mono pr-ava-lbl">sm (28px)</span>
          </div>
          <div class="pr-ava-item">
            <Avatar
              name="苏禾"
              size="md"
              :src="avatarSimulateBroken ? 'data:image/png;base64,invalid' : DEMO_AVATAR_SVG"
            />
            <span class="ge-mono pr-ava-lbl">md (34px · 图片)</span>
          </div>
          <div class="pr-ava-item">
            <Avatar name="Alex" size="lg" shape="rounded" />
            <span class="ge-mono pr-ava-lbl">lg (44px · rounded)</span>
          </div>
          <div class="pr-ava-item">
            <Avatar name="周屿" :size="52" shape="rounded" :src="avatarSimulateBroken ? '' : DEMO_AVATAR_SVG" />
            <span class="ge-mono pr-ava-lbl">52px</span>
          </div>
        </div>

        <div class="pr-ava-group-row">
          <span class="ge-label">叠放头像组示例：</span>
          <div class="pr-ava-stack">
            <Avatar
              v-for="m in AVATAR_STACK"
              :key="m.name"
              :name="m.name"
              :src="m.src"
              :size="30"
              class="pr-ava-overlap"
            />
          </div>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="Avatar Props" kind="props" :rows="AVATAR_PROPS" />
  </div>

  <!-- ==================== 6. Skeleton ==================== -->
  <div v-else-if="section === 'skeleton'" class="ge-page-stack">
    <DemoBlock
      title="四类骨架形态与真实卡片骨架组合"
      description="封装 .ge-skel 扫光动画，支持多行自动末行收窄与无障碍 aria-hidden；关闭 animated 可渲染静态灰底。"
      :code="SKELETON_CODE"
    >
      <template #controls>
        <Switch v-model="skelAnimated" size="sm" label="扫光动画 animated" />
      </template>

      <div class="doc-grid-2">
        <div class="pr-box">
          <span class="ge-label">基础形态（circle / pill / rect / text）</span>
          <div class="doc-row">
            <Skeleton variant="circle" width="38px" :animated="skelAnimated" />
            <Skeleton variant="pill" width="88px" height="24px" :animated="skelAnimated" />
            <Skeleton variant="pill" width="64px" height="24px" :animated="skelAnimated" />
          </div>
          <Skeleton variant="text" :lines="3" :animated="skelAnimated" />
          <Skeleton variant="rect" height="52px" :animated="skelAnimated" />
        </div>

        <div class="ge-card pr-skel-card">
          <div class="doc-row">
            <Skeleton variant="circle" width="40px" :animated="skelAnimated" />
            <div class="pr-skel-meta">
              <Skeleton variant="text" width="46%" height="15px" :animated="skelAnimated" />
              <Skeleton variant="text" width="70%" height="12px" :animated="skelAnimated" />
            </div>
            <Skeleton variant="pill" width="66px" height="22px" :animated="skelAnimated" />
          </div>
          <Skeleton variant="text" :lines="3" :animated="skelAnimated" />
          <div class="doc-row">
            <Skeleton variant="rect" width="92px" height="30px" :animated="skelAnimated" />
            <Skeleton variant="rect" width="76px" height="30px" :animated="skelAnimated" />
          </div>
        </div>
      </div>
    </DemoBlock>

    <ApiTable title="Skeleton Props" kind="props" :rows="SKELETON_PROPS" />
  </div>

  <!-- ==================== 7. ConfigProvider ==================== -->
  <div v-else-if="section === 'config-provider'" class="ge-page-stack">
    <DemoBlock
      title="ConfigProvider 实时多语言沙箱（支持嵌套局部覆写）"
      description="切换下方语言模式，观察子树内 Select、DatePicker、Switch、Pagination 与 EmptyState 的所有内置文案实时切换，互不污染全局站点设置。"
      :code="CONFIG_PROVIDER_CODE"
    >
      <template #controls>
        <SegmentedTabs v-model="cpMode" :items="cpModeTabs" size="sm" aria-label="切换沙箱语言包" />
        <Button
          variant="outlined"
          size="sm"
          icon="language"
          @click="emit('update:locale', props.locale === 'zh-CN' ? 'en-US' : 'zh-CN')"
        >
          切换整站：{{ props.locale === 'zh-CN' ? 'EN' : '中文' }}
        </Button>
      </template>

      <ConfigProvider :locale="cpResolvedLocale">
        <div class="doc-col">
          <div class="doc-grid-3">
            <div class="ge-field">
              <span class="ge-label">Select（内置占位与空态）</span>
              <Select
                v-model="cpSelectVal"
                :options="[
                  { value: 'alpha', label: 'Alpha Release' },
                  { value: 'beta', label: 'Beta Release' },
                ]"
                searchable
              />
            </div>

            <div class="ge-field">
              <span class="ge-label">DatePicker（月份 / 星期 / 今天 / 清除）</span>
              <DatePicker v-model="cpDateVal" clearable />
            </div>

            <div class="ge-field">
              <span class="ge-label">Switch（默认状态文字）</span>
              <div class="pr-cp-sw">
                <Switch v-model="cpSwitchVal" state-text aria-label="双语开关示例" />
              </div>
            </div>
          </div>

          <div class="pr-box">
            <Pagination
              v-model:page="cpPage"
              v-model:page-size="cpPageSize"
              :total="64"
              :page-size-options="[10, 20, 50]"
              show-size-changer
            />
          </div>

          <div class="pr-box">
            <EmptyState compact icon="inbox" />
          </div>
        </div>
      </ConfigProvider>
    </DemoBlock>

    <ApiTable title="ConfigProvider Props" kind="props" :rows="CONFIG_PROVIDER_PROPS" />
    <ApiTable title="ConfigProvider Slots" kind="slots" :rows="CONFIG_PROVIDER_SLOTS" />
    <ApiTable title="配套国际化工具（utils/locale.js）" kind="functions" :rows="LOCALE_FN_ROWS" />
  </div>
</template>

<style scoped>
.pr-sep {
  width: 1px;
  height: 20px;
  background: var(--ge-border);
  margin: 0 2px;
}

.pr-block-wrap {
  max-width: 360px;
}

.pr-size-row {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--ge-border);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  align-items: center;
}

.pr-box {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
}

.pr-chk-master {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--ge-border);
}

.pr-chk-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pr-form {
  max-width: 620px;
}

.pr-ava-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-low);
}

.pr-ava-lbl {
  font-size: 11px;
  color: var(--ge-fg-muted);
}

.pr-ava-group-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--ge-border);
}

.pr-ava-stack {
  display: inline-flex;
  align-items: center;
}

.pr-ava-overlap {
  box-shadow: 0 0 0 2px var(--ge-bg);
  margin-left: -8px;
}

.pr-ava-overlap:first-child {
  margin-left: 0;
}

.pr-skel-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  justify-content: space-between;
}

.pr-skel-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pr-cp-sw {
  min-height: 36px;
  display: flex;
  align-items: center;
}

@media (max-width: 720px) {
  .pr-size-row {
    grid-template-columns: 1fr;
  }
}
</style>
