import { Brush, random, tau, Frame, mod } from './brush'
const leaves = [
  ['#633c52', '#984563', '#db6688', '#ff9fb3', '#ffdecd'],
  ['#123f45', '#156552', '#40934d', '#8dc749', '#d7ee61'],
  ['#722f3a', '#af3625', '#eb6521', '#ffac28', '#ffdf60'],
  ['#163551', '#285775', '#79a1cb', '#c5e3f2', '#fffcf0'],
]
export function cluster(
  b: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  s: number,
  seed: number,
) {
  const r = random(seed),
    colors = leaves[s]
  b.oval(x, y, w * 0.83, h * 0.9, colors[0])
  for (let j = 0; j < 34; j++) {
    const a = j * 2.4,
      rho = Math.sqrt(r()),
      u = x + Math.cos(a) * w * rho * 0.83,
      v = y + Math.sin(a) * h * rho * 0.8
    const radius = w * (0.11 + 0.18 * r())
    for (let k = 0; k < 4; k++) {
      const idx = Math.min(
        4,
        Math.max(0, k + (v < y ? 1 : 0) - (u > x + w * 0.2 ? 1 : 0)),
      )
      b.oval(
        u - k * radius * 0.09,
        v - k * radius * 0.22,
        radius * (1 - 0.115 * k),
        radius * (0.88 - 0.11 * k),
        colors[idx],
      )
      for (let m = 0; m < 6; m++)
        b.oval(
          u + (r() - 0.58) * radius * 2,
          v - (r() * 0.9 + k * 0.17) * radius,
          radius * (0.13 + r() * 0.29),
          radius * 0.15,
          colors[idx],
          undefined,
          1,
          2 * r() - 0.9,
        )
    }
  }
}
export function tree(b: Brush, s: number, seed: number) {
  const bark = '#402b34',
    r = random(seed)
  b.path(
    'M-76 0Q-18 -25 -43 -194L-121 -291L-42 -232L-66 -368L-1 -252L97 -317L21 -209Q-8 -56 66 0Z',
    '#8b4932',
    bark,
    6,
  )
  b.path(
    'M-55 -5Q-3 -34 -32 -206L-87 -264L-27 -217L-52 -329L-1 -224L-14 -163Q4 -34 5 -33Z',
    '#c87844',
  )
  b.path(
    'M50 -4L8 -22L-9 -53L-9 -178L-25 -129L-15 -214L24 -264L20 -231L83 -305L12 -193L9 -65Z',
    '#532d30',
  )
  for (let i = 0; i < 9; i++)
    b.line(
      -24 + r() * 39,
      -r() * 150,
      -18 + r() * 20,
      -178 * r(),
      '#4f292b6b',
      3,
    )
  for (const [x, y, w] of [
    [-114, -311, 106],
    [119, -299, 91],
    [48, -399, 141],
    [-113, -418, 129],
    [-6, -490, 121],
    [-12, -321, 80],
  ]) {
    cluster(b, x, y, w, w * 0.8, s, seed + x)
  }
}
function fence(b: Brush, x: number, w: number, snow: boolean) {
  const ink = '#573339'
  for (let i = 0; i < 2; i++) {
    const y = -140 + i * 31
    b.rect(
      x,
      y,
      w,
      15,
      b.grad(0, y, 0, 15, '#ffcf81', '#d68548', '#9f5130'),
      ink,
      3,
    )
    if (snow) b.rect(x, y - 3, w, 6, '#fff9ee')
  }
  for (let i = x + 48; i < x + w; i += 96)
    b.at(
      i,
      -78,
      () => {
        b.path('M-10 0L-12 -82L0 -95L11 -82L9 0Z', '#aa572c', ink, 3)
        b.rect(-8, -79, 10, 76, '#df934e')
        b.line(-8, -78, -7, -8, '#fad58b')
        if (snow) b.path('M-12 -81L0 -94L12 -81', undefined, '#fffcec', 7)
        for (const v of [-53, -22]) b.oval(0, v, 3.4, 3.4, '#a46941', ink)
      },
      1,
      0.035 * Math.sin(i),
    )
}
export function ground(b: Brush, x: number, w: number, s: number) {
  const r = random(x + 7503),
    snow = s === 3,
    fall = s === 2
  const turf = snow
    ? ['#8db5da', '#ebfcff', '#aecbe1']
    : fall
      ? ['#ad5026', '#ffce49', '#cd6321']
      : ['#388350', '#bdda4f', '#589831']
  const hill = (u: number) =>
    -108 +
    15 * Math.sin(u / 231) +
    10 * Math.cos(u / 124) -
    Math.max(0, Math.min(1, (u - 1640) / 440)) * 52
  const dock = x < -1680
  b.rect(x, -65, w + 0.6, 550, b.grad(0, -78, 0, 260, ...turf))
  if (!dock) {
    for (let i = x - 2; i < x + w + 2; i += 2)
      b.rect(i, hill(i), 2, 112, b.grad(0, -143, 0, 130, ...turf))
    for (let j = 0; j < 2800; j++) {
      const u = x + r() * w,
        v = hill(u) + r() * 102
      b.line(
        u,
        v,
        u + r() * 6 - 1,
        v - r() * 14,
        r() < 0.48 ? '#fffc9559' : '#284f462e',
        1 + r() * 3,
      )
    }
    fence(b, x, w, snow)
    for (let j = 0; j < 200; j++) {
      const u = x + r() * w,
        v = hill(u) + 38 + r() * 38
      b.oval(
        u,
        v,
        3 + r() * 4,
        2 + r() * 2,
        ['#ff6765', '#fff8ab', '#fffbed', '#fab736'][j % 4],
      )
    }
  }
  // Broken-edged cobblestone surface.
  b.rect(
    x,
    -51,
    w,
    108,
    b.grad(
      0,
      -51,
      0,
      108,
      ...(snow
        ? ['#a6bdd3', '#e8f4fb', '#c2ced8']
        : ['#bc7649', '#ffda82', '#e99554']),
    ),
  )
  for (let j = 0; j < 5; j++) {
    for (let u = x; u < x + w;) {
      const width = 26 + r() * 74,
        v = -50 + j * 21
      b.at(u, v, () => {
        b.path(
          `M2 6L12 0L${width - 6} 1L${width} 10L${width - 8} 18L4 17Z`,
          snow ? '#ffffff57' : r() > 0.5 ? '#ffe7a35e' : '#b3592b29',
        )
        b.line(11, 1, width - 7, 2, '#fff8cfa1', 2)
      })
      u += width
    }
  }
  b.c.save()
  b.c.beginPath()
  b.c.rect(x, -52, w, 109)
  b.c.clip()
  for (let j = 0; j < 680; j++)
    b.oval(
      x + r() * w,
      -49 + r() * 106,
      1 + r() * 4,
      0.6 + r(),
      r() < 0.6 ? '#fff5b994' : '#78443533',
    )
  b.c.restore()
  if (dock) {
    for (let u = x; u < x + w; u += 40)
      b.at(u, 0, () => {
        b.rect(
          0,
          -88,
          40,
          161,
          b.grad(0, -90, 0, 160, '#a85834', '#feb675', '#b46537'),
          '#633439',
          3,
        )
        for (let j = 0; j < 8; j++)
          b.rect(r() * 37, -82 + r() * 95, 1 + r(), 22 + r() * 30, '#6f362848')
        for (const y of [-72, 55]) b.oval(12, y, 3, 3, '#45303f')
      })
    for (let u = x; u < x + w; u += 120)
      b.at(u, -65, () => {
        b.path('M0 -90Q60 -18 120 -90', undefined, '#7c4331', 7)
        b.rect(-12, -110, 24, 123, '#ae6138', '#4d3030', 3)
        b.oval(0, -110, 12, 5, '#f7c48a', '#4d3030')
        for (let k = 0; k < 3; k++)
          b.rect(-14, -95 + 6 * k, 28, 6, '#fbd999', '#744630')
      })
  }
  for (let j = 0; j < 560; j++) {
    const u = x + r() * w,
      v = 58 + r() * 130
    b.oval(
      u,
      v,
      4 + r() * 11,
      2 + r() * 4,
      r() < 0.5 ? '#fffbd452' : '#18394035',
      undefined,
      0,
      -0.5 + r(),
    )
  }
}
export function wildflowers(b: Brush, s: number, seed: number) {
  const r = random(seed)
  for (let j = 0; j < 90; j++) {
    const x = r() * 128 - 64,
      y = r() * 19,
      k = r()
    b.oval(
      x,
      y,
      4 + k * 4,
      10 + k * 15,
      s === 3 ? (j % 2 ? '#81b9b7' : '#39768d') : j % 2 ? '#539b36' : '#1d7053',
      undefined,
      0,
      r() * 2 - 1,
    )
  }
  for (let i = 0; i < 17; i++)
    b.at(
      r() * 130 - 65,
      -r() * 47,
      () => {
        b.line(0, 0, 4, 36, '#42653e', 2)
        const petal = ['#fffce9', '#ffd433', '#ff684f', '#f995c3', '#fffce9'][
          i % 5
        ]
        for (let j = 0; j < 5; j++)
          b.at(
            0,
            0,
            () => b.oval(0, 6, 4, 6, petal, '#87374375', 0.85),
            1,
            (j * tau) / 5,
          )
        b.oval(0, 0, 4, 4, '#ffb423', '#ad4b29', 1)
      },
      0.53 + r() * 0.68,
      r(),
    )
}
export function lampPost(b: Brush, t: number, night: number) {
  const iron = '#213949',
    brass = '#ea9944'
  b.oval(0, 1, 36, 7, '#14273860')
  b.rect(-7, -228, 14, 228, iron, '#442834', 3)
  b.rect(-5, -228, 3, 219, '#639590')
  b.path(
    'M-19 1L-17 -22L-11 -30L-9 -73H9L11 -30L17 -22L19 1Z',
    iron,
    '#382535',
    4,
  )
  for (const y of [-226, -195, -74, -24, -7])
    b.rect(-12, y, 24, 6, brass, '#592b29')
  b.path('M-34 -274L0 -305L34 -274L21 -229H-21Z', iron, '#392836', 3)
  b.path(
    'M-25 -270L-16 -233H16L25 -270Z',
    night > 0.26 ? '#fff9ab' : '#ffd476',
    brass,
    3,
  )
  b.line(0, -270, 0, -233, iron, 4)
  b.line(-36, -274, 36, -274, brass, 4)
  b.oval(0, -305, 6, 8, brass, iron)
  if (night > 0.1) {
    b.glow(0, -250, 112 + Math.sin(t) * 7, '#ffc34e69')
    b.glow(0, -250, 47, '#fff881aa')
    b.oval(0, -4, 111, 17, '#ffbc3535')
  }
}
export function ferry(b: Brush, f: Frame) {
  const x =
    mod(f.time * 32 + f.width * 0.18 - f.camera * 0.55, f.width + 480) -
    f.width / 2 -
    180
  b.at(
    x,
    -186 + Math.sin(f.time * 2) * 2,
    () => {
      for (let i = 0; i < 15; i++) {
        const p = mod(i / 15 + f.time * 0.39, 1)
        b.line(
          -38 - p * 157,
          7 + p * 9,
          -56 - p * 130,
          8 + p * 9,
          '#efffc4a3',
          1.4,
        )
      }
      b.oval(0, 10, 68, 4, '#23517b82')
      b.path('M-71 -10H77L57 8H-57Z', '#182f4c')
      b.rect(-58, -30, 113, 20, '#fffde2', '#456075', 1)
      b.rect(-39, -44, 68, 13, '#fff0c6', '#25485c', 1)
      b.rect(-46, -48, 81, 5, '#e95d26')
      b.rect(-70, -13, 140, 5, '#e44523')
      b.line(-9, -48, -9, -67, '#233f57')
      b.path('M-8 -66L-27 -61L-8 -57Z', '#ef4427')
      for (let i = 0; i < 10; i++)
        b.rect(i * 11 - 55, -26, 8, 9, f.night > 0.35 ? '#ffb32f' : '#195686')
      for (let i = 0; i < 5; i++) b.rect(i * 12 - 34, -41, 10, 7, '#385486')
    },
    0.83,
  )
}
