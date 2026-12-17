// Shared modal stack: reference-counted body scroll lock, LIFO top-most Escape handling,
// keyboard Tab focus trapping, and safe focus restoration.
// Defers Escape and Tab to native top-layer <dialog open> elements (such as ConfirmDialog)
// and defers Escape to active floating popovers (Select / DatePicker / TimePicker / Popover / DropdownMenu).

import { hasActivePopover, isInsideActivePopover } from './floatingPopover.js'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ')

const stack = []
let lockCount = 0
let savedOverflow = ''
let listenerAttached = false

function isElementVisible(el) {
  if (!el || el.hidden || el.disabled) return false
  if (typeof el.getAttribute === 'function' && el.getAttribute('aria-hidden') === 'true') return false
  if (typeof el.closest === 'function' && el.closest('[inert], [hidden], [aria-hidden="true"]')) return false
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && typeof el.nodeType === 'number') {
    try {
      const style = window.getComputedStyle(el)
      if (style && (style.display === 'none' || style.visibility === 'hidden')) return false
    } catch {
      // Ignore in non-browser mock environments
    }
  }
  if (typeof el.getClientRects === 'function') {
    const rects = el.getClientRects()
    if (rects && rects.length === 0 && el.offsetWidth === 0 && el.offsetHeight === 0) return false
  }
  return true
}

export function getFocusableElements(container) {
  if (!container || typeof container.querySelectorAll !== 'function') return []
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(isElementVisible)
}

export function focusFirstInContainer(container) {
  if (!container) return false
  const active = typeof document !== 'undefined' ? document.activeElement : null
  if (active && active !== container && typeof container.contains === 'function' && container.contains(active)) {
    return true
  }
  const preferred =
    typeof container.querySelector === 'function'
      ? container.querySelector('[autofocus]:not([disabled]), [data-autofocus]:not([disabled])')
      : null
  if (preferred && isElementVisible(preferred) && typeof preferred.focus === 'function') {
    preferred.focus({ preventScroll: true })
    return true
  }
  const body =
    typeof container.querySelector === 'function'
      ? container.querySelector('.ge-dlg-body, .ge-sheet-body, .ps-list')
      : null
  const bodyFocusables = body ? getFocusableElements(body) : []
  if (bodyFocusables.length && typeof bodyFocusables[0].focus === 'function') {
    bodyFocusables[0].focus({ preventScroll: true })
    return true
  }
  const all = getFocusableElements(container)
  if (all.length && typeof all[0].focus === 'function') {
    all[0].focus({ preventScroll: true })
    return true
  }
  if (typeof container.focus === 'function') {
    container.focus({ preventScroll: true })
    return true
  }
  return false
}

function restoreElementFocus(el) {
  if (!el || el.isConnected === false || typeof el.focus !== 'function') return false
  if (typeof document !== 'undefined' && el === document.body) return false
  try {
    el.focus({ preventScroll: true })
    return true
  } catch {
    return false
  }
}

function handleTabTrap(e, top) {
  if (typeof document !== 'undefined' && document.querySelector?.('dialog[open]')) return
  const container = top.getContainer?.()
  if (!container) return

  const active = typeof document !== 'undefined' ? document.activeElement : null
  if (hasActivePopover() && active && isInsideActivePopover(active)) return

  const focusables = getFocusableElements(container)
  if (!focusables.length) {
    e.preventDefault()
    container.focus?.({ preventScroll: true })
    return
  }

  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  const inside = Boolean(active && typeof container.contains === 'function' && container.contains(active))

  if (!inside) {
    e.preventDefault()
    ;(e.shiftKey ? last : first).focus?.({ preventScroll: true })
    return
  }
  if (e.shiftKey && (active === first || active === container)) {
    e.preventDefault()
    last.focus?.({ preventScroll: true })
    return
  }
  if (!e.shiftKey && active === last) {
    e.preventDefault()
    first.focus?.({ preventScroll: true })
  }
}

function onKeydown(e) {
  if (!stack.length) return
  const top = stack[stack.length - 1]
  if (!top) return

  if (e.key === 'Tab') {
    handleTabTrap(e, top)
    return
  }

  if (e.key !== 'Escape') return
  if (typeof document !== 'undefined' && document.querySelector?.('dialog[open]')) return
  if (hasActivePopover()) return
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

export function pushModal({
  onEscape = null,
  lockScroll = true,
  container = null,
  restoreFocus = true,
} = {}) {
  const getContainer =
    typeof container === 'function' ? container : container ? () => container : null
  const previousFocus =
    restoreFocus && typeof document !== 'undefined' ? document.activeElement || null : null
  const entry = {
    onEscape,
    lockScroll: Boolean(lockScroll),
    getContainer,
    restoreFocus: Boolean(restoreFocus),
    previousFocus,
    active: true,
  }
  stack.push(entry)
  attach()

  if (entry.lockScroll && typeof document !== 'undefined' && document.body?.style) {
    if (lockCount === 0) savedOverflow = document.body.style.overflow
    lockCount += 1
    document.body.style.overflow = 'hidden'
  }

  return function popModal() {
    if (!entry.active) return
    entry.active = false
    const idx = stack.indexOf(entry)
    const wasTop = idx === stack.length - 1
    if (idx >= 0) stack.splice(idx, 1)
    if (!stack.length) detach()

    if (entry.lockScroll && typeof document !== 'undefined' && document.body?.style) {
      lockCount = Math.max(0, lockCount - 1)
      if (lockCount === 0) document.body.style.overflow = savedOverflow
    }

    if (entry.restoreFocus && wasTop) {
      const nextTop = stack[stack.length - 1]
      if (nextTop) {
        const nextContainer = nextTop.getContainer?.()
        if (
          entry.previousFocus &&
          nextContainer &&
          typeof nextContainer.contains === 'function' &&
          nextContainer.contains(entry.previousFocus)
        ) {
          restoreElementFocus(entry.previousFocus)
        } else if (nextContainer) {
          focusFirstInContainer(nextContainer)
        }
      } else {
        restoreElementFocus(entry.previousFocus)
      }
    }
    entry.previousFocus = null
  }
}

export function activeModalCount() {
  return stack.length
}
