import { reactive } from 'vue'

export const confirmState = reactive({
  open: false,
  title: '',
  message: '',
  confirmText: '确认',
  cancelText: '取消',
  danger: false,
})

let resolver = null

export function confirmDialog(options) {
  const opts = typeof options === 'string' ? { message: options } : (options || {})
  if (resolver) {
    const prev = resolver
    resolver = null
    prev(false)
  }
  Object.assign(confirmState, {
    open: true,
    title: opts.title || '请确认',
    message: opts.message || '',
    confirmText: opts.confirmText || '确认',
    cancelText: opts.cancelText || '取消',
    danger: Boolean(opts.danger),
  })
  return new Promise((resolve) => {
    resolver = resolve
  })
}

export function settleConfirm(accepted) {
  confirmState.open = false
  const fn = resolver
  resolver = null
  if (fn) fn(Boolean(accepted))
}
