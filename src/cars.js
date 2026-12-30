import { vehicle } from './vehicles.js'
export const cars = `
  <button class="car y" type="button">${vehicle('y')}</button>
  <button class="car x" type="button" aria-pressed="false">${vehicle('x')}</button>`

// A short roof panel lifts the upper pivot. The long edge follows it
// outwards while the other axis stays aligned with the length of the car.
function hinge(group, side) {
  const near = side === 1
  const door = group.ownerSVGElement.querySelector('#outerDoor').cloneNode(true)
  door.removeAttribute('id')
  const part = (color, width) => {
    const path = document.createElementNS(group.namespaceURI, 'path')
    path.setAttribute('fill', color)
    path.setAttribute('stroke', '#161d29')
    path.setAttribute('stroke-width', width)
    group.append(path)
    return path
  }
  const roof = part('#242c3a', 5)
  const glass = part('url(#xGlass)', 4)
  group.append(door)
  const panel = door.querySelector('.panel')
  const liner = door.querySelector('.liner')
  const edge = door.querySelector('.edge')
  const trim = door.querySelector('.trim')
  const pivot = door.querySelector('.pivot')
  const base = near ? 729 : 655
  const depth = near ? 93 : 77
  return (open) => {
    group.style.visibility = open ? 'visible' : 'hidden'
    const lift = Math.sin((open * Math.PI) / 2)
    const x = base + side * (93 - 73 * lift)
    const y = 177 - (near ? 136 : 111) * lift
    const span = depth * (1 + lift * 0.18)
    const slope = near ? 18 : 9
    roof.setAttribute(
      'd',
      `M${base} 177L${x} ${y}l${span} ${slope}L${base + depth} 184Z`,
    )
    glass.setAttribute(
      'd',
      `M${base + 13} 162L${x + 14} ${y + 19}l${span - 30} ${slope}L${base + depth - 14} 169Z`,
    )
    // The roof link is edge-on at rest.
    roof.style.opacity = glass.style.opacity = Math.min(1, lift * 4)
    const swing = (open ** 1.5 * Math.PI) / 2
    const reach = Math.sin(swing)
    const a = near ? 1 - 0.17 * reach : 0.65
    const b = (near ? 0.16 : 0.11) * reach
    const c = side * reach * (near ? 0.91 : 0.72)
    const d = Math.cos(swing) - 0.018 * reach
    panel.setAttribute('transform', `matrix(${a} ${b} ${c} ${d} ${x} ${y})`)
    liner.style.opacity = Math.min(1, 1.7 * open)
    // Paint the thickness of the curved edge even when the panel is edge-on.
    const tipX = 287 * c + 13 * a
    const tipY = 287 * d + 13 * b
    const rim = `M${x} ${y}q${tipX * 0.45} ${tipY * 0.5 - 49 * reach} ${tipX} ${tipY}`
    edge.setAttribute(
      'd',
      `${rim}l${side * 6 * reach} ${7 * reach}q${-tipX * 0.36} ${-tipY * 0.5 + 23 * reach} ${-tipX - side * 6 * reach} ${-tipY + 8 * reach}Z`,
    )
    trim.setAttribute('d', rim)
    trim.setAttribute('transform', `translate(0 ${4 * reach})`)
    pivot.setAttribute('cx', x)
    pivot.setAttribute('cy', y + 6)
    edge.style.opacity =
      trim.style.opacity =
      pivot.style.opacity =
        Math.min(1, 2 * reach)
  }
}

export function setupCars(root, isStill) {
  const x = root.querySelector('.x')
  const y = root.querySelector('.y')
  const near = hinge(x.querySelector('#near'), 1)
  const far = hinge(x.querySelector('#far'), -1)
  const cabin = x.querySelector('#cabin')
  const lights = x.querySelector('#xLights')
  let amount,
    frame,
    destination = false,
    flashTimer
  function paint(value) {
    amount = value
    near(value)
    far(value)
    cabin.style.opacity = Math.min(1, value * 10)
    lights.style.opacity = Math.min(1, value * 3)
  }
  paint(0)
  function toggle() {
    cancelAnimationFrame(frame)
    destination = !destination
    x.setAttribute('aria-pressed', destination)
    const start = performance.now(),
      from = amount,
      to = Number(destination)
    const duration = Math.max(240, 1200 * Math.abs(from - to))
    function tick(now) {
      const t = isStill()
        ? 1
        : Math.min(1, Math.max(0, (now - start) / duration))
      paint(from + (to - from) * (0.5 - 0.5 * Math.cos(Math.PI * t)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    tick(start)
  }
  function flash() {
    clearTimeout(flashTimer)
    y.classList.remove('flashing')
    // Flush the prior pulse so each tap restarts the pair of light sweeps.
    void y.offsetWidth
    y.classList.add('flashing')
    flashTimer = setTimeout(
      () => y.classList.remove('flashing'),
      isStill() ? 850 : 1250,
    )
  }
  x.onclick = toggle
  y.onclick = flash
  return {
    close() {
      if (destination) toggle()
    },
    get closed() {
      return amount === 0
    },
  }
}
