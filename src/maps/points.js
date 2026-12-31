import { cottage, rooms, mechanisms as geometry, stops } from './hudson.ts'
import { magic } from '../effects.js'
export function points(layer, still, changed, find, actions) {
  const active = new Set()
  const houseActions = { ...geometry }
  rooms.forEach(({ x, y }, i) => {
    houseActions['window' + i] = [cottage + x, y - 87, 64]
  })
  function add(id, x, y, size) {
    const button = document.createElement('button')
    button.id = id
    button.className = 'secret'
    button.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`
    layer.append(button)
    return button
  }
  const mechanisms = Object.entries(houseActions).map(([key, args]) => {
    const button = add(key, ...args)
    button.onclick = () => {
      document.querySelector('#hint').classList.remove('on')
      if (key.startsWith('window')) actions.window(Number(key.slice(6)))
      else actions[key]()
      if (still() && (key === 'scope' || key === 'chimney'))
        setTimeout(() => {
          actions[key](true)
          changed()
        }, 3500)
      changed()
    }
    return button
  })
  const secrets = Object.entries(stops).map(([key, { x, y, size }]) => {
    const button = add(key, x, y, size)
    button.setAttribute('aria-pressed', 'false')
    button.onclick = () => {
      if (active.has(key)) active.delete(key)
      else active.add(key)
      button.setAttribute('aria-pressed', active.has(key))
      changed()
      magic('spark', button, still())
      find(key)
    }
    return button
  })
  return { mechanisms, secrets, active, houseActions }
}

export function nearestInteraction(candidates, x, scale) {
  let nearest,
    distance = 180 * scale
  for (const el of candidates) {
    if (el.inert) continue
    const box = el.getBoundingClientRect()
    const gap = Math.abs(box.x + box.width / 2 - x)
    if (box.width && gap < distance) {
      nearest = el
      distance = gap
    }
  }
  nearest?.click()
}
