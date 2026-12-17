import { reactive } from 'vue'

let seq = 0
const timers = new Map()
export const toasts = reactive([])

const VALID_TYPES = new Set(['info', 'success', 'warning', 'error'])

export function dismissToast(id) {
  const timer = timers.get(id)
  if (timer) {
    clearTimeout(timer)
    timers.delete(id)
  }
  const idx = toasts.findIndex((t) => t.id === id)
  if (idx >= 0) toasts.splice(idx, 1)
}

export const dismiss = dismissToast

export function toast(message, typeOrOptions = 'info', duration = 3200) {
  const opts = typeof typeOrOptions === 'object' && typeOrOptions !== null
    ? typeOrOptions
    : { type: typeOrOptions, duration }
  const type = VALID_TYPES.has(opts.type) ? opts.type : 'info'
  const ttl = opts.duration ?? duration
  const id = ++seq
  toasts.push({
    id,
    message: String(message ?? ''),
    type,
    action: opts.action || null,
  })
  if (ttl > 0) {
    const timer = setTimeout(() => dismissToast(id), ttl)
    timers.set(id, timer)
  }
  return id
}
