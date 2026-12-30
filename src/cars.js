// Painted in a common perspective so lights and reflections stay registered
// whether the camera is across the meadow or up close on the driveway.
function wheel(x, y, size) {
  const spokes = Array.from(
    { length: 7 },
    (_, i) =>
      `<path transform="rotate(${(i * 360) / 7})" d="M-5 -7 L-13 -34 Q-5 -39 9 -35 L6 -10Z" fill="#4d4e5d" stroke="#767482"/>`,
  ).join('')
  return `<g transform="translate(${x} ${y}) scale(${size * 0.7} ${size}) skewX(-5)">
    <circle r="55" fill="#1c1d29"/><circle r="47" fill="#383947" stroke="#514f57" stroke-width="4"/>
    <circle r="39" fill="#101425" stroke="#888b98" stroke-width="3"/>${spokes}
    <circle r="8" fill="#474959"/></g>`
}

function modelX() {
  const fascia = `
    <path d="M9 122Q17 121 31 132Q76 122 126 131L108 139L37 136Z" fill="#1f2939"/>
    <path d="M120 132Q142 115 189 111Q178 139 145 138Z" fill="#2b354a" stroke="#657185" stroke-width="3"/>
    <path class="led" d="M130 131Q143 120 180 115Q161 119 156 126L143 132L170 128Q153 138 130 131M9 126L25 132L10 130Z" fill="#fff"/>
    <path d="M69 130L87 129L80 134L78 144L75 134Z" fill="white"/>
    <path d="M9 167Q100 178 192 152L182 184L128 196L6 190Z" fill="#8b97ab"/>
    <path d="M25 178L113 180L130 198L12 194ZM147 177L184 164L178 188L168 179Z" fill="#222a38"/>
    <path d="M149 171L183 162" stroke="#fff4dc" stroke-width="3"/>`
  return `<svg class="car x" viewBox="0 0 460 248" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="paint-x" x2=".2" y2="1">
        <stop stop-color="#fffaeb"/><stop offset=".34" stop-color="#c6d7ee"/>
        <stop offset=".53" stop-color="#f1f4ff"/><stop offset=".61" stop-color="#b8c4d2"/>
        <stop offset=".89" stop-color="#d3c8bd"/><stop offset="1" stop-color="#6a778a"/>
      </linearGradient>
    </defs>
    ${wing('far')}
    <path d="M16 206Q7 225 240 231L445 191Q470 183 442 171L160 172Z" fill="#443949" opacity=".75"/>
    <path d="M22 183L447 142L421 192L245 223L35 210Z" fill="#171d29"/>
    <ellipse cx="62" cy="183" rx="29" ry="40" fill="#24232e"/>
    <path stroke="#343344" stroke-width="3" fill="url(#paint-x)" d="M5 195Q0 187 8 171L7 144Q9 122 24 113Q53 94 134 83Q220 4 292 5Q362 1 431 75L443 79L452 111L453 163L439 178Q440 110 405 119Q377 121 371 188L273 211Q281 129 242 127Q203 125 196 212L19 204Z"/>
    <path d="M9 176L15 144L58 150L123 151L151 165L84 163L14 157Z" fill="#a1aab6"/>
    <path d="M26 113Q83 90 135 84L239 80Q195 87 119 117L12 120Z" fill="#c5d1e6"/>
    <path d="M19 117L131 87L215 83L126 101L45 116Z" fill="#fff3de"/>
    <path d="M196 206Q204 121 245 124Q281 125 275 209L371 189Q375 114 408 116Q438 115 438 178" stroke="#414451" stroke-width="8" fill="none"/>
    <path d="M247 83L411 76Q370 30 339 22Q291 4 247 83ZM137 83Q223 3 302 10Q274 13 237 79Z" stroke="#363845" stroke-width="3" fill="#233246"/>
    <path fill="#446180" d="M153 78Q226 14 283 14L244 26L197 76ZM242 71L234 76L209 76L265 27ZM285 74L326 23L350 31L311 76Z"/>
    <path d="M172 71L211 42L203 53L183 70ZM269 29L231 74L226 74Z" fill="#8da8c3"/>
    <path d="M334 21L343 76" stroke="#172233" stroke-width="10"/>
    <path d="M251 69Q285 1 334 17L298 18Z" fill="#fff7dd"/>
    <path d="M281 180L367 161L374 136Z" fill="#fcedd4"/>
    <path d="M267 88L413 80L396 91L302 104Z" fill="#fdfdfd"/>
    <path d="M287 82L278 106L288 191L366 172M338 81L341 115L336 177M409 78L383 119L375 146" fill="none" stroke="#667182" stroke-width="1.5"/>
    <path d="M326 105L306 107M389 97L373 99" stroke="#354053" stroke-width="4"/>
    <path d="M248 80L255 65Q284 55 291 79L256 81L273 88L263 94Z" fill="#d2deeb" stroke="#313441" stroke-width="3"/>
    <path d="M431 78L445 86L449 100L435 94Z" fill="#983728"/>
    ${fascia}
    <path d="M129 133Q166 143 180 117L186 116Q172 146 129 133M22 197L143 202L173 196" fill="#f6f8fc"/>
    <path d="M249 79L240 80Q248 39 294 20Q265 42 249 79" fill="#fff9ea"/>
    <path d="M154 74L193 55L202 56L235 45L214 62L201 58Z" fill="#829595" opacity=".6"/>
    <g id="cabin">
      <path d="M334 14Q366 16 402 58L394 108Q376 124 368 175L335 181Q346 98 334 14" fill="#161b26" stroke="#505661" stroke-width="4"/>
      <path d="M345 70L345 28L383 56L390 70Z" fill="#39414f"/>
      <path d="M345 117L358 116L369 77Q371 61 385 65L383 77L372 122L349 132Z" fill="#525866"/>
      <path d="M340 162L366 159L366 135L344 143Z" fill="#373340"/>
      <path d="M342 172L366 168" stroke="#b4ada7" stroke-width="4"/>
    </g>
    ${wing('near')}
    <path d="M6 195L199 203L196 213L57 210Z" fill="#323443"/>
    ${wheel(239, 184, 1.04)}${wheel(408, 162, 0.83)}
  </svg>`
}

import juniper from './juniper.svg?raw'
export const cars = modelX() + juniper

function wing(side) {
  return `<g id="${side}">
    <path class="roof" fill="#222735" stroke="#111824" stroke-width="3"/>
    <path class="trim" stroke="#d6e2e9" stroke-width="4" fill="none"/>
    <g class="panel">
      <path d="M0 0Q33 0 59 31L54 89L26 155L0 162Q8 80 0 0" fill="url(#paint-x)" stroke="#292e3d" stroke-width="4"/>
      <path d="M3 3Q33 10 56 34L54 61L6 63Z" fill="#182230"/>
      <path d="M10 12L33 22L11 51Z" fill="#5a7381"/>
      <path d="M31 83L50 82" stroke="#343845" stroke-width="4"/>
      <g class="lining">
        <path d="M1 0L-9 3Q-22 73-5 159L26 155L55 98L54 61L3 65Z" fill="#282c36" stroke="#171d2b" stroke-width="3"/>
        <path d="M1 3Q-10 70 2 152" stroke="#c5ceda" stroke-width="4" fill="none"/>
        <path d="M-6 8Q-21 80-5 137" stroke="#455064" stroke-width="5" fill="none"/>
        <path d="M15 70L43 67L34 108L17 130Z" fill="#151921"/>
        <path d="M41 72L37 92" stroke="#c2c7cb" stroke-width="3"/>
      </g>
    </g>
  </g>`
}

// Two hinges per door. The centre joint first rises from the roof,
// then the outer panel swings out. Mirror the motion on the far side.
export function falconDoors(root) {
  const cabin = root.querySelector('#cabin')
  const doors = ['near', 'far'].map((side) => {
    const g = root.querySelector('#' + side)
    const find = (name) => g.querySelector('.' + name)
    return {
      g,
      panel: find('panel'),
      roof: find('roof'),
      trim: find('trim'),
      lining: find('lining'),
    }
  })
  let last
  return (amount) => {
    if (amount === last) return
    last = amount
    cabin.style.opacity = Math.min(1, amount * 7)
    doors.forEach(({ g, panel, roof, trim, lining }, i) => {
      g.style.visibility = amount ? 'visible' : 'hidden'
      if (!amount) return
      const sign = i ? -1 : 1
      const lift = Math.sin(amount * Math.PI * 0.5)
      const angle = sign * amount * 1.42
      const base = i ? 277 : 314
      const x = base + sign * (22 - 10 * lift),
        y = 17 - 89 * lift
      const end = x + sign * 45
      roof.setAttribute(
        'd',
        `M${base} 9 L${x} ${y} L${end} ${y + 10} L${base + sign * 33} 17Z`,
      )
      trim.setAttribute('d', `M${base + sign * 4} 7L${x + sign * 3} ${y + 3}`)
      panel.setAttribute(
        'transform',
        `translate(${x} ${y}) rotate(${(-angle * 180) / Math.PI}) scale(${sign * (1 - 0.53 * amount)} 1)`,
      )
      lining.style.opacity = Math.min(1, amount * 3)
    })
  }
}
