// Shared modal stack: reference-counted body scroll lock + LIFO top-most Escape handling.
// Defers Escape to native top-layer <dialog open> elements (such as ConfirmDialog).

const stack = []
let lockCount = 0
let savedOverflow = ''
let listenerAttached = false

function onKeydown(e) {
  if (e.key !== 'Escape' || !stack.length) return
  if (typeof document !== 'undefined' && document.querySelector('dialog[open]')) return
  const top = stack[stack.length - 1]
  if (!top) return
  e.preventDefault()
  e.stopPropagation()
  top.onEscape?.()
}

function attach() {
  if (listenerAttached || typeof window === 'undefined') return
  window.addEventListener('keydown', onKeydown)
  listenerAttached = true
}

function detach() {
  if (!listenerAttached || typeof window === 'undefined') return
  window.removeEventListener('keydown', onKeydown)
  listenerAttached = false
}

export function pushModal({ onEscape = null, lockScroll = true } = {}) {
  const entry = { onEscape, lockScroll: Boolean(lockScroll), active: true }
  stack.push(entry)
  attach()

  if (entry.lockScroll && typeof document !== 'undefined') {
    if (lockCount === 0) savedOverflow = document.body.style.overflow
    lockCount += 1
    document.body.style.overflow = 'hidden'
  }

  return function popModal() {
    if (!entry.active) return
    entry.active = false
    const idx = stack.indexOf(entry)
    if (idx >= 0) stack.splice(idx, 1)
    if (!stack.length) detach()

    if (entry.lockScroll && typeof document !== 'undefined') {
      lockCount = Math.max(0, lockCount - 1)
      if (lockCount === 0) document.body.style.overflow = savedOverflow
    }
  }
}

export function activeModalCount() {
  return stack.length
}
