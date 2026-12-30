import { backdropClose } from './utils/backdropClose.js'

// Core Base Primitives
export { default as Avatar } from './components/Avatar.vue'
export { default as BrandLogo } from './components/BrandLogo.vue'
export { default as Button } from './components/Button.vue'
export { default as Checkbox } from './components/Checkbox.vue'
export { default as ConfigProvider } from './components/ConfigProvider.vue'
export { default as FormField } from './components/FormField.vue'
export { default as Input } from './components/Input.vue'
export { default as Skeleton } from './components/Skeleton.vue'
export { default as StatusBadge } from './components/StatusBadge.vue'
export { default as Switch } from './components/Switch.vue'
export { default as Textarea } from './components/Textarea.vue'

// Form Pickers & Filter Controls
export { default as DatePicker } from './components/DatePicker.vue'
export { default as FilterBar } from './components/FilterBar.vue'
export { default as FilterChips } from './components/FilterChips.vue'
export { default as SearchInput } from './components/SearchInput.vue'
export { default as Select } from './components/Select.vue'
export { default as TimePicker } from './components/TimePicker.vue'

// Navigation & Layout
export { default as AppShell } from './components/AppShell.vue'
export { default as BackBar } from './components/BackBar.vue'
export { default as BootScreen } from './components/BootScreen.vue'
export { default as CollapsePanel } from './components/CollapsePanel.vue'
export { default as PageHeader } from './components/PageHeader.vue'
export { default as PageTransition } from './components/PageTransition.vue'
export { default as SegmentedTabs } from './components/SegmentedTabs.vue'
export { default as SettingsLayout } from './components/SettingsLayout.vue'
export { default as TwoColumnLayout } from './components/TwoColumnLayout.vue'
export { default as UnderlineTabs } from './components/UnderlineTabs.vue'

// Overlays, Menus & Feedback
export { default as CommandPalette } from './components/CommandPalette.vue'
export { default as ConfirmDialog } from './components/ConfirmDialog.vue'
export { default as ConflictResolver } from './components/ConflictResolver.vue'
export { default as Dialog } from './components/Dialog.vue'
export { default as DropdownMenu } from './components/DropdownMenu.vue'
export { default as InlineBanner } from './components/InlineBanner.vue'
export { default as PlatformSwitcherDialog } from './components/PlatformSwitcherDialog.vue'
export { default as Popover } from './components/Popover.vue'
export { default as SideSheet } from './components/SideSheet.vue'
export { default as ToastStack } from './components/ToastStack.vue'
export { default as Tooltip } from './components/Tooltip.vue'

// Data, Members, Workflows & Digests
export { default as ActivityHeatmap } from './components/ActivityHeatmap.vue'
export { default as CompactMemberList } from './components/CompactMemberList.vue'
export { default as ContextNotesCard } from './components/ContextNotesCard.vue'
export { default as DataTable } from './components/DataTable.vue'
export { default as DetailHero } from './components/DetailHero.vue'
export { default as DigestCard } from './components/DigestCard.vue'
export { default as DigestPanel } from './components/DigestPanel.vue'
export { default as EmptyState } from './components/EmptyState.vue'
export { default as MemberTable } from './components/MemberTable.vue'
export { default as MetricStrip } from './components/MetricStrip.vue'
export { default as Pagination } from './components/Pagination.vue'
export { default as PriorityCard } from './components/PriorityCard.vue'
export { default as StageRail } from './components/StageRail.vue'

// Auth, Account & Notifications
export { default as AccessDeniedScreen } from './components/AccessDeniedScreen.vue'
export { default as LoginScreen } from './components/LoginScreen.vue'
export { default as NotificationMenu } from './components/NotificationMenu.vue'
export { default as UserMenu } from './components/UserMenu.vue'

// Client Utilities & Composables
export { LOCALE_KEY, zhCN, enUS, resolveLocale, provideLocale, useLocale } from './utils/locale.js'
export { useTheme, applyTheme } from './utils/theme.js'
export { readSharedPref, writeSharedPref } from './utils/prefs.js'
export { confirmDialog, promptDialog, confirmState, settleConfirm } from './utils/confirm.js'
export { toast, toasts, dismissToast, dismiss } from './utils/toast.js'
export { backdropClose } from './utils/backdropClose.js'
export { pushModal, activeModalCount, getFocusableElements, focusFirstInContainer } from './utils/modalStack.js'
export { filterCommandItems, groupCommandItems } from './utils/commandPalette.js'
export { formatRelativeTime, useNotificationCenter } from './utils/notifications.js'
export { buildActivityHeatmapGrid, computeAutoHeatmapWeeks, formatElapsedDuration } from './utils/activityHeatmap.js'
export { paginateItems, buildPageNumbers } from './utils/pagination.js'
export { sanitizeHref } from './utils/url.js'
export {
  setCachePrefix,
  setCacheScope,
  getCached,
  setCached,
  removeCached,
  clearViewCache,
} from './utils/viewCache.js'
export {
  closeActivePopover,
  registerActivePopover,
  unregisterActivePopover,
  hasActivePopover,
  isInsideActivePopover,
  resolvePortalTarget,
  openTopLayer,
  closeTopLayer,
  computePopoverStyle,
} from './utils/floatingPopover.js'

export const GeUI = {
  install(app) {
    app.directive('backdrop-close', backdropClose)
  },
}

export default GeUI
