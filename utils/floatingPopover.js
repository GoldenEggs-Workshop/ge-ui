// Shared positioning & top-layer lifecycle helper for Select, DatePicker, TimePicker,
// Popover, Tooltip, and DropdownMenu.
// Guarantees floating panels render above <dialog showModal()> and never clip inside overflow containers.

let activeClose = null
let activePanelGetter = null

export function closeActivePopover(except) {
  if (activeClose && activeClose !== except) {
    const fn = activeClose
    activeClose = null
    activePanelGetter = null
    fn()
  }
}

export function registerActivePopover(closeFn, getPanelEl = null) {
  closeActivePopover(closeFn)
  activeClose = closeFn
  activePanelGetter = typeof getPanelEl === 'function' ? getPanelEl : null
}

export function unregisterActivePopover(closeFn) {
  if (activeClose === closeFn) {
    activeClose = null
    activePanelGetter = null
  }
}

export function hasActivePopover() {
  return Boolean(activeClose)
}

export function isInsideActivePopover(node) {
  if (!node) return false
  const panel = activePanelGetter?.()
  if (panel && typeof panel.contains === 'function' && panel.contains(node)) return true
  if (typeof node.closest === 'function') {
    return Boolean(node.closest('.ge-popover, [popover]'))
  }
  return false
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

export function computePopoverStyle(
  triggerEl,
  panelEl,
  { matchTriggerWidth = true, minWidth = 140, gap = 6, placement = 'bottom', align = 'start' } = {},
) {
  if (!triggerEl || !panelEl) return {}
  const rect = triggerEl.getBoundingClientRect()
  const vw = window.innerWidth
  const vh = window.innerHeight
  const pad = 8

  const desiredMinW = Math.min(vw - pad * 2, Math.max(minWidth, matchTriggerWidth ? rect.width : minWidth))
  const measuredW = Math.max(panelEl.offsetWidth || 0, desiredMinW)
  const measuredH = panelEl.offsetHeight || 160

  let top = rect.bottom + gap
  let left = rect.left

  if (placement === 'top') {
    const spaceAbove = rect.top - pad
    const spaceBelow = vh - rect.bottom - pad
    if (spaceAbove >= measuredH || spaceAbove >= spaceBelow) {
      top = Math.max(pad, rect.top - measuredH - gap)
    } else {
      top = Math.max(pad, Math.min(rect.bottom + gap, vh - measuredH - pad))
    }
    if (align === 'center') left = rect.left + (rect.width - measuredW) / 2
    else if (align === 'end') left = rect.right - measuredW
  } else if (placement === 'left' || placement === 'right') {
    const preferRight = placement === 'right'
    const spaceRight = vw - rect.right - pad
    const spaceLeft = rect.left - pad
    if ((preferRight && (spaceRight >= measuredW || spaceRight >= spaceLeft)) || (!preferRight && spaceLeft < measuredW && spaceRight > spaceLeft)) {
      left = Math.min(vw - measuredW - pad, rect.right + gap)
    } else {
      left = Math.max(pad, rect.left - measuredW - gap)
    }
    top = rect.top + (rect.height - measuredH) / 2
    top = Math.max(pad, Math.min(top, vh - measuredH - pad))
  } else {
    const spaceBelow = vh - rect.bottom - pad
    const spaceAbove = rect.top - pad
    if (spaceBelow < measuredH && spaceAbove > spaceBelow) {
      top = Math.max(pad, rect.top - measuredH - gap)
    } else {
      top = Math.max(pad, Math.min(top, vh - measuredH - pad))
    }
    if (align === 'center') left = rect.left + (rect.width - measuredW) / 2
    else if (align === 'end') left = rect.right - measuredW
  }

  left = Math.max(pad, Math.min(left, vw - measuredW - pad))

  const style = {
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
    maxWidth: `${Math.round(vw - pad * 2)}px`,
  }
  if (desiredMinW > 0) style.minWidth = `${Math.round(desiredMinW)}px`
  return style
}
