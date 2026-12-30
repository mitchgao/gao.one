import { Brush, random, surface } from './brush'
export const span = 3000,
  height = 380
// Independent facade and light maps, in river coordinates. The same geometry
// feeds the sky and the distorted reflection below the shoreline.
export function manhattan(scale: number) {
  const c = surface(span, height, scale),
    l = surface(span, height, scale)
  const b = new Brush(c),
    lights = new Brush(l),
    r = random(729)
  for (const ctx of [c, l]) ctx.translate(span / 2, height)
  function block(
    x: number,
    base: number,
    w: number,
    h: number,
    d: number,
    style = 0,
  ) {
    const y = base - h
    l.clearRect(x, y, w, h)
    const light = ['#c3e5f3', '#97cee7', '#63afda', '#548fbc'][d]
    const shade = ['#a4cee6', '#7db7db', '#508ebd', '#336595'][d]
    b.rect(x, y, w, h, b.grad(x, y, 0, h, light, shade))
    const edge = w * (0.24 + r() * 0.25)
    b.rect(x + w - edge, y, edge, h, shade)
    b.rect(x, y, 1.2, h, '#fff7deaa')
    b.rect(x, y, w, 1, '#fff6dd')
    for (let u = x + 2; u < x + w - 1; u += 4) {
      if (style % 2) b.rect(u, y + 2, 1.7, h - 2, '#28569045')
      for (let v = y + 4; v < base - 2; v += 5) {
        if (r() < 0.21) continue
        b.rect(u, v, 2.2, 2.8, r() < 0.25 ? '#e5ffff52' : '#173e753b')
        if (r() < 0.37)
          lights.rect(u, v, 2.2, 2.35, r() < 0.74 ? '#ffda82' : '#fff9d5')
      }
    }
    if (style === 2)
      for (let v = y + 5; v < base; v += 8) b.rect(x, v, w, 0.9, '#d4f7ff87')
  }
  function spire(x: number, h: number) {
    b.line(x, -h, x, -h - 53, '#537fa7', 2)
    b.line(x, -h, x, -h - 23, '#f6efe4', 3)
    lights.line(x, -h, x, -h - 24, '#ff9760', 2)
    lights.oval(x, -h - 53, 1.6, 1.6, '#ff6149')
  }
  for (let d = 0; d < 2; d++) {
    for (let x = -1500; x < 1500;) {
      const w = 10 + r() * 37,
        h = (0.65 + 0.35 * Math.sin(x * 0.008) ** 2) * (55 + r() * 138) - d * 12
      block(x, -1, w, h, d, Math.floor(r() * 3))
      b.rect(x + 3, -h - 7, w * 0.55, 6, '#aad5e8')
      if (r() < 0.3) b.line(x + 4, -h, x + 4, -h - r() * 29, '#a4cde3', 1)
      x += w * 0.89
    }
  }
  for (let x = -1500; x < 1500;) {
    const w = 15 + r() * 40
    block(x, 0, w, 56 + r() * 92, 2, Math.floor(r() * 3))
    x += w * 0.88
  }
  // Midtown setbacks, crown and antenna.
  const empire = -318
  for (const [w, h] of [
    [94, 120],
    [73, 178],
    [56, 246],
    [45, 258],
    [32, 271],
    [19, 284],
    [10, 301],
  ])
    block(empire - w / 2, 0, w, h, 2, 1)
  spire(empire, 301)
  const chrysler = -145
  block(chrysler - 22, 0, 44, 198, 2, 1)
  for (let i = 0; i < 6; i++) {
    const y = -195 - i * 9,
      rad = 23 - i * 3.5
    b.at(
      chrysler,
      y,
      () =>
        b.path(
          'M-23 0Q-21 -29 0 -33Q21 -29 23 0L16 -3L0 -11L-16 -3Z',
          '#c5e8f1',
          '#557eaa',
          1.6,
        ),
      rad / 23,
    )
    for (let j = -1; j <= 1; j++)
      b.at(
        chrysler + j * rad * 0.55,
        y - rad * 0.83 + Math.abs(j) * 4,
        () => b.path('M-2 2L0 -4L2 2Z', '#476991'),
        1,
        j * 0.46,
      )
  }
  spire(chrysler, 232)
  const wtc = -598
  block(wtc - 36, 0, 72, 260, 2)
  b.at(wtc, 0, () => {
    b.path('M-36 0L-36 -260L-21 -260Z', '#bbeaf6')
    b.path('M-21 -260L36 0L-36 0Z', '#2e6aa548', '#e2f4fbaa', 1)
    b.path('M36 0L20 -260H36Z', '#c3e4ef')
    b.rect(-21, -267, 42, 7, '#618cae')
  })
  spire(wtc, 267)
  for (const [x, h] of [
    [39, 222],
    [107, 262],
    [209, 195],
    [682, 210],
    [775, 259],
    [-855, 218],
  ]) {
    block(x, 0, 52, h, 2, 2)
    b.at(x, -h, () => b.path('M0 2L52 -28V2Z', '#71afd2', '#ccedf2', 1))
  }
  for (let x = -1500; x < 1500;) {
    const w = 10 + r() * 53,
      h = 18 + r() * 74
    block(x, 0, w, h, 3, Math.floor(r() * 3))
    if (r() < 0.45) block(x + 2, -h, w * 0.59, 7 + r() * 12, 3)
    x += w * 0.93
  }
  // Suspension bridge with a double-deck roadway and lit cables.
  for (const p of [420, 990, -1400]) {
    b.at(p, 0, () => {
      for (let i = 0; i < 2; i++) {
        const x = 188 * i
        b.rect(x - 10, -102, 20, 102, '#42779e')
        for (let y = -94; y < -14; y += 27) b.rect(x - 6, y, 12, 19, '#8bb3c7')
      }
      for (let x = -100; x < 290; x += 6) {
        const y =
          x < 0
            ? -100 - x * 0.58
            : x > 188
              ? -100 + (x - 188) * 0.58
              : -100 + Math.sin((x / 188) * Math.PI) * 53
        b.line(x, y, x, -32, '#50799a', 1)
        lights.oval(p + x, y, 1, 1, '#fff3b3')
      }
      b.path('M-100 -42L0 -100Q94 6 188 -100L290 -42', undefined, '#3b6e97', 3)
      b.rect(-100, -33, 390, 7, '#36658c')
      lights.rect(p - 100, -32, 390, 1, '#ffdc76')
    })
  }
  // Liberty Island, drawn in the same projection as the shoreline.
  const island = -927
  l.clearRect(island - 21, -150, 42, 148)
  b.at(island, 0, () => {
    const sea = '#357782',
      light = '#81c4b2',
      edge = '#24546a'
    b.path(
      'M-64 0L-51 -12H-22L-18 -42H-24V-51H22V-42H16L21 -12H49L69 0Z',
      '#7495af',
      edge,
      2,
    )
    b.rect(-15, -41, 22, 25, '#c1c6be')
    for (let x = -12; x < 12; x += 7) b.rect(x, -37, 3, 8, edge)
    b.path(
      'M-15 -52L-10 -92L-16 -103L-22 -140L-16 -140L-8 -111L5 -108L17 -92L13 -53Z',
      sea,
      edge,
      2,
    )
    b.path(
      'M-14 -52L-6 -87L3 -102L-3 -72L-8 -52ZM-9 -96L-18 -126L-6 -108L2 -105Z',
      light,
    )
    b.path('M7 -99L17 -105L23 -86L13 -84Z', light, edge)
    b.oval(0, -116, 7, 10, sea, edge)
    for (let i = -3; i <= 3; i++)
      b.at(0, -118, () => b.line(0, 0, 0, -17, sea, 2), 1, i * 0.48)
    b.rect(-27, -148, 16, 8, sea, edge)
    b.path(
      'M-24 -148Q-29 -154 -17 -165Q-19 -157 -13 -152L-15 -148Z',
      '#ffd278',
      '#9b6334',
      1,
    )
    lights.glow(island - 20, -154, 19, '#ffcc47fc')
  })
  b.rect(-1500, -5, 3000, 5, '#3b6683')
  for (let i = 0; i < 650; i++)
    lights.rect(r() * 3000 - 1500, -5, r() * 5, 2, '#ffbd68')
  return [c.canvas, l.canvas]
}
