import type { ComputedRef, DefineComponent, Directive, InjectionKey, Plugin, Ref, SlotsType } from 'vue'

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'error'
export type BadgeTone = Tone | 'accent'
export type Size = 'xs' | 'sm' | 'md' | 'lg'
export type LogoVariant = 'grid' | 'pass' | 'flask' | 'egg' | 'pad'
export type Placement = 'top' | 'bottom' | 'left' | 'right'
export type Align = 'start' | 'center' | 'end'

// Component helper allowing full Props, Emits (as onXxx prop listeners), Slots, and Exposed methods
type GeComp<
  Props extends Record<string, any> = Record<string, never>,
  Emits extends Record<string, (...args: any[]) => any> = Record<string, never>,
  Slots extends Record<string, (...args: any[]) => any> = Record<string, never>,
  Exposed extends Record<string, any> = Record<string, never>,
> = DefineComponent<
  Props,
  Exposed,
  unknown,
  Record<string, never>,
  Record<string, never>,
  Record<string, never>,
  Record<string, never>,
  Emits,
  string,
  Record<string, never>,
  Readonly<Props>,
  Record<string, never>,
  SlotsType<Slots>
>

// --- Shared Data Shapes ---

export interface LocaleConfig {
  code: string
  common: Record<string, any>
  select: Record<string, any>
  datePicker: Record<string, any>
  timePicker: Record<string, any>
  switch: Record<string, any>
  search: Record<string, any>
  filter: Record<string, any>
  pagination: Record<string, any>
  table: Record<string, any>
  commandPalette: Record<string, any>
  conflict: Record<string, any>
  shell: Record<string, any>
  settings: Record<string, any>
  notifications: Record<string, any>
  digest: Record<string, any>
  heatmap: Record<string, any>
  accessDenied: Record<string, any>
  login: Record<string, any>
  platformSwitcher: Record<string, any>
}

export interface SelectOption<T extends string | number | boolean = string> {
  value: T
  label?: string
  sub?: string
  disabled?: boolean
}

export interface DropdownMenuItem {
  key?: string
  label?: string
  icon?: string
  shortcut?: string
  danger?: boolean
  disabled?: boolean
  divider?: boolean
  href?: string
  external?: boolean
}

export interface PlatformItem {
  key: string
  name: string
  desc?: string
  url?: string
  color?: string
  icon?: string
  logo?: LogoVariant
  external?: boolean
  appendReturnTo?: boolean
  disabled?: boolean
  statusLabel?: string
}

export interface ShellNavItem {
  key: string
  label: string
  shortLabel?: string
  icon: string
  href?: string
  badge?: string | number | null
  active?: boolean
  section?: 'primary' | 'secondary'
  group?: string
}

export interface ShellBreadcrumbItem {
  label: string
  href?: string
  key?: string
  onClick?: (item: ShellBreadcrumbItem) => void
}

export interface ShellPrimaryAction {
  label: string
  icon?: string
  title?: string
}

export interface ShellUser {
  name: string
  avatar?: string
  roleLabel?: string
  subtitle?: string
}

export interface UserMenuItem {
  key?: string
  label: string
  icon?: string
  href?: string
  external?: boolean
  danger?: boolean
}

export interface SegmentedTabItem {
  value: string | number
  label: string
  icon?: string
  count?: string | number | null
  tag?: string
  href?: string
  title?: string
  disabled?: boolean
}

export interface UnderlineTabItem {
  value: string | number
  label: string
  icon?: string
  count?: string | number | null
  disabled?: boolean
}

export interface FilterChipItem {
  value: string | number
  label: string
  icon?: string
  dot?: string
  tag?: string
  count?: string | number | null
  title?: string
  disabled?: boolean
}

export interface DataTableColumn {
  key: string
  label: string
  width?: string
  align?: 'left' | 'right' | 'center'
}

export type MemberTableColumn = DataTableColumn

export interface CompactMemberItem {
  id: string | number
  name: string
  avatar?: string
  tag?: string
  tagTone?: 'neutral' | 'accent' | 'success'
}

export interface StageRailItem {
  key?: string | number
  step?: number
  label: string
  state?: 'done' | 'current' | 'future'
  selectable?: boolean
  title?: string
}

export interface DetailHeroStep {
  key?: string
  label: string
  title?: string
  selectable?: boolean
}

export interface SettingsLayoutSection {
  id: string
  label: string
  group?: string
  summary?: string
  tag?: string
  count?: number | string | null
  badgeTone?: 'neutral' | 'info' | 'success' | 'warning' | 'error'
  dotTone?: 'warning' | 'error' | 'success' | 'info' | ''
  statusTitle?: string
  dirty?: boolean
  conflict?: boolean
  danger?: boolean
}

export interface MetricStripItem {
  key?: string
  label: string
  value: string | number
  sub?: string
  tone?: 'default' | 'accent' | 'success' | 'warning' | 'error' | 'muted'
  active?: boolean
  clickable?: boolean
  mono?: boolean
}

export interface ConflictItem {
  key: string
  label?: string
  serverValue: string
  draftValue: string
  mono?: boolean
}

export interface DigestSourceSummaryItem {
  key?: string
  label: string
  value: string | number
}

export interface DigestActiveRun {
  id?: string
  status?: 'queued' | 'running' | string
  stage?: 'queued' | 'collecting' | 'thinking' | 'writing' | 'saving' | string
  startedAt?: string | null
  createdAt?: string | null
  date?: string
  reportDate?: string
  label?: string
}

export interface ActivityHeatmapDay {
  date: string
  active: boolean
  isFuture: boolean
  weekday: number
}

export interface ActivityHeatmapWeek {
  weekIndex: number
  startDate: string
  monthLabel: string
  days: ActivityHeatmapDay[]
}

export interface ActivityHeatmapGrid {
  columns: ActivityHeatmapWeek[]
  startDate: string
  endDate: string
  weeks: number
  activeCount: number
  totalDays: number
}

export interface ContextNoteItem {
  id: string
  tag?: string
  text: string
  pinned?: boolean
  flagged?: boolean
  reportedByMe?: boolean
  flaggable?: boolean
  meta?: string
}

export interface ContextFlagOption {
  value: string
  label: string
  description?: string
}

export interface NotificationTabItem {
  key: string
  label: string
  count?: number
  quietCount?: number
}

export interface NotificationEntry {
  key: string
  title: string
  body?: string
  timeLabel?: string
  unread?: boolean
  actionTag?: string
  actionTone?: 'action' | 'warning' | 'resolved'
  sourceTag?: string
  sourceTone?: string
  external?: boolean
}

export interface CommandItem {
  id: string
  label: string
  subtitle?: string
  group?: string
  icon?: string
  keywords?: string
  badge?: string
  external?: boolean
  action?: () => void
}

export interface ConfirmOptions {
  title?: string
  message?: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
}

export interface PromptOptions extends ConfirmOptions {
  defaultValue?: string
  placeholder?: string
  multiline?: boolean
  required?: boolean
  maxLength?: number
}

export interface ConfirmState {
  open: boolean
  mode: 'confirm' | 'prompt'
  title: string
  message: string
  confirmText: string
  cancelText: string
  danger: boolean
  inputValue: string
  placeholder: string
  multiline: boolean
  required: boolean
  maxLength: number
}

export type ToastType = 'info' | 'success' | 'warning' | 'error'

export interface ToastAction {
  label: string
  run: () => void
}

export interface ToastOptions {
  type?: ToastType
  duration?: number
  action?: ToastAction | null
}

export interface ToastItem {
  id: number
  message: string
  type: ToastType
  action: ToastAction | null
}

export interface PopoverPositionOptions {
  matchTriggerWidth?: boolean
  minWidth?: number
  gap?: number
  placement?: Placement
  align?: Align
}

export interface ThemeOptions {
  storageKey?: string
  cookieName?: string
  cookieDomain?: string
}

// --- Core Base Primitives ---

export const Button: GeComp<
  {
    variant?: 'filled' | 'tonal' | 'outlined' | 'text' | 'danger' | 'danger-filled'
    size?: Size
    type?: 'button' | 'submit' | 'reset'
    href?: string
    target?: string
    icon?: string
    iconRight?: string
    iconOnly?: boolean
    loading?: boolean
    disabled?: boolean
    block?: boolean
    ariaLabel?: string
  },
  { click: (event: MouseEvent) => void },
  { default?: () => any }
>

export const Input: GeComp<
  {
    modelValue?: string | number
    type?: 'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'tel'
    size?: 'sm' | 'md' | 'lg'
    placeholder?: string
    clearable?: boolean
    prefixIcon?: string
    suffixIcon?: string
    invalid?: boolean
    disabled?: boolean
    readonly?: boolean
    maxlength?: number
    id?: string
    name?: string
    autocomplete?: string
    ariaLabel?: string
  },
  {
    'update:modelValue': (value: string) => void
    input: (value: string, event: Event) => void
    change: (value: string, event: Event) => void
    clear: () => void
    focus: (event: FocusEvent) => void
    blur: (event: FocusEvent) => void
  },
  { prefix?: () => any; suffix?: () => any },
  { focus: () => void; blur: () => void; inputEl: Ref<HTMLInputElement | null> }
>

export const Textarea: GeComp<
  {
    modelValue?: string
    rows?: number
    autosize?: boolean
    placeholder?: string
    maxlength?: number
    showCount?: boolean
    invalid?: boolean
    disabled?: boolean
    readonly?: boolean
    id?: string
    ariaLabel?: string
  },
  {
    'update:modelValue': (value: string) => void
    input: (value: string, event: Event) => void
    change: (value: string, event: Event) => void
    focus: (event: FocusEvent) => void
    blur: (event: FocusEvent) => void
  },
  Record<string, never>,
  { focus: () => void; blur: () => void; textareaEl: Ref<HTMLTextAreaElement | null> }
>

export const Checkbox: GeComp<
  {
    modelValue?: boolean | Array<string | number | boolean>
    value?: string | number | boolean
    indeterminate?: boolean
    label?: string
    description?: string
    disabled?: boolean
    size?: 'sm' | 'md'
    ariaLabel?: string
  },
  {
    'update:modelValue': (value: boolean | Array<string | number | boolean>) => void
    change: (value: boolean | Array<string | number | boolean>) => void
  },
  { default?: () => any },
  { focus: () => void; inputEl: Ref<HTMLInputElement | null> }
>

export const FormField: GeComp<
  {
    label?: string
    required?: boolean
    hint?: string
    error?: string
    forId?: string
    inline?: boolean
  },
  Record<string, never>,
  { default?: () => any; label?: () => any; hint?: () => any; error?: () => any }
>

export const Avatar: GeComp<{
  src?: string
  name?: string
  size?: Size | number
  shape?: 'circle' | 'rounded'
}>

export const Skeleton: GeComp<{
  variant?: 'text' | 'rect' | 'pill' | 'circle'
  width?: string
  height?: string
  lines?: number
  animated?: boolean
}>

export const ConfigProvider: GeComp<
  {
    locale?: 'zh-CN' | 'en-US' | 'zh' | 'en' | Partial<LocaleConfig>
    theme?: '' | 'light' | 'dark'
  },
  Record<string, never>,
  { default?: () => any }
>

export const StatusBadge: GeComp<
  {
    label?: string
    tone?: BadgeTone
    dot?: boolean
    size?: 'sm' | 'md'
  },
  Record<string, never>,
  { default?: () => any }
>

export const BrandLogo: GeComp<
  {
    size?: number | string
    variant?: LogoVariant
    animated?: boolean
    cutout?: string
    label?: string
  },
  Record<string, never>,
  { default?: (scope: { size: number | string; variant: 'grid' | 'pass' | 'flask' | 'egg'; animated: boolean }) => any }
>

export const Switch: GeComp<
  {
    modelValue?: boolean
    disabled?: boolean
    label?: string
    description?: string
    stateText?: boolean
    onText?: string
    offText?: string
    size?: 'md' | 'sm'
    ariaLabel?: string
    ariaLabelledby?: string
    ariaDescribedby?: string
  },
  {
    'update:modelValue': (value: boolean) => void
    change: (value: boolean) => void
  }
>

// --- Form Pickers & Filter Controls ---

export const Select: GeComp<
  {
    modelValue?: string | number | boolean
    options?: Array<SelectOption | string | number | boolean>
    placeholder?: string
    searchPlaceholder?: string
    emptyText?: string
    disabled?: boolean
    size?: Size
    inline?: boolean
    ariaLabel?: string
    searchable?: boolean | null
    id?: string
  },
  {
    'update:modelValue': (value: string | number | boolean) => void
    change: (value: string | number | boolean) => void
  }
>

export const DatePicker: GeComp<
  {
    modelValue?: string
    min?: string
    max?: string
    placeholder?: string
    todayText?: string
    clearText?: string
    clearable?: boolean
    disabled?: boolean
    inline?: boolean
    size?: 'md' | 'sm'
    ariaLabel?: string
  },
  {
    'update:modelValue': (value: string) => void
    change: (value: string) => void
  }
>

export const TimePicker: GeComp<
  {
    modelValue?: string
    disabled?: boolean
    size?: 'md' | 'sm' | 'xs'
    placeholder?: string
    ariaLabel?: string
  },
  {
    'update:modelValue': (value: string) => void
    change: (value: string) => void
  }
>

export const FilterBar: GeComp<
  { compact?: boolean },
  Record<string, never>,
  { default?: () => any; right?: () => any; sub?: () => any }
>

export const FilterChips: GeComp<
  {
    modelValue?: string | number | Array<string | number>
    items?: FilterChipItem[]
    multiple?: boolean
    scrollable?: boolean
    size?: 'md' | 'sm'
    ariaLabel?: string
  },
  {
    'update:modelValue': (value: string | number | Array<string | number>) => void
    change: (value: string | number | Array<string | number>) => void
  }
>

export const SearchInput: GeComp<
  {
    modelValue?: string
    placeholder?: string
    size?: 'sm' | 'md'
    width?: string
    ariaLabel?: string
    disabled?: boolean
  },
  {
    'update:modelValue': (value: string) => void
    clear: () => void
  },
  Record<string, never>,
  { focus: () => void }
>

// --- Navigation & Layout ---

export const AppShell: GeComp<
  {
    appName: string
    logo?: LogoVariant
    title?: string
    breadcrumbs?: Array<ShellBreadcrumbItem | string> | null
    homeHref?: string
    navItems?: ShellNavItem[]
    footerItems?: ShellNavItem[]
    mobileNavItems?: ShellNavItem[] | null
    activeKey?: string
    primaryAction?: ShellPrimaryAction | null
    user?: ShellUser | null
    accountUrl?: string
    accountLabel?: string
    userMenuItems?: UserMenuItem[]
    theme?: 'light' | 'dark'
    showThemeToggle?: boolean
    showBrandSwitcher?: boolean
    showLogout?: boolean
    showSearch?: boolean
    searchLabel?: string
    searchShortcut?: string
    collapsed?: boolean | null
    defaultCollapsed?: boolean
    collapseStorageKey?: string
    collapseCookieName?: string
    cookieDomain?: string
    maxWidth?: string
    padded?: boolean
  },
  {
    navigate: (item: ShellNavItem) => void
    'go-home': (payload: { href: string }) => void
    'breadcrumb-click': (item: ShellBreadcrumbItem) => void
    'footer-click': (item: ShellNavItem) => void
    search: () => void
    'switch-platform': () => void
    'primary-action': () => void
    'toggle-theme': () => void
    'user-click': () => void
    'user-menu-select': (item: UserMenuItem) => void
    logout: () => void
    'update:collapsed': (collapsed: boolean) => void
  },
  {
    default?: () => any
    logo?: (scope: { size: number }) => any
    'sidebar-action'?: (scope: { collapsed: boolean }) => any
    'sidebar-extra'?: (scope: { collapsed: boolean }) => any
    'sidebar-footer'?: (scope: { collapsed: boolean }) => any
    'topbar-left'?: () => any
    'topbar-actions'?: () => any
    'before-content'?: () => any
    overlay?: () => any
  },
  {
    stageEl: Ref<HTMLElement | null>
    contentEl: Ref<HTMLElement | null>
  }
>

export const PageHeader: GeComp<
  { title?: string; subtitle?: string; backLabel?: string },
  { back: () => void },
  { title?: () => any; subtitle?: () => any; meta?: () => any; actions?: () => any }
>

export const BackBar: GeComp<
  { label?: string; href?: string },
  { back: () => void },
  { extra?: () => any }
>

export const TwoColumnLayout: GeComp<
  { sidebarWidth?: string; singleColumn?: boolean; asideLabel?: string },
  Record<string, never>,
  { default?: () => any; main?: () => any; aside?: () => any }
>

export const SettingsLayout: GeComp<
  {
    sections: SettingsLayoutSection[]
    modelValue?: string
    mobileDetail?: boolean
    backLabel?: string
    navLabel?: string
    navWidth?: string
  },
  {
    'update:modelValue': (id: string) => void
    'update:mobileDetail': (open: boolean) => void
    select: (id: string) => void
  },
  { default?: () => any }
>

export const SegmentedTabs: GeComp<
  {
    modelValue?: string | number
    items?: SegmentedTabItem[]
    label?: string
    size?: 'md' | 'sm'
    scrollable?: boolean
    ariaLabel?: string
  },
  {
    'update:modelValue': (value: string | number) => void
    change: (value: string | number) => void
  }
>

export const UnderlineTabs: GeComp<
  {
    modelValue?: string | number
    items?: UnderlineTabItem[]
    ariaLabel?: string
    hideIcons?: boolean
    variant?: 'default' | 'prominent'
  },
  {
    'update:modelValue': (value: string | number) => void
    change: (value: string | number) => void
  },
  { actions?: () => any }
>

export const CollapsePanel: GeComp<
  { open?: boolean },
  { 'update:open': (open: boolean) => void },
  { default?: (scope: { open: boolean; toggle: () => void; setOpen: (open: boolean) => void }) => any },
  { setOpen: (open: boolean) => void; toggle: () => void }
>

export const PageTransition: GeComp<Record<string, never>, Record<string, never>, { default?: () => any }>

export const BootScreen: GeComp<
  { logo?: LogoVariant; label?: string; size?: number; animated?: boolean },
  Record<string, never>,
  { logo?: (scope: { size: number; animated: boolean }) => any }
>

// --- Overlays, Menus & Feedback ---

export const Dialog: GeComp<
  {
    open?: boolean
    title?: string
    width?: string
    closable?: boolean
    mobileSheet?: boolean
  },
  {
    'update:open': (open: boolean) => void
    close: () => void
  },
  { title?: () => any; default?: () => any; foot?: () => any }
>

export const SideSheet: GeComp<
  {
    open?: boolean
    title?: string
    width?: string
    closable?: boolean
  },
  {
    'update:open': (open: boolean) => void
    close: () => void
  },
  { title?: () => any; default?: () => any; foot?: () => any }
>

export const ConfirmDialog: GeComp
export const ToastStack: GeComp

export const Tooltip: GeComp<
  {
    content?: string
    placement?: Placement
    delay?: number
    disabled?: boolean
  },
  Record<string, never>,
  { default?: () => any; content?: () => any }
>

export const Popover: GeComp<
  {
    open?: boolean
    placement?: Placement
    align?: Align
    matchTriggerWidth?: boolean
    minWidth?: number
    gap?: number
    trigger?: 'click' | 'manual'
    disabled?: boolean
  },
  {
    'update:open': (open: boolean) => void
    open: () => void
    close: () => void
  },
  { trigger?: (scope: { open: boolean; toggle: () => void }) => any; default?: (scope: { close: () => void }) => any },
  { open: () => void; close: () => void; toggle: () => void; updatePosition: () => void }
>

export const DropdownMenu: GeComp<
  {
    items?: DropdownMenuItem[]
    placement?: 'bottom' | 'top'
    align?: 'start' | 'end'
    minWidth?: number
    disabled?: boolean
    ariaLabel?: string
  },
  { select: (item: DropdownMenuItem) => void },
  {
    trigger?: (scope: { open: boolean; toggle: () => void }) => any
    header?: (scope: { close: () => void }) => any
    footer?: (scope: { close: () => void }) => any
  },
  { open: (initialDirection?: number) => void; close: () => void; toggle: () => void }
>

export const CommandPalette: GeComp<
  {
    open?: boolean
    items?: CommandItem[]
    placeholder?: string
    emptyText?: string
    shortcut?: boolean
  },
  {
    'update:open': (open: boolean) => void
    select: (item: CommandItem) => void
    close: () => void
  },
  Record<string, never>,
  { open: () => void; close: () => void }
>

export const PlatformSwitcherDialog: GeComp<
  {
    open?: boolean
    platforms: PlatformItem[]
    current?: string
    title?: string
    subtitle?: string
    footnote?: string
    currentBadge?: string
    openInNewTab?: boolean
    accountItem?: PlatformItem | null
  },
  {
    'update:open': (open: boolean) => void
    close: () => void
    select: (item: PlatformItem) => void
  },
  {
    icon?: (scope: { item: PlatformItem; active: boolean }) => any
    meta?: (scope: { item: PlatformItem; active: boolean }) => any
  }
>

export const InlineBanner: GeComp<
  {
    tone?: 'info' | 'success' | 'warning' | 'error'
    icon?: string
    title?: string
    description?: string
    compact?: boolean
    role?: string
  },
  Record<string, never>,
  { default?: () => any; actions?: () => any }
>

export const ConflictResolver: GeComp<
  {
    title?: string
    items: ConflictItem[]
    serverLabel?: string
    draftLabel?: string
    acceptServerText?: string
    keepDraftText?: string
    mono?: boolean
  },
  { resolve: (key: string, choice: 'server' | 'local') => void }
>

// --- Data, Members, Workflows & Digests ---

export const Pagination: GeComp<
  {
    page?: number
    total?: number
    pageSize?: number
    pageSizeOptions?: number[]
    showTotal?: boolean
    showSizeChanger?: boolean
    compact?: boolean
  },
  {
    'update:page': (page: number) => void
    'update:pageSize': (size: number) => void
    change: (payload: { page: number; pageSize: number }) => void
  }
>

export const DataTable: GeComp<
  {
    items?: Array<Record<string, any>>
    rowKey?: string | ((item: any, index: number) => string | number)
    columns?: DataTableColumn[]
    loading?: boolean
    pageSize?: number
    pageSizeOptions?: number[]
    showPagination?: boolean
    selectable?: boolean
    selectedKeys?: Array<string | number>
    rowSelectable?: ((item: any) => boolean) | null
    compact?: boolean
    rowClickable?: boolean
    rowClass?: ((item: any) => string | Record<string, boolean> | null) | null
    emptyIcon?: string
    emptyTitle?: string
    emptyDescription?: string
  },
  {
    'update:selectedKeys': (keys: Array<string | number>) => void
    'row-click': (item: any, index: number) => void
  },
  {
    empty?: () => any
    footer?: () => any
    [key: `cell-${string}`]: ((scope: { item: any; index: number }) => any) | undefined
  },
  { resetPage: () => void }
>

export const MemberTable: GeComp<
  {
    items?: Array<Record<string, any>>
    rowKey?: string | ((item: any, index: number) => string | number)
    columns?: MemberTableColumn[]
    showMemberColumn?: boolean
    memberLabel?: string
    loading?: boolean
    searchable?: boolean
    search?: string
    searchPlaceholder?: string
    searchWidth?: string
    filterFn?: ((item: any, query: string) => boolean) | null
    pageSize?: number
    pageSizeOptions?: number[]
    showPagination?: boolean
    refreshable?: boolean
    refreshing?: boolean
    emptyIcon?: string
    emptyTitle?: string
    emptyFilteredTitle?: string
    emptyDescription?: string
    compact?: boolean
    rowClickable?: boolean
    rowClass?: ((item: any) => string | Record<string, boolean> | null) | null
    selectable?: boolean
    selectedKeys?: Array<string | number>
    rowSelectable?: ((item: any) => boolean) | null
  },
  {
    'update:search': (value: string) => void
    'update:selectedKeys': (keys: Array<string | number>) => void
    refresh: () => void
    'row-click': (item: any, index: number) => void
  },
  {
    filters?: () => any
    'toolbar-right'?: () => any
    'bulk-actions'?: (scope: { selected: Array<Record<string, any>>; keys: Array<string | number>; clear: () => void }) => any
    'member-badges'?: (scope: { item: any }) => any
    'member-sub'?: (scope: { item: any }) => any
    empty?: () => any
    footer?: () => any
    [key: `cell-${string}`]: ((scope: { item: any; index: number }) => any) | undefined
  }
>

export const CompactMemberList: GeComp<
  { items?: CompactMemberItem[]; maxVisible?: number; emptyText?: string; moreLabel?: string },
  { more: () => void }
>

export const MetricStrip: GeComp<
  {
    items: MetricStripItem[]
    columns?: number
    compact?: boolean
    borderless?: boolean
  },
  { select: (item: MetricStripItem) => void }
>

export const EmptyState: GeComp<
  { icon?: string; title?: string; description?: string; compact?: boolean },
  Record<string, never>,
  { icon?: () => any; action?: () => any }
>

export const StageRail: GeComp<
  {
    items?: Array<string | StageRailItem>
    currentStep?: number
    activeStep?: number
    activeKey?: string | number
    dashedFuture?: boolean
    ariaLabel?: string
  },
  { select: (payload: { item: StageRailItem; index: number; key: string | number }) => void }
>

export const DetailHero: GeComp<
  {
    title: string
    subtitle?: string
    icon?: string
    kicker?: string
    variant?: 'flat' | 'card'
    badgeLabel?: string
    badgeTone?: BadgeTone
    badgeDot?: boolean
    statusLabel?: string
    statusTone?: BadgeTone
    statusDot?: boolean
    steps?: Array<string | DetailHeroStep>
    currentStep?: number
    activeStep?: number
    interactiveSteps?: boolean
    progress?: number | null
    ariaLabel?: string
  },
  { 'select-step': (index: number) => void },
  {
    kicker?: () => any
    badges?: () => any
    actions?: () => any
    alert?: () => any
    meta?: () => any
    rail?: () => any
  }
>

export const PriorityCard: GeComp<
  {
    tone?: 'neutral' | 'info' | 'error'
    kicker?: string
    title: string
    description?: string
    actionLabel?: string
    actionTone?: 'primary' | 'danger' | 'outlined'
    icon?: string
    thumbnail?: string
    thumbnailAlt?: string
    alertBadge?: boolean
    role?: string
  },
  { action: () => void },
  { leading?: () => any; meta?: () => any; action?: () => any }
>

export const ActivityHeatmap: GeComp<
  {
    activeDates?: string[]
    endDate?: string
    weeks?: number
    autoWeeks?: boolean
    minWeeks?: number
    maxWeeks?: number
    fluid?: boolean
    selectedDate?: string
    clickable?: boolean
    title?: string
    activeLabel?: string
    inactiveLabel?: string
    showLegend?: boolean
    showSummary?: boolean
    compact?: boolean
    ariaLabel?: string
  },
  { select: (date: string) => void }
>

export const ContextNotesCard: GeComp<
  {
    title?: string
    subtitle?: string
    items?: ContextNoteItem[]
    loading?: boolean
    defaultOpen?: boolean
    emptyText?: string
    pinnedLabel?: string
    flaggedLabel?: string
    flagActionLabel?: string
    flagDialogTitle?: string
    flagDialogHint?: string
    flagOptions?: ContextFlagOption[]
    submittingId?: string
    compact?: boolean
  },
  {
    flag: (payload: { id: string; reason: string }) => void
    toggle: (open: boolean) => void
  },
  { 'item-actions'?: (slotProps: { item: ContextNoteItem }) => any }
>

export const DigestCard: GeComp<
  {
    report?: Record<string, any> | null
    fallbackMeta?: Record<string, any> | null
    date?: string
    showHeader?: boolean
    href?: string
    canOpen?: boolean
    canEdit?: boolean
    allowGenerate?: boolean
    ready?: boolean
    busy?: boolean
    activeRun?: DigestActiveRun | null
    loadVersions?: ((reportId: string) => Promise<any>) | null
    sourceLabels?: Record<string, string>
    statusLabels?: Record<string, string>
    versionLabels?: Record<string, string>
    sourcesSummary?: DigestSourceSummaryItem[] | ((version: Record<string, any> | null, report?: Record<string, any> | null, fallbackMeta?: Record<string, any> | null) => DigestSourceSummaryItem[]) | null
    generateLabel?: string
    reviseLabel?: string
    emptyTitle?: string
    emptyDescription?: string
  },
  {
    open: (payload: Record<string, any>) => void
    generate: (payload: { date: string; report?: Record<string, any> | null }) => void
    revise: (report: Record<string, any>) => void
    'cancel-pending': (report: Record<string, any>) => void
  },
  {
    'header-extra'?: (scope: { report: Record<string, any> | null; version: Record<string, any> | null }) => any
    meta?: (scope: { report: Record<string, any> | null; version: Record<string, any> | null }) => any
    'empty-actions'?: (scope: { date: string; busy: boolean; ready: boolean }) => any
  }
>

export const DigestPanel: GeComp<
  {
    reports?: Array<Record<string, any>>
    loading?: boolean
    canEdit?: boolean
    allowGenerate?: boolean
    ready?: boolean
    busy?: boolean
    activeRun?: DigestActiveRun | null
    activeRuns?: DigestActiveRun[]
    today?: string
    loadVersions?: ((reportId: string) => Promise<any>) | null
    initialVisible?: number
    title?: string
    subtitle?: string
    emptyTitle?: string
    emptyDescription?: string
    generateLabel?: string
    generateHint?: string
    reviseLabel?: string
    reviseHint?: string
    sourceLabels?: Record<string, string>
    statusLabels?: Record<string, string>
    versionLabels?: Record<string, string>
    sourcesSummary?: DigestSourceSummaryItem[] | ((version: Record<string, any> | null, report?: Record<string, any> | null, fallbackMeta?: Record<string, any> | null) => DigestSourceSummaryItem[]) | null
  },
  {
    generate: (payload: { date: string }) => void
    revise: (payload: { report: Record<string, any>; feedback: string }) => void
    'cancel-pending': (report: Record<string, any>) => void
    refresh: () => void
  }
>

// --- Auth, Account & Notifications ---

export const LoginScreen: GeComp<
  {
    logo?: LogoVariant
    title: string
    subtitle?: string
    actionLabel?: string
    actionHref?: string
    actionIcon?: string
    error?: string
  },
  { action: () => void },
  { logo?: () => any; default?: () => any }
>

export const AccessDeniedScreen: GeComp<
  {
    logo?: LogoVariant
    title?: string
    message?: string
    user?: ShellUser | null
    platforms?: PlatformItem[]
    accountUrl?: string
    accountLabel?: string
    logoutLabel?: string
    showLogout?: boolean
  },
  { 'select-platform': (item: PlatformItem) => void; logout: () => void },
  { logo?: (scope: { size: number }) => any; default?: () => any }
>

export const UserMenu: GeComp<
  {
    user: ShellUser
    accountUrl?: string
    accountLabel?: string
    accountExternal?: boolean
    appendReturnTo?: boolean
    items?: UserMenuItem[]
    showLogout?: boolean
    logoutLabel?: string
    compact?: boolean
  },
  { select: (item: UserMenuItem) => void; logout: () => void; 'open-change': (open: boolean) => void },
  Record<string, never>,
  { close: () => void; open: () => void }
>

export const NotificationMenu: GeComp<
  {
    items?: NotificationEntry[]
    unread?: number
    tabs?: NotificationTabItem[]
    activeTab?: string
    hasUnread?: boolean
    readonly?: boolean
    busy?: boolean
    title?: string
    triggerLabel?: string
    emptyText?: string
    browserSupported?: boolean
    browserPermission?: string
    browserPromptText?: string
    browserBlockedText?: string
  },
  {
    'update:activeTab': (key: string) => void
    select: (item: NotificationEntry) => void
    'mark-read': (item: NotificationEntry) => void
    'mark-all': () => void
    'enable-browser': () => void
    'open-change': (open: boolean) => void
  },
  Record<string, never>,
  { close: () => void; open: () => void }
>

// --- Client Utilities ---

export declare const LOCALE_KEY: InjectionKey<ComputedRef<LocaleConfig>>
export declare const zhCN: LocaleConfig
export declare const enUS: LocaleConfig
export declare function resolveLocale(input?: 'zh-CN' | 'en-US' | 'zh' | 'en' | Partial<LocaleConfig>): LocaleConfig
export declare function provideLocale(
  localeRefOrValue: Ref<any> | (() => any) | string | Partial<LocaleConfig>,
): ComputedRef<LocaleConfig>
export declare function useLocale(): ComputedRef<LocaleConfig>

export declare function readSharedPref(storageKey: string, cookieName?: string): string
export declare function writeSharedPref(
  storageKey: string,
  value: string,
  options?: { cookieName?: string; cookieDomain?: string },
): void

export declare function applyTheme(value: 'light' | 'dark'): void
export declare function useTheme(options?: string | ThemeOptions): {
  theme: Ref<'light' | 'dark'>
  isDark: Ref<boolean>
  setTheme: (next: 'light' | 'dark', persist?: boolean) => void
  toggleTheme: () => void
}

export declare const confirmState: ConfirmState
export declare function confirmDialog(options: string | ConfirmOptions): Promise<boolean>
export declare function promptDialog(options: string | PromptOptions, defaultValue?: string): Promise<string | null>
export declare function settleConfirm(accepted: boolean): void

export declare const toasts: ToastItem[]
export declare function toast(message: string, typeOrOptions?: ToastType | ToastOptions, duration?: number): number
export declare function dismissToast(id: number): void
export declare const dismiss: typeof dismissToast

export declare const backdropClose: Directive<HTMLElement, () => void>

export declare function pushModal(options?: {
  onEscape?: (() => void) | null
  lockScroll?: boolean
  container?: HTMLElement | (() => HTMLElement | null) | null
  restoreFocus?: boolean
}): () => void
export declare function activeModalCount(): number
export declare function getFocusableElements(container: HTMLElement | null | undefined): HTMLElement[]
export declare function focusFirstInContainer(container: HTMLElement | null | undefined): boolean

export declare function filterCommandItems(items: CommandItem[], query: string, options?: { limit?: number }): CommandItem[]
export declare function groupCommandItems(items: CommandItem[]): Array<{ name: string; items: CommandItem[] }>

export declare function formatRelativeTime(
  iso: string | number | null | undefined,
  now?: number,
  locale?: 'zh-CN' | 'en-US' | Partial<LocaleConfig>,
): string

export interface NotificationSourceSpec {
  key: string
  label: string
  shortLabel?: string
  fullLabel?: string
  tone?: string
}

export interface NotificationCenterOptions {
  fetchList: () => Promise<{
    items?: any[]
    notifications?: any[]
    unread?: number
    actionUnread?: number
    infoUnread?: number
    unreadBySource?: Record<string, number>
  }>
  markOne?: (item: any) => Promise<void>
  markAll?: (scope?: string) => Promise<void>
  sources?: NotificationSourceSpec[]
  sourceLabels?: Record<string, string>
  currentSource?: string
  splitByLevel?: boolean
  defaultTab?: string
  allLabel?: string
  locale?: 'zh-CN' | 'en-US' | Partial<LocaleConfig>
  storageKey?: string
  enableDesktopPush?: boolean
  suppressInTabToast?: ((item: any) => boolean) | null
  onNavigate?: ((item: any) => void) | null
  onError?: ((err: unknown, fallbackMsg?: string) => void) | null
  onAuthError?: ((err: unknown) => void) | null
  isAuthError?: (err: unknown) => boolean
}

export declare function useNotificationCenter(options?: NotificationCenterOptions): {
  items: Ref<any[]>
  unread: Ref<number>
  actionUnread: Ref<number>
  infoUnread: Ref<number>
  unreadBySource: Ref<Record<string, number>>
  tab: Ref<string>
  tabs: Ref<NotificationTabItem[]>
  busy: Ref<boolean>
  displayItems: Ref<NotificationEntry[]>
  hasUnread: Ref<boolean>
  emptyText: Ref<string>
  browserSupported: boolean
  browserPermission: Ref<string>
  load: () => Promise<void>
  enableBrowser: () => Promise<void>
  markRead: (item: any) => Promise<void>
  markAll: () => Promise<void>
  select: (entry: any) => void
}

export declare function paginateItems<T = any>(
  items: T[],
  page?: number,
  pageSize?: number,
): {
  page: number
  pageSize: number
  total: number
  totalPages: number
  start: number
  end: number
  slice: T[]
}
export declare function buildPageNumbers(page: number, totalPages: number): Array<number | '…'>
export declare function sanitizeHref(raw: unknown): string

export declare function setCachePrefix(prefix: string): void
export declare function setCacheScope(userId: string): void
export declare function getCached<T = unknown>(key: string, maxAgeMs?: number): T | null
export declare function setCached(key: string, data: unknown): void
export declare function removeCached(key: string): void
export declare function clearViewCache(): void

export declare function closeActivePopover(except?: () => void): void
export declare function registerActivePopover(closeFn: () => void, getPanelEl?: (() => HTMLElement | null) | null): void
export declare function unregisterActivePopover(closeFn: () => void): void
export declare function hasActivePopover(): boolean
export declare function isInsideActivePopover(node: Node | null | undefined): boolean
export declare function resolvePortalTarget(triggerEl: Element | null): Element
export declare function openTopLayer(panelEl: HTMLElement | null): void
export declare function closeTopLayer(panelEl: HTMLElement | null): void
export declare function computePopoverStyle(
  triggerEl: Element | null,
  panelEl: HTMLElement | null,
  options?: PopoverPositionOptions,
): Record<string, string>

export declare function buildActivityHeatmapGrid(options?: {
  activeDates?: string[]
  endDate?: string
  weeks?: number
  monthNames?: string[] | null
}): ActivityHeatmapGrid
export declare function computeAutoHeatmapWeeks(options?: {
  containerWidth?: number
  compact?: boolean
  minWeeks?: number
  maxWeeks?: number
  fallbackWeeks?: number
}): number
export declare function formatElapsedDuration(seconds: number, localeCode?: string): string

export declare const GeUI: Plugin
export default GeUI
