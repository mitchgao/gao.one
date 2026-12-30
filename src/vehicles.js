// Both vector bodies share a projected road plane. Dimensions in mm.
// The control points for the glass, wheel arches and trim live with each profile.
import { plaid } from './vehicles/plaid.js'
import { premium } from './vehicles/premium.js'

const models = {
  x: {
    body: plaid,
    base: 2965,
    axle: [600, 457],
    rim: 'xWheel',
    zoom: [0.685, 0.98, 0.493, 0.805],
    spoke: 'xSpoke',
    glass: [376, 275],
  },
  y: {
    body: premium,
    base: 2890,
    axle: [568, 460],
    rim: 'aero',
    zoom: [0.699, 1, 0.501, 0.81785],
    spoke: 'blade',
    glass: [358, 285],
  },
}

export function vehicle(id) {
  const {
    body,
    base,
    axle: [x, y],
    rim,
    zoom,
    spoke,
    glass,
  } = models[id]
  const dx = (391 * base) / 2965,
    dy = (-29 * base) / 2965
  const wheels = [1, 0]
    .map(
      (i) =>
        `<use href="#${rim}" transform="translate(${x + dx * i} ${y + dy * i}) scale(${zoom[i * 2]} ${zoom[i * 2 + 1]})"/>`,
    )
    .join('')
  const petals = Array.from(
    { length: 5 },
    (_, i) => `<use href="#${spoke}" transform="rotate(${i * 72})"/>`,
  ).join('')
  const wipers = [67, 180]
    .map(
      (
        u,
      ) => `<g transform="translate(${glass[0] + u} ${glass[1] - 4}) skewX(-44)">
 <path class="wiper" d="M0 0L47 -4H96" stroke="#162338" stroke-width="5" fill="none"/></g>`,
    )
    .join('')
  return body({ wheels, petals, wipers })
}
