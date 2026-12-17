import { backdropClose } from './utils/backdropClose.js'

export { default as M3Select } from './components/M3Select.vue'
export { default as M3DatePicker } from './components/M3DatePicker.vue'
export { default as M3TimePicker } from './components/M3TimePicker.vue'
export { default as ConfirmDialog } from './components/ConfirmDialog.vue'
export { default as ToastStack } from './components/ToastStack.vue'
export { default as SideSheet } from './components/SideSheet.vue'
export { default as BrandLogo } from './components/BrandLogo.vue'
export { default as PlatformSwitcherDialog } from './components/PlatformSwitcherDialog.vue'
export { default as AppShell } from './components/AppShell.vue'
export { default as LoginScreen } from './components/LoginScreen.vue'
export { default as AccessDeniedScreen } from './components/AccessDeniedScreen.vue'
export { default as M3Dialog } from './components/M3Dialog.vue'
export { default as PageHeader } from './components/PageHeader.vue'
export { default as SegmentedTabs } from './components/SegmentedTabs.vue'
export { default as FilterChips } from './components/FilterChips.vue'
export { default as SearchInput } from './components/SearchInput.vue'
export { default as FilterBar } from './components/FilterBar.vue'
export { default as EmptyState } from './components/EmptyState.vue'
export { default as StatusBadge } from './components/StatusBadge.vue'
export { default as NotificationMenu } from './components/NotificationMenu.vue'
export { default as UserMenu } from './components/UserMenu.vue'
export { default as AnnotateControls } from './components/AnnotateControls.vue'
export { default as CommandPalette } from './components/CommandPalette.vue'
export { default as PageTransition } from './components/PageTransition.vue'
export { default as BootScreen } from './components/BootScreen.vue'
export { default as MemberRolesDialog } from './components/MemberRolesDialog.vue'
export { default as MemberTable } from './components/MemberTable.vue'
export { default as M3Switch } from './components/M3Switch.vue'
export { default as CollapsePanel } from './components/CollapsePanel.vue'
export { default as BackBar } from './components/BackBar.vue'
export { default as DetailHero } from './components/DetailHero.vue'
export { default as StageRail } from './components/StageRail.vue'
export { default as PriorityCard } from './components/PriorityCard.vue'
export { default as RepoChip } from './components/RepoChip.vue'
export { default as UnderlineTabs } from './components/UnderlineTabs.vue'
export { default as TwoColumnLayout } from './components/TwoColumnLayout.vue'
export { default as AsideCard } from './components/AsideCard.vue'
export { default as CompactMemberList } from './components/CompactMemberList.vue'
export { default as SettingsSection } from './components/SettingsSection.vue'
export { default as SettingsLayout } from './components/SettingsLayout.vue'
export { default as InlineBanner } from './components/InlineBanner.vue'
export { default as MetricStrip } from './components/MetricStrip.vue'
export { default as ConflictResolver } from './components/ConflictResolver.vue'
export { default as ProjectReportCard } from './components/ProjectReportCard.vue'
export { default as ProjectDailyPanel } from './components/ProjectDailyPanel.vue'

export { filterCommandItems, groupCommandItems } from './utils/commandPalette.js'
export { formatRelativeTime, useNotificationCenter } from './utils/notifications.js'
export { paginateItems, buildPageNumbers } from './utils/pagination.js'

export { useTheme, applyTheme } from './utils/theme.js'
export { readSharedPref, writeSharedPref } from './utils/prefs.js'
export { confirmDialog, promptDialog, confirmState, settleConfirm } from './utils/confirm.js'
export { toast, toasts, dismissToast, dismiss } from './utils/toast.js'
export { backdropClose } from './utils/backdropClose.js'
export { pushModal, activeModalCount, getFocusableElements, focusFirstInContainer } from './utils/modalStack.js'
export {
  setCachePrefix,
  setCacheScope,
  getCached,
  setCached,
  removeCached,
  clearViewCache,
} from './utils/viewCache.js'
export { connected, startRealtime, stopRealtime, subscribe, useLive } from './utils/realtime.js'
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
