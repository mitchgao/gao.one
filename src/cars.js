import modelX from './model-x.svg?raw'
import juniper from './juniper.svg?raw'

// The outer panel is drawn in its own coordinate system with the hinge at
// (0,0). Render the painted skin and the dark interior on opposite sides.
const wing = `
  <path class="hinge" fill="#1b2330" stroke="#121823" stroke-width="5"/>
  <path class="rail" fill="none" stroke="#b3b8c1" stroke-width="5"/>
  <g class="panel">
    <path d="M0 0Q64 13 145 110L134 172Q98 209 91 289L15 319L11 147Z"
      fill="url(#side)" stroke="#515968" stroke-width="3"/>
    <path d="M4 5Q74 30 140 113L15 143Z" fill="url(#glass)" stroke="#1a212d" stroke-width="5"/>
    <path d="M15 25L70 70L25 125Z" fill="#7f99ac" opacity=".5"/>
    <path d="M14 154L137 130L129 147Z" fill="#f5f3ea"/>
    <path d="M18 310L92 280L103 241Z" fill="#e3d5c3"/>
    <path d="M71 171L107 166" stroke="#323c4b" stroke-width="8"/>
    <g class="liner">
      <path d="M6 4Q78 31 144 108L133 176Q99 245 93 290L17 320Q-8 261 0 152Z" fill="#262837" stroke="#111722" stroke-width="5"/>
      <path d="M15 18L32 132L116 109Q74 47 15 18Z" fill="#3e4757"/>
      <path d="M29 165L122 149L87 263L39 286Z" fill="#151924"/>
      <path d="M4 5Q-11 119 14 312" stroke="#090e19" fill="none" stroke-width="15"/>
      <path d="M3 6Q-10 120 12 306" stroke="#c3d1dd" fill="none" stroke-width="4"/>
      <path d="M15 64Q28 166 43 294L24 309Q8 174 15 64" fill="#10141c"/>
      <path d="M111 120L121 161L89 267" fill="none" stroke="#5c6272" stroke-width="4"/>
      <path d="M9 58L15 105" stroke="#fff0c9" stroke-width="5"/>
      <path d="M30 181L81 171" stroke="#999eab" stroke-width="6"/>
    </g>
  </g>`

export const cars = `
  <button class="car x" type="button" aria-pressed="false">${modelX}</button>
  <button class="car y" type="button">${juniper}</button>`

// The body and tyres never move. Project two linked panels on each side
// of the roof, keeping the long panel attached to the end of the short one.
function hinge(group, side) {
  group.innerHTML = wing
  const roof = group.querySelector('.hinge')
  const rail = group.querySelector('.rail')
  const panel = group.querySelector('.panel')
  const liner = group.querySelector('.liner')
  const base = side > 0 ? 670 : 610
  return (open) => {
    const angle = (open * Math.PI) / 2
    const rise = Math.sin(angle)
    const x = base + side * (75 - 39 * rise)
    const y = 46 - 172 * rise
    const depth = 40 + rise * 35
    roof.setAttribute(
      'd',
      `M${base} 24 L${x} ${y} l${side * depth} 14 L${base + side * 39} 34 Z`,
    )
    rail.setAttribute(
      'd',
      `M${base + side * 4} 22 L${x} ${y} l${side * depth} 14`,
    )
    const swing = Math.pow(open, 1.3) * 1.43
    const cos = Math.cos(swing),
      sin = Math.sin(swing)
    const s = 1 - 0.46 * rise
    panel.setAttribute(
      'transform',
      `matrix(${side * s * cos} ${-s * sin} ${side * sin} ${cos} ${x} ${y})`,
    )
    liner.style.opacity = Math.min(1, open * 2.2)
  }
}

export function setupCars(root, isStill) {
  const x = root.querySelector('.x')
  const y = root.querySelector('.y')
  const near = hinge(x.querySelector('#near'), 1)
  const far = hinge(x.querySelector('#far'), -1)
  const cabin = x.querySelector('#cabin')
  let amount,
    frame,
    destination = false,
    flashTimer
  function paint(value) {
    amount = value
    near(value)
    far(value)
    cabin.style.opacity = Math.min(1, value * 10)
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
  return { toggle, flash }
}
