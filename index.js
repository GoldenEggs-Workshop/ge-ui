import { backdropClose } from './utils/backdropClose.js'

export { default as M3Select } from './components/M3Select.vue'
export { default as M3DatePicker } from './components/M3DatePicker.vue'
export { default as M3TimePicker } from './components/M3TimePicker.vue'
export { default as ConfirmDialog } from './components/ConfirmDialog.vue'
export { default as ToastStack } from './components/ToastStack.vue'
export { default as SideSheet } from './components/SideSheet.vue'
export { default as BrandLogo } from './components/BrandLogo.vue'
export { default as PlatformSwitcherDialog } from './components/PlatformSwitcherDialog.vue'

export { confirmDialog, promptDialog, confirmState, settleConfirm } from './utils/confirm.js'
export { toast, toasts, dismissToast, dismiss } from './utils/toast.js'
export { backdropClose } from './utils/backdropClose.js'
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
