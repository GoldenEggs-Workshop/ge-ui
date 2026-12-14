import { reactive } from 'vue'

export const confirmState = reactive({
  open: false,
  mode: 'confirm',
  title: '',
  message: '',
  confirmText: '确认',
  cancelText: '取消',
  danger: false,
  inputValue: '',
  placeholder: '',
  multiline: false,
  required: false,
  maxLength: 500,
})

let resolver = null
let activeMode = 'confirm'

function cancelPending() {
  if (!resolver) return
  const prev = resolver
  const prevMode = activeMode
  resolver = null
  prev(prevMode === 'prompt' ? null : false)
}

export function confirmDialog(options) {
  const opts = typeof options === 'string' ? { message: options } : (options || {})
  cancelPending()
  activeMode = 'confirm'
  Object.assign(confirmState, {
    open: true,
    mode: 'confirm',
    title: opts.title || '请确认',
    message: opts.message || '',
    confirmText: opts.confirmText || '确认',
    cancelText: opts.cancelText || '取消',
    danger: Boolean(opts.danger),
    inputValue: '',
    placeholder: '',
    multiline: false,
    required: false,
    maxLength: 500,
  })
  return new Promise((resolve) => {
    resolver = resolve
  })
}

export function promptDialog(options, defaultValue = '') {
  const opts = typeof options === 'string' ? { message: options, defaultValue } : (options || {})
  cancelPending()
  activeMode = 'prompt'
  Object.assign(confirmState, {
    open: true,
    mode: 'prompt',
    title: opts.title || '请输入',
    message: opts.message || '',
    confirmText: opts.confirmText || '确定',
    cancelText: opts.cancelText || '取消',
    danger: Boolean(opts.danger),
    inputValue: String(opts.defaultValue ?? ''),
    placeholder: String(opts.placeholder ?? ''),
    multiline: Boolean(opts.multiline),
    required: Boolean(opts.required),
    maxLength: Number.isFinite(Number(opts.maxLength)) ? Math.max(1, Number(opts.maxLength)) : 500,
  })
  return new Promise((resolve) => {
    resolver = resolve
  })
}

export function settleConfirm(accepted) {
  if (accepted && activeMode === 'prompt' && confirmState.required && !String(confirmState.inputValue || '').trim()) {
    return
  }
  const result = activeMode === 'prompt'
    ? (accepted ? String(confirmState.inputValue ?? '') : null)
    : Boolean(accepted)
  confirmState.open = false
  const fn = resolver
  resolver = null
  if (fn) fn(result)
}
