// Independent moving parts anchored to the towers in the panorama.
const blades = Array.from(
  { length: 6 },
  (_, i) => `
  <g transform="rotate(${i * 60})">
    <path d="M0 0V-41" stroke="#533122" stroke-width="3"/>
    <path d="M1-16L1-43L-12-47L-14-38Z" fill="#efbd58" stroke="#6c3523" stroke-width="2"/>
    <path d="M0-21L0-43L-6-45Z" fill="#fff1be"/>
  </g>`,
).join('')

export const mill = `<svg class="mill" viewBox="-50 -50 100 100">
  ${blades}<circle r="8" fill="#9e542a" stroke="#4f3321" stroke-width="3"/><circle r="4" fill="#ffe4a8"/>
</svg>`

const cogs = Array.from(
  { length: 14 },
  (_, i) => `
  <path transform="rotate(${(i * 360) / 14})" d="M-3 -33L-2 -39L2 -39L3 -33Z"/>`,
).join('')
const spokes = Array.from(
  { length: 6 },
  (_, i) => `
  <path transform="rotate(${i * 60})" d="M0 0V-30" stroke="#ca8033" stroke-width="6"/>`,
).join('')
export const gear = `<svg class="gear" viewBox="-40 -40 80 80" fill="#e3973b">
  ${cogs}<circle r="31" fill="#4d2f21" stroke="#ffba5b" stroke-width="6"/>${spokes}
  <circle r="11" fill="#b66629" stroke="#ffd575" stroke-width="3"/><circle r="4" fill="#633b23"/>
</svg>`
