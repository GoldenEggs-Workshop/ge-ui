import type { DefineComponent, Directive, Plugin, Ref } from 'vue'

export interface SelectOption<T extends string | number | boolean = string> {
  value: T
  label?: string
  sub?: string
  disabled?: boolean
}

export interface PlatformItem {
  key: string
  name: string
  desc?: string
  url?: string
  color?: string
  icon?: string
  logo?: 'grid' | 'pad' | 'egg' | 'oa' | 'indie' | 'rd' | 'mini'
  external?: boolean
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

export type ToastType = 'info' | 'success' | 'error'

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

export interface RealtimeConfig {
  url: string
  key: string
}

export interface LiveOptions {
  fallbackMs?: number
}

export interface PopoverPositionOptions {
  matchTriggerWidth?: boolean
  minWidth?: number
  gap?: number
}

export const M3Select: DefineComponent<{
  modelValue?: string | number | boolean
  options?: Array<SelectOption | string | number | boolean>
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  size?: 'md' | 'sm' | 'xs'
  inline?: boolean
  ariaLabel?: string
  searchable?: boolean | null
  id?: string
}>

export const M3DatePicker: DefineComponent<{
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
}>

export const M3TimePicker: DefineComponent<{
  modelValue?: string
  disabled?: boolean
  size?: 'md' | 'sm' | 'xs'
  placeholder?: string
  ariaLabel?: string
}>

export const ConfirmDialog: DefineComponent<{}>
export const ToastStack: DefineComponent<{}>

export const SideSheet: DefineComponent<{
  title?: string
  width?: string
}>

export const BrandLogo: DefineComponent<{
  size?: number | string
  variant?: 'grid' | 'pad' | 'egg' | 'oa' | 'indie' | 'rd' | 'mini'
  label?: string
}>

export const PlatformSwitcherDialog: DefineComponent<{
  platforms: PlatformItem[]
  current?: string
  title?: string
  subtitle?: string
  footnote?: string
  currentBadge?: string
  openInNewTab?: boolean
  accountItem?: PlatformItem | null
}>

export interface NotificationTabItem {
  key: string
  label: string
  count?: number
}

export interface NotificationEntry {
  key: string
  title: string
  body?: string
  timeLabel?: string
  unread?: boolean
  actionTag?: string
  sourceTag?: string
  sourceTone?: string
  external?: boolean
}

export interface ThemeOptions {
  storageKey?: string
  cookieName?: string
  cookieDomain?: string
}

export const AppShell: DefineComponent<{
  appName: string
  logo?: 'grid' | 'pad' | 'egg' | 'oa' | 'indie' | 'rd' | 'mini'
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
}>

export const LoginScreen: DefineComponent<{
  logo?: 'grid' | 'pad' | 'egg' | 'oa' | 'indie' | 'rd' | 'mini'
  title: string
  subtitle?: string
  actionLabel?: string
  actionHref?: string
  actionIcon?: string
  error?: string
}>

export const AccessDeniedScreen: DefineComponent<{
  logo?: 'grid' | 'pad' | 'egg' | 'oa' | 'indie' | 'rd' | 'mini'
  title?: string
  message?: string
  user?: ShellUser | null
  platforms?: PlatformItem[]
  accountUrl?: string
  accountLabel?: string
  showLogout?: boolean
}>

export const M3Dialog: DefineComponent<{
  title?: string
  width?: string
  closable?: boolean
  mobileSheet?: boolean
}>

export const PageHeader: DefineComponent<{
  title?: string
  subtitle?: string
  backLabel?: string
}>

export const SegmentedTabs: DefineComponent<{
  modelValue?: string | number
  items?: SegmentedTabItem[]
  label?: string
  size?: 'md' | 'sm'
  scrollable?: boolean
  ariaLabel?: string
}>

export const FilterChips: DefineComponent<{
  modelValue?: string | number | Array<string | number>
  items?: FilterChipItem[]
  multiple?: boolean
  scrollable?: boolean
  size?: 'md' | 'sm'
  ariaLabel?: string
}>

export const SearchInput: DefineComponent<{
  modelValue?: string
  placeholder?: string
  size?: 'sm' | 'md'
  width?: string
  ariaLabel?: string
  disabled?: boolean
}>

export const FilterBar: DefineComponent<{
  compact?: boolean
}>

export const EmptyState: DefineComponent<{
  icon?: string
  title?: string
  description?: string
  compact?: boolean
}>

export const StatusBadge: DefineComponent<{
  label?: string
  tone?: 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'accent'
  dot?: boolean
  size?: 'sm' | 'md'
}>

export const NotificationMenu: DefineComponent<{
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
}>

export const UserMenu: DefineComponent<{
  user: ShellUser
  accountUrl?: string
  accountLabel?: string
  accountExternal?: boolean
  appendReturnTo?: boolean
  items?: UserMenuItem[]
  showLogout?: boolean
  logoutLabel?: string
  compact?: boolean
}>

export const AnnotateControls: DefineComponent<{
  editing?: boolean
  hideLayers?: boolean
  persistentCount?: number
  peerCount?: number
  myCount?: number
  showClear?: boolean
  editTitle?: string
  doneTitle?: string
  shortcut?: boolean
  suppressed?: boolean
}>

export const PageTransition: DefineComponent<{}>

export const BootScreen: DefineComponent<{
  logo?: 'grid' | 'pad' | 'egg' | 'oa' | 'indie' | 'rd' | 'mini'
  label?: string
  size?: number
}>

export interface MemberRoleUser {
  id: string
  name?: string
  avatar?: string
  role: string
  isSuperAdmin?: boolean
  status?: string
  metaText?: string
}

export const MemberRolesDialog: DefineComponent<{
  title?: string
  description?: string
  users?: MemberRoleUser[]
  roleOptions?: Array<SelectOption | string>
  currentUserId?: string
  loading?: boolean
  savingId?: string
  width?: string
  searchPlaceholder?: string
}>

export const CollapsePanel: DefineComponent<{
  open?: boolean
}>

export interface DetailHeroStep {
  key?: string
  label: string
  title?: string
  selectable?: boolean
}

export interface UnderlineTabItem {
  value: string | number
  label: string
  icon?: string
  count?: string | number | null
  disabled?: boolean
}

export interface CompactMemberItem {
  id: string | number
  name: string
  avatar?: string
  tag?: string
  tagTone?: 'neutral' | 'accent' | 'success'
}

export const BackBar: DefineComponent<{
  label?: string
  href?: string
}>

export interface StageRailItem {
  key?: string | number
  step?: number
  label: string
  state?: 'done' | 'current' | 'future'
  selectable?: boolean
  title?: string
}

export const StageRail: DefineComponent<{
  items?: Array<string | StageRailItem>
  activeStep?: number
  activeKey?: string | number
  currentStep?: number
  dashedFuture?: boolean
  ariaLabel?: string
}>

export const PriorityCard: DefineComponent<{
  tone?: 'default' | 'alert' | 'info'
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
}>

export const DetailHero: DefineComponent<{
  title: string
  subtitle?: string
  icon?: string
  kicker?: string
  variant?: 'flat' | 'card'
  badgeLabel?: string
  badgeTone?: 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'accent'
  badgeDot?: boolean
  statusLabel?: string
  statusTone?: 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'accent'
  statusDot?: boolean
  steps?: Array<string | DetailHeroStep>
  currentStep?: number
  activeStep?: number
  interactiveSteps?: boolean
  progress?: number | null
  ariaLabel?: string
}>

export const RepoChip: DefineComponent<{
  slug?: string
  href?: string
  icon?: string
  branch?: string
  statusLabel?: string
  statusTone?: 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'accent'
  statusDot?: boolean
  metaText?: string
  extraCount?: number
  actionLabel?: string
  bindLabel?: string
  canBind?: boolean
}>

export const UnderlineTabs: DefineComponent<{
  modelValue?: string | number
  items?: UnderlineTabItem[]
  ariaLabel?: string
  hideIcons?: boolean
  variant?: 'default' | 'prominent'
}>

export const TwoColumnLayout: DefineComponent<{
  sidebarWidth?: string
  singleColumn?: boolean
  asideLabel?: string
}>

export const AsideCard: DefineComponent<{
  title: string
  count?: number | string | null
  actionLabel?: string
}>

export const CompactMemberList: DefineComponent<{
  items?: CompactMemberItem[]
  maxVisible?: number
  emptyText?: string
}>

export const SettingsSection: DefineComponent<{
  title: string
  description?: string
  danger?: boolean
}>

export interface NotificationSourceSpec {
  key: string
  label: string
  shortLabel?: string
  fullLabel?: string
  tone?: string
}

export interface NotificationCenterOptions {
  fetchList: () => Promise<{ items?: any[]; notifications?: any[]; unread?: number; unreadBySource?: Record<string, number> }>
  markOne?: (item: any) => Promise<void>
  markAll?: (source?: string) => Promise<void>
  sources?: NotificationSourceSpec[]
  sourceLabels?: Record<string, string>
  currentSource?: string
  defaultTab?: string
  allLabel?: string
  storageKey?: string
  enableDesktopPush?: boolean
  suppressInTabToast?: ((item: any) => boolean) | null
  onNavigate?: ((item: any) => void) | null
  onError?: ((err: unknown, fallbackMsg?: string) => void) | null
  onAuthError?: ((err: unknown) => void) | null
  isAuthError?: (err: unknown) => boolean
}

export declare function formatRelativeTime(iso: string | number | null | undefined, now?: number): string
export declare function useNotificationCenter(options?: NotificationCenterOptions): {
  items: Ref<any[]>
  unread: Ref<number>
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

export const CommandPalette: DefineComponent<{
  open?: boolean
  items?: CommandItem[]
  placeholder?: string
  emptyText?: string
  shortcut?: boolean
}>

export declare function filterCommandItems(items: CommandItem[], query: string, options?: { limit?: number }): CommandItem[]
export declare function groupCommandItems(items: CommandItem[]): Array<{ name: string; items: CommandItem[] }>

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

export declare function setCachePrefix(prefix: string): void
export declare function setCacheScope(userId: string): void
export declare function getCached<T = unknown>(key: string, maxAgeMs?: number): T | null
export declare function setCached(key: string, data: unknown): void
export declare function removeCached(key: string): void
export declare function clearViewCache(): void

export declare const connected: Ref<boolean>
export declare function startRealtime(config: RealtimeConfig | null | undefined): void
export declare function stopRealtime(): void
export declare function subscribe(topic: string, fn: () => void): () => void
export declare function useLive(topics: string[], refresh: () => void, options?: LiveOptions): void

export declare function closeActivePopover(except?: () => void): void
export declare function registerActivePopover(closeFn: () => void): void
export declare function unregisterActivePopover(closeFn: () => void): void
export declare function resolvePortalTarget(triggerEl: Element | null): Element
export declare function openTopLayer(panelEl: HTMLElement | null): void
export declare function closeTopLayer(panelEl: HTMLElement | null): void
export declare function computePopoverStyle(
  triggerEl: Element | null,
  panelEl: HTMLElement | null,
  options?: PopoverPositionOptions,
): Record<string, string>

export interface MemberTableColumn {
  key: string
  label: string
  width?: string
  align?: 'left' | 'right' | 'center'
}

export const M3Switch: DefineComponent<{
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
}>

export const MemberTable: DefineComponent<{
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
}>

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

export declare function pushModal(options?: {
  onEscape?: (() => void) | null
  lockScroll?: boolean
  container?: HTMLElement | (() => HTMLElement | null) | null
  restoreFocus?: boolean
}): () => void

export declare function activeModalCount(): number
export declare function getFocusableElements(container: HTMLElement | null | undefined): HTMLElement[]
export declare function focusFirstInContainer(container: HTMLElement | null | undefined): boolean
export declare function hasActivePopover(): boolean
export declare function isInsideActivePopover(node: Node | null | undefined): boolean

export interface SettingsLayoutSection {
  id: string
  label: string
  summary?: string
  dirty?: boolean
  conflict?: boolean
  danger?: boolean
}

export const SettingsLayout: DefineComponent<{
  sections: SettingsLayoutSection[]
  modelValue?: string
  mobileDetail?: boolean
  backLabel?: string
  navLabel?: string
  navWidth?: string
}>

export const InlineBanner: DefineComponent<{
  tone?: 'info' | 'success' | 'warning' | 'error'
  icon?: string
  title?: string
  description?: string
  compact?: boolean
  role?: string
}>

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

export const MetricStrip: DefineComponent<{
  items: MetricStripItem[]
  columns?: number
  compact?: boolean
  borderless?: boolean
}>

export interface ConflictItem {
  key: string
  label?: string
  serverValue: string
  draftValue: string
  mono?: boolean
}

export const ConflictResolver: DefineComponent<{
  title?: string
  items: ConflictItem[]
  serverLabel?: string
  draftLabel?: string
  acceptServerText?: string
  keepDraftText?: string
  mono?: boolean
}>

export const ProjectReportCard: DefineComponent<{
  report?: Record<string, any> | null
  rawProject?: Record<string, any> | null
  date?: string
  showProjectHeader?: boolean
  projectHref?: string
  canOpenProject?: boolean
  canEdit?: boolean
  modelReady?: boolean
  busy?: boolean
  loadVersions?: ((reportId: string) => Promise<any>) | null
}>

export const ProjectDailyPanel: DefineComponent<{
  reports?: Array<Record<string, any>>
  loading?: boolean
  canEdit?: boolean
  modelReady?: boolean
  busy?: boolean
  today?: string
  loadVersions?: ((reportId: string) => Promise<any>) | null
  initialVisible?: number
  title?: string
  subtitle?: string
}>

export declare const GeUI: Plugin
export default GeUI
