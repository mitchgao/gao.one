import type { Save } from '../engine/save.ts'
import type { CharacterDefinition, Text } from '../engine/schema.ts'
const bindings = ['z', 'x', 'c', 'v']
const names: Record<string, Text> = {
  left: ['Left', '向左'],
  right: ['Right', '向右'],
  up: ['Climb or interact', '攀爬或互动'],
  down: ['Down', '向下'],
  jump: ['Jump', '跳跃'],
  use: ['Interact', '互动'],
  map: ['World map', '世界地图'],
  switch: ['Switch traveler', '切换旅人'],
  fullscreen: ['Fullscreen', '全屏'],
  exit: ['Exit fullscreen', '退出全屏'],
  touch: ['Touch controls', '触控按键'],
  auto: ['Auto', '自动'],
  on: ['On', '开启'],
  off: ['Off', '关闭'],
  fallback: [
    'Rotate your phone or add this site to your Home Screen for fullscreen play.',
    '请横屏游玩，或将本站添加到主屏幕后全屏打开。',
  ],
  version: ['Version', '版本'],
  reset: ['Reset local save', '清除本地存档'],
  confirm: [
    'Reset all local progress and settings?',
    '确定清除本机的进度和设置吗？',
  ],
}
const paths: Record<string, string> = {
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  up: 'M5 15l7-7 7 7',
  down: 'M5 9l7 7 7-7',
  jump: 'M4 14q1-9 12-9m-4-3 5 3-3 5M6 19h2m3 0h1',
  use: 'M4 4h16v12H10l-5 4v-4H4z M9 10h.1m3 0h.1m3 0h.1',
  map: 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15',
  switch: 'M4 9a8 8 0 0 1 14-2l2 2m0-5v5h-5M20 15a8 8 0 0 1-14 2l-2-2m0 5v-5h5',
  fullscreen: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  exit: 'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
  plane: 'M2 10l20-8-8 20-3-9zM11 13 22 2',
  kite: 'M12 2l7 6-7 9-7-9zM12 17q4 4-2 5M5 8h14M12 2v15',
  bloom: 'M12 10C5-3-1 11 7 13c-7 8 5 10 5 2 2 8 13 5 5-2 9-4 1-15-5-3z',
  spark: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
}
const svg = (name: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name] ?? paths.spark}"/></svg>`
export function gamepad(
  save: Save,
  write: () => void,
  reset: () => void,
  party: CharacterDefinition[],
  hint: (s: string) => void,
  version: string,
  actionName: (id: string) => string,
) {
  const get = (id: string) => document.getElementById(id)!
  const coarse = matchMedia('(pointer: coarse), (max-width: 800px)')
  const settings = save.settings
  let lang = 0
  const t = (id: string) => names[id][lang]
  const buttons = new Map<string, HTMLButtonElement>()
  function add(where: string, id: string) {
    const el = document.createElement('button')
    el.dataset.action = id
    get(where).append(el)
    buttons.set(id, el)
  }
  for (const k of ['left', 'right', 'up', 'down']) add('arrows', k)
  for (const k of ['use', 'jump']) add('actions', k)
  for (const k of ['map', 'switch', 'fullscreen']) add('tools', k)
  party.slice(0, bindings.length).forEach((_, i) => add('quick', 'skill' + i))
  function apply() {
    const enabled =
      settings.touch === 'on' || (settings.touch === 'auto' && coarse.matches)
    get('pad').hidden = !enabled && !document.fullscreenElement
    document.documentElement.classList.toggle(
      'touch',
      enabled || !!document.fullscreenElement,
    )
    for (const b of get('touch').querySelectorAll('button'))
      b.setAttribute('aria-pressed', String(b.value === settings.touch))
  }
  for (const b of get('touch').querySelectorAll('button'))
    b.onclick = () => {
      settings.touch = b.value as typeof settings.touch
      apply()
      write()
    }
  coarse.addEventListener('change', apply)
  get('reset').onclick = () => {
    if (confirm(t('confirm'))) {
      reset()
      location.reload()
    }
  }
  const [tag, sha] = version.split(' ')
  get('build').onclick = () => {
    get('build').textContent = t('version') + ' ' + version
  }
  function render(zh: boolean) {
    lang = Number(zh)
    for (const [id, b] of buttons) {
      const first = Math.max(
        0,
        party.findIndex((c) => c.id === save.selected),
      )
      const member = id.startsWith('skill')
        ? party[(first + Number(id.slice(5))) % party.length]
        : null
      const name =
        id === 'fullscreen' && document.fullscreenElement ? 'exit' : id
      b.innerHTML = svg(member?.action ?? name)
      const label = member
        ? member.name[lang] + ' · ' + actionName(member.action)
        : t(name)
      b.title = label
      b.setAttribute('aria-label', label)
      if (member)
        b.setAttribute('aria-pressed', String(save.selected === member.id))
    }
    get('build').textContent = t('version') + ' ' + tag
    get('build').title = tag + ' ' + sha
    for (const id of ['reset', 'map', 'touch'])
      get(id + 'Label').textContent = t(id)
    for (const b of get('touch').querySelectorAll('button'))
      b.textContent = t(b.value)
    apply()
  }
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
      try {
        screen.orientation?.unlock()
      } catch {}
    }
    render(!!lang)
    window.dispatchEvent(new Event('resize'))
  })
  async function fullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {})
      return
    }
    try {
      await document.documentElement.requestFullscreen()
    } catch {
      hint(t('fallback'))
      return
    }
    try {
      await (
        screen.orientation as ScreenOrientation & {
          lock: (s: string) => Promise<void>
        }
      ).lock('landscape')
    } catch {}
  }
  return { render, fullscreen }
}
