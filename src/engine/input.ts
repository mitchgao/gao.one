export type Action =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'jump'
  | 'use'
  | 'switch'
  | 'menu'
  | 'map'
  | 'fullscreen'
  | `skill${number}`
  | `party${number}`
const keys: Record<string, Action> = {
  a: 'left',
  arrowleft: 'left',
  d: 'right',
  arrowright: 'right',
  arrowup: 'up',
  arrowdown: 'down',
  ' ': 'jump',
  alt: 'jump',
  f: 'use',
  e: 'use',
  tab: 'switch',
  escape: 'menu',
  m: 'map',
  z: 'skill0',
  x: 'skill1',
  c: 'skill2',
  v: 'skill3',
}
export function controls(
  root: HTMLElement,
  press: (a: Action) => void,
  blocked: () => boolean,
) {
  const held = new Map<string, Action>()
  function active(action: Action) {
    for (const a of held.values()) if (a === action) return true
    return false
  }
  function paint(a: Action) {
    root
      .querySelector(`[data-action="${a}"]`)
      ?.classList.toggle('held', active(a))
  }
  function down(id: string, a: Action) {
    if (held.has(id)) return
    held.set(id, a)
    paint(a)
    if (a !== 'fullscreen') press(a)
  }
  function up(id: string) {
    const a = held.get(id)
    held.delete(id)
    if (a) paint(a)
  }
  function reset() {
    for (const k of held.keys()) up(k)
  }
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || (e.altKey && e.key !== 'Alt') || blocked())
      return
    const key = e.key.toLowerCase()
    const a: Action | undefined = /^[1-9]$/.test(key)
      ? `party${Number(key) - 1}`
      : keys[key]
    if (!a || (key === 'escape' && document.fullscreenElement)) return
    // Leave native tab traversal available from focused controls and via Shift+Tab.
    if (key === 'tab' && (e.shiftKey || e.target !== document.body)) return
    if (
      key === ' ' &&
      e.target instanceof HTMLButtonElement &&
      !active('left') &&
      !active('right')
    )
      return
    e.preventDefault()
    if (!e.repeat) down(e.code || e.key, a)
  })
  window.addEventListener('keyup', (e) => up(e.code || e.key))
  root.addEventListener('pointerdown', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>(
      '[data-action]',
    )
    if (!button || e.button !== 0 || blocked()) return
    e.preventDefault()
    button.setPointerCapture(e.pointerId)
    down(String(e.pointerId), button.dataset.action as Action)
  })
  for (const name of [
    'pointerup',
    'lostpointercapture',
    'pointercancel',
  ] as const)
    root.addEventListener(name, (e) => {
      const id = String(e.pointerId)
      if (name === 'pointerup' && held.get(id) === 'fullscreen')
        press('fullscreen')
      up(id)
    })
  root.addEventListener('click', (e) => {
    // Keyboard / screen reader activation does not generate pointerdown.
    const button = (e.target as Element).closest<HTMLButtonElement>(
      '[data-action]',
    )
    if (button && !e.detail && !blocked())
      press(button.dataset.action as Action)
  })
  window.addEventListener('blur', reset)
  document.addEventListener('visibilitychange', reset)
  document.addEventListener(
    'beforetoggle',
    (e) => {
      if (e.target instanceof HTMLDialogElement) reset()
    },
    true,
  )
  return {
    reset,
    active,
    axis: () => Number(active('right')) - Number(active('left')),
    vertical: () => Number(active('up')) - Number(active('down')),
  }
}
