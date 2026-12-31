export function pan(
  stage: HTMLElement,
  blocked: () => boolean,
  origin: () => number,
  move: (start: number, dx: number) => void,
  tap: (x: number, y: number) => void,
) {
  // Some touch browsers still synthesize a zoom on a second tap. Scene and
  // pad actions already use pointer events, so the native gesture can be
  // cancelled here without suppressing clicks on the house or cars.
  let lastTap = -Infinity
  stage.addEventListener(
    'touchend',
    (e) => {
      const target = e.target
      if (
        e.touches.length ||
        !(target instanceof Element) ||
        (target !== stage && !target.closest('#pad'))
      ) {
        lastTap = -Infinity
        return
      }
      if (e.cancelable && e.timeStamp - lastTap < 350) e.preventDefault()
      lastTap = e.timeStamp
    },
    { passive: false },
  )
  let drag: {
    id: number
    x: number
    y: number
    start: number
    active: boolean
  } | null = null
  stage.addEventListener('pointerdown', (e) => {
    if (blocked() || drag || e.target !== stage || e.button !== 0) return
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur()
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: origin(),
      active: false,
    }
    stage.setPointerCapture(e.pointerId)
  })
  stage.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x
    if (Math.abs(dx) > 6 || drag.active) {
      drag.active = true
      move(drag.start, dx)
    }
  })
  stage.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    if (!drag.active && Math.abs(e.clientY - drag.y) < 12)
      tap(e.clientX, e.clientY)
    drag = null
  })
  for (const type of ['pointercancel', 'lostpointercapture'] as const)
    stage.addEventListener(type, (e) => {
      if (drag?.id === e.pointerId) drag = null
    })
  window.addEventListener('blur', () => (drag = null))
  return {
    get dragging() {
      return !!drag
    },
  }
}
