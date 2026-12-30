import { Brush, clamp, random, surface } from './brush'
export const span = 3000,
  height = 380
// Independent facade and light maps, in river coordinates. The same geometry
// feeds the sky and the distorted reflection below the shoreline.
export function manhattan(scale: number) {
  const island = -372,
    wtc = -200
  // Lower just the blocks immediately behind Liberty’s crown.
  const profile = (x: number) =>
    0.68 + 0.32 * clamp((Math.abs(x - island) - 25) / 62)
  const c = surface(span, height, scale),
    l = surface(span, height, scale)
  const b = new Brush(c),
    lights = new Brush(l),
    r = random(729)
  for (const ctx of [c, l]) ctx.translate(span / 2, height)
  // Sunlit and shaded faces of glass, limestone, terra cotta and slate.
  const materials = [
    ['#99c5cf', '#547c98'],
    ['#f2d6aa', '#a98172'],
    ['#dc9d7f', '#8d6165'],
    ['#a1bbb5', '#506f7a'],
    ['#bdafbc', '#706580'],
  ]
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
    const material =
      materials[Math.abs(Math.floor(x * 31 + h * 17)) % materials.length]
    const [light, shade] =
      d === 0
        ? ['#e1ded0', '#b6bdc9']
        : d === 1
          ? ['#c1cdd2', '#9099ae']
          : material
    b.rect(x, y, w, h, b.grad(x, y, 0, h, light, shade))
    if (d === 3) b.rect(x, y, w, h, '#3e314732')
    const edge = w * (0.24 + r() * 0.25)
    b.rect(x + w - edge, y, edge, h, shade)
    b.rect(x + w - edge, y, edge, h, '#352c502e')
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
        h =
          (0.65 + 0.35 * Math.sin(x * 0.008) ** 2) *
            (55 + r() * 138) *
            profile(x + w / 2) -
          d * 12
      block(x, -1, w, h, d, Math.floor(r() * 3))
      b.rect(x + 3, -h - 7, w * 0.55, 6, '#bdc3c5')
      if (r() < 0.3) b.line(x + 4, -h, x + 4, -h - r() * 29, '#a4cde3', 1)
      x += w * 0.89
    }
  }
  for (let x = -1500; x < 1500;) {
    const w = 15 + r() * 40
    block(x, 0, w, (56 + r() * 92) * profile(x + w / 2), 2, Math.floor(r() * 3))
    x += w * 0.88
  }
  // A second row of setback roofs frames the statue without touching the torch.
  for (const [dx, w, h] of [
    [-123, 31, 153],
    [-89, 25, 182],
    [-61, 31, 116],
    [-27, 37, 86],
    [12, 24, 106],
    [39, 31, 145],
    [72, 35, 190],
    [111, 23, 136],
  ]) {
    const x = island + dx
    block(x, 0, w, h, 2, 1)
    block(x + 3, -h, w - 6, 8, 2)
    if (h > 130) {
      b.line(x + 9, -h - 9, x + 9, -h - 21, '#70667a', 1.4)
      b.rect(x + 6, -h - 15, w * 0.46, 6, '#998389')
    }
  }
  // Midtown setbacks, crown and antenna.
  const empire = -796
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
  const chrysler = -608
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
  // One World Trade Center. The glass faces alternate between upright
  // and inverted triangles and meet at the corners of the square roof.
  b.at(wtc, 0, () => {
    const edge = '#dbfaff'
    l.clearRect(wtc - 42, -368, 84, 368)
    b.path(
      'M-42 0L-27 -289H27L42 0Z',
      b.grad(0, -289, 0, 289, '#b3d6e6', '#6399ae', '#475978'),
      '#376695',
      1.2,
    )
    b.path('M-42 0L-27 -289L-6 0Z', '#e9e6d5', edge, 1.5)
    b.path('M-6 0L27 -289L42 0Z', '#466985', edge, 1.4)
    b.path(
      'M-6 0L-27 -289H27Z',
      b.grad(-26, -289, 24, 261, '#fff4dc', '#96cbd7', '#607da2'),
      '#ebffff',
      1.3,
    )
    for (let i = 0; i < 60; i++) {
      const y = -285 + i * 4.7,
        w = 27 + (y + 289) * 0.052
      b.line(-w, y, w, y, '#27539261', 0.95)
      for (let j = -5; j <= 5; j++) {
        const x = (j * w) / 6
        b.rect(
          x - 1.2,
          y + 0.6,
          2.4,
          2.4,
          r() < 0.65 ? '#16457844' : '#cef8ff88',
        )
        if (r() < 0.43)
          lights.rect(
            wtc + x - 1.2,
            y + 0.6,
            2.4,
            2.4,
            r() < 0.4 ? '#ffde9a' : '#c1edff',
          )
      }
    }
    for (let i = -4; i <= 4; i++)
      b.line(i * 6, -289, i * 9.7, 0, '#c7edff80', 0.8)
    b.rect(-27, -297, 54, 9, '#467098', edge, 1)
    b.oval(0, -298, 18, 3, '#6083a6', edge, 1)
    b.path('M-4 -298L-2 -340H2L4 -298Z', '#b7deed', '#416e92', 1.4)
    b.line(0, -340, 0, -364, '#456c90', 2)
    for (const y of [-317, -326, -335, -344])
      b.line(-2.5, y, 2.5, y, '#edefed', 2)
    lights.line(wtc - 26, -293, wtc + 26, -293, '#a5edff', 3)
    lights.line(wtc, -299, wtc, -343, '#baefff', 2.7)
    lights.oval(wtc, -364, 2, 2, '#ff654b')
    lights.glow(wtc, -364, 8, '#ff6754d0')
    lights.line(wtc - 27, -288, wtc - 6, 0, '#9adffe89', 1.2)
    lights.line(wtc + 27, -288, wtc - 6, 0, '#9adffe89', 1.2)
  })
  for (const [x, h] of [
    [39, 222],
    [107, 262],
    [209, 195],
    [682, 210],
    [775, 259],
    [-939, 218],
  ]) {
    block(x, 0, 52, h, 2, 2)
    b.at(x, -h, () => b.path('M0 2L52 -28V2Z', '#849aa9', '#f2eadc', 1))
  }
  for (let x = -1500; x < 1500;) {
    const w = 10 + r() * 53,
      h = (18 + r() * 74) * profile(x + w / 2)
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
  // Mask only the silhouette, keeping windows between the buildings at night.
  lights.at(island, 0, () => {
    l.globalCompositeOperation = 'destination-out'
    lights.path(
      'M-80 0L-68 -10L-30 -14L-24 -58H-20L-11 -107L-21 -123L-28 -169H-16L-10 -143H8L9 -121L24 -127L29 -104L17 -98L21 -58H26L28 -14H50L80 0Z',
      '#000',
    )
  })
  b.at(island, 0, () => {
    const sea = '#337e7b',
      light = '#8cd9b6',
      edge = '#1f5260'
    // Fort Wood, granite pedestal and observation deck.
    b.path(
      'M-80 0L-68 -9L-44 -13H-30L-23 -21L-19 -51H19L23 -21L30 -13H54L80 0Z',
      '#758fa3',
      edge,
      2,
    )
    b.path('M-23 -18L-18 -52H7L11 -18Z', '#f2d29b')
    for (let x = -15; x < 16; x += 7) b.rect(x, -46, 3.5, 11, '#47596a')
    for (const [y, w] of [
      [-17, 29],
      [-29, 22],
      [-52, 25],
      [-58, 21],
    ]) {
      b.rect(-w, y, w * 2, 5, '#d5b993', edge, 1.3)
      b.rect(-w, y, w * 1.32, 1.5, '#ffecb4')
    }
    // Mantle, raised right arm and tablet.
    b.path(
      'M-19 -59L-13 -89L-10 -107L-20 -123L-18 -133L-26 -165L-18 -166L-11 -139L-5 -132H7L19 -118L15 -94L20 -59Z',
      sea,
      edge,
      2.3,
    )
    b.path(
      'M-23 -165L-16 -135L-12 -133L-19 -165ZM-18 -131L-7 -125L7 -131L-12 -106ZM-17 -60L-5 -103L7 -117L-5 -76L-7 -60Z',
      light,
    )
    b.path(
      'M-14 -94L2 -110L13 -126M-16 -70L4 -99L14 -115M-1 -62L7 -91L13 -62M-13 -119L-3 -122',
      undefined,
      edge,
      2.5,
    )
    b.path('M9 -118L23 -126L28 -105L14 -99Z', light, edge, 2)
    b.line(14, -115, 23, -120, '#e3f4bd', 1.6)
    for (let i = -3; i <= 3; i++)
      b.at(
        0,
        -143,
        () => b.path('M-3 -6L0 -24L3 -6Z', sea, edge, 1),
        1,
        i * 0.48,
      )
    b.oval(0, -142, 8.5, 11, sea, edge, 1.8)
    b.path('M-6 -145H2L-2 -133L-6 -138Z', light)
    b.path('M-10 -146Q0 -154 10 -146', undefined, light, 3)
    b.rect(-31, -172, 17, 8, sea, edge, 1.6)
    b.line(-32, -172, -13, -172, '#fce39d', 2.5)
    b.path(
      'M-27 -173Q-35 -182 -20 -196Q-22 -188 -16 -185Q-11 -179 -18 -173Z',
      '#ffbb42',
      '#a05622',
      1.7,
    )
    b.path('M-25 -174Q-28 -179 -21 -187L-20 -174Z', '#fff9b1')
    lights.glow(island - 23, -181, 31, '#ffb230ff')
    lights.oval(island - 23, -181, 4, 7, '#fff09c')
    lights.glow(island, -97, 65, '#51d4b99c')
    lights.glow(island, -140, 26, '#7cdeaa8a')
    lights.line(island - 22, -51, island + 22, -51, '#ffdb8a', 2)
    for (let x = -45; x <= 45; x += 15)
      lights.oval(island + x, -10, 1.7, 1.7, '#fff6ac')
  })
  b.rect(-1500, -5, 3000, 5, '#3b6683')
  for (let i = 0; i < 650; i++)
    lights.rect(r() * 3000 - 1500, -5, r() * 5, 2, '#ffbd68')
  return [c.canvas, l.canvas]
}
