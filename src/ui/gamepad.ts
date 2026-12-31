import type { Save } from '../engine/save.ts'
import type { Text } from '../engine/schema.ts'
const names: Record<string, Text> = {
  left: ['Left', '向左'],
  right: ['Right', '向右'],
  up: ['Climb or interact', '攀爬或互动'],
  down: ['Down', '向下'],
  jump: ['Jump', '跳跃'],
  map: ['World map', '世界地图'],
  touch: ['Touch controls', '触控按键'],
  auto: ['Auto', '自动'],
  on: ['On', '开启'],
  off: ['Off', '关闭'],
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
  jump: 'M5 12l7-7 7 7M12 5v14',
}
const svg = (name: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`
export function gamepad(
  save: Save,
  write: () => void,
  reset: () => void,
  version: string,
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
  add('actions', 'jump')
  function apply() {
    const enabled =
      settings.touch === 'on' || (settings.touch === 'auto' && coarse.matches)
    get('pad').hidden = !enabled
    document.documentElement.classList.toggle('touch', enabled)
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
      b.innerHTML = svg(id)
      if (id === 'jump') b.append(t(id))
      b.title = t(id)
      b.setAttribute('aria-label', t(id))
    }
    get('build').textContent = t('version') + ' ' + tag
    get('build').title = tag + ' ' + sha
    for (const id of ['reset', 'map', 'touch'])
      get(id + 'Label').textContent = t(id)
    for (const b of get('touch').querySelectorAll('button'))
      b.textContent = t(b.value)
    apply()
  }
  return { render }
}
