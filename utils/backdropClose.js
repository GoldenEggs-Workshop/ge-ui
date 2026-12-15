// Prevent accidental backdrop close when dragging text selection from inside a modal onto its scrim.
// Only fires close when both pointerdown and pointerup occur directly on the backdrop element.
export const backdropClose = {
  mounted(el, { value }) {
    el._geBackdropClose = value
    let pointer = null
    let released = false
    const onDown = (event) => {
      pointer = event.target === el && event.button === 0 ? event.pointerId : null
      released = false
    }
    const onUp = (event) => {
      released = pointer === event.pointerId && event.target === el
      pointer = null
    }
    const onClick = (event) => {
      if (released && event.target === el) el._geBackdropClose?.()
      released = false
    }
    el._geBackdropHandlers = { onDown, onUp, onClick }
    el.addEventListener('pointerdown', onDown, true)
    el.addEventListener('pointerup', onUp, true)
    el.addEventListener('click', onClick)
  },
  updated(el, { value }) {
    el._geBackdropClose = value
  },
  beforeUnmount(el) {
    const h = el._geBackdropHandlers
    if (h) {
      el.removeEventListener('pointerdown', h.onDown, true)
      el.removeEventListener('pointerup', h.onUp, true)
      el.removeEventListener('click', h.onClick)
      delete el._geBackdropHandlers
    }
    delete el._geBackdropClose
  },
}
