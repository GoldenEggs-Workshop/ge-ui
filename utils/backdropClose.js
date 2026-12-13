// Prevent accidental backdrop close when dragging text selection from inside a modal onto its scrim.
// Only fires close when both pointerdown and pointerup occur directly on the backdrop element.
export const backdropClose = {
  mounted(el, { value: close }) {
    let pointer = null
    let released = false
    el.addEventListener('pointerdown', (event) => {
      pointer = event.target === el && event.button === 0 ? event.pointerId : null
      released = false
    }, true)
    el.addEventListener('pointerup', (event) => {
      released = pointer === event.pointerId && event.target === el
      pointer = null
    }, true)
    el.addEventListener('click', (event) => {
      if (released && event.target === el) close?.()
      released = false
    })
  },
}
