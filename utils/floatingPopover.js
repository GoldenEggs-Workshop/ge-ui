// Shared positioning & top-layer lifecycle helper for M3Select, M3DatePicker, and M3TimePicker.
// Guarantees floating panels render above <dialog showModal()> and never clip inside overflow containers.

let activeClose = null

export function closeActivePopover(except) {
  if (activeClose && activeClose !== except) {
    const fn = activeClose
    activeClose = null
    fn()
  }
}

export function registerActivePopover(closeFn) {
  closeActivePopover(closeFn)
  activeClose = closeFn
}

export function unregisterActivePopover(closeFn) {
  if (activeClose === closeFn) activeClose = null
}

export function resolvePortalTarget(triggerEl) {
  return triggerEl?.closest?.('dialog[open]') || document.body
}

export function openTopLayer(panelEl) {
  if (!panelEl) return
  try {
    if (typeof panelEl.showPopover === 'function' && !panelEl.matches(':popover-open')) {
      panelEl.showPopover()
    }
  } catch {
    // Fallback to fixed z-index positioning on browsers without Popover API.
  }
}

export function closeTopLayer(panelEl) {
  if (!panelEl) return
  try {
    if (typeof panelEl.hidePopover === 'function' && panelEl.matches(':popover-open')) {
      panelEl.hidePopover()
    }
  } catch {
    // Ignore if already hidden or disconnected.
  }
}

export function computePopoverStyle(triggerEl, panelEl, { matchTriggerWidth = true, minWidth = 140, gap = 6 } = {}) {
  if (!triggerEl || !panelEl) return {}
  const rect = triggerEl.getBoundingClientRect()
  const vw = window.innerWidth
  const vh = window.innerHeight
  const pad = 8

  const desiredMinW = Math.min(vw - pad * 2, Math.max(minWidth, matchTriggerWidth ? rect.width : minWidth))
  const measuredW = Math.max(panelEl.offsetWidth || 0, desiredMinW)
  const measuredH = panelEl.offsetHeight || 240

  const spaceBelow = vh - rect.bottom - pad
  const spaceAbove = rect.top - pad
  let top = rect.bottom + gap
  if (spaceBelow < measuredH && spaceAbove > spaceBelow) {
    top = Math.max(pad, rect.top - measuredH - gap)
  } else {
    top = Math.max(pad, Math.min(top, vh - measuredH - pad))
  }

  let left = rect.left
  if (left + measuredW > vw - pad) {
    left = Math.max(pad, rect.right - measuredW)
  }
  if (left + measuredW > vw - pad) {
    left = Math.max(pad, vw - measuredW - pad)
  }

  return {
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
    minWidth: `${Math.round(desiredMinW)}px`,
    maxWidth: `${Math.round(vw - pad * 2)}px`,
  }
}
