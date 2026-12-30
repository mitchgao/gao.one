import { Brush, random, tau } from './brush'
const leaves = [
  ['#633c52', '#984563', '#db6688', '#ff9fb3', '#ffdecd'],
  ['#123f45', '#156552', '#40934d', '#8dc749', '#d7ee61'],
  ['#722f3a', '#af3625', '#eb6521', '#ffac28', '#ffdf60'],
  ['#163551', '#285775', '#79a1cb', '#c5e3f2', '#fffcf0'],
]
const springHedge = ['#225c46', '#47884b', '#8ebd42', '#bada68', '#e4f59b']
export function cluster(
  b: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  s: number,
  seed: number,
  floweringTree = false,
) {
  const r = random(seed),
    colors = s === 0 && !floweringTree ? springHedge : leaves[s]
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
// Bare winter branches start at the forks of the same trunk used in leaf.
function winterBranches(b: Brush, r: () => number) {
  function fork(
    x: number,
    y: number,
    angle: number,
    len: number,
    width: number,
    depth: number,
  ) {
    const dx = Math.sin(angle) * len,
      dy = -Math.cos(angle) * len
    const u = x + dx,
      v = y + dy
    if (Math.abs(u) > 253 || v < -665) return
    const bend = (r() - 0.5) * len * 0.37
    const midX = x + dx * 0.5 + bend,
      midY = y + dy * 0.5
    const branch = `M${x} ${y}Q${midX} ${midY} ${u} ${v}`
    b.path(branch, undefined, '#4a3542', width)
    if (width > 3) {
      b.path(branch, undefined, '#895642', width * 0.61)
      b.at(-width * 0.22, -width * 0.28, () =>
        b.path(branch, undefined, '#e5f4ff', width * 0.28),
      )
    }
    if (!depth) return
    const turn = (r() - 0.5) * 0.5
    fork(u, v, angle * 0.84 + turn, len * 0.78, width * 0.68, depth - 1)
    for (const side of [-1, 1]) {
      const k = 0.55 + r() * 0.43
      fork(
        x + k * dx + 2 * k * (1 - k) * bend,
        y + k * dy,
        angle * 0.73 + side * (0.32 + r() * 0.68),
        len * (0.54 + r() * 0.24),
        width * 0.49,
        depth - 1,
      )
    }
  }
  for (const [x, y, angle, len, width] of [
    [-30, -224, -0.14, 114, 24],
    [-75, -256, -0.8, 92, 16],
    [35, -259, 0.69, 103, 17],
    [-4, -237, 0.18, 143, 19],
    [-32, -216, -1.1, 94, 12],
    [6, -200, 1.04, 97, 11],
  ])
    fork(x, y, angle, len, width, 4)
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
  if (s === 3) return winterBranches(b, r)
  for (const [x, y, w] of [
    [-114, -311, 106],
    [119, -299, 91],
    [48, -399, 141],
    [-113, -418, 129],
    [-6, -490, 121],
    [-12, -321, 80],
  ]) {
    cluster(b, x, y, w, w * 0.8, s, seed + x, true)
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
      : s === 0
        ? ['#6aad5b', '#cde878', '#8bc552']
        : ['#367849', '#a6ce47', '#4f8837']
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
        snow
          ? r() < 0.48
            ? '#f6fcff99'
            : '#54759e25'
          : r() < 0.48
            ? '#fffc9559'
            : '#284f462e',
        1 + r() * 3,
      )
    }
    fence(b, x, w, snow)
    // Separate seeds keep the cobblestones in place as the beds change.
    const scatter = random(x + 2104)
    for (let j = 0; j < (snow ? 38 : fall ? 70 : 135); j++) {
      const u = x + scatter() * w,
        v = hill(u) + 38 + scatter() * 38
      if (snow) b.oval(u, v, 7 + scatter() * 14, 2, '#ffffffac')
      else if (fall)
        b.oval(
          u,
          v,
          7,
          2.7,
          j % 2 ? '#a23f27' : '#fcc34b',
          undefined,
          0,
          scatter() * 2 - 1,
        )
      else
        b.oval(
          u,
          v,
          3 + scatter() * 4,
          2 + scatter() * 2,
          (s === 0
            ? ['#fff1f7', '#fcc2ce', '#fff9e3', '#faf3d0']
            : ['#ff6765', '#fff8ab', '#fffbed', '#fab736'])[j % 4],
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
      snow
        ? r() < 0.6
          ? '#fffef694'
          : '#526a9138'
        : r() < 0.6
          ? '#fff5b994'
          : '#78443533',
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
// Both the roadside beds and the foreground use the same seasonal cycle.
export function roadside(b: Brush, s: number, seed: number) {
  const r = random(seed)
  if (s >= 2) {
    const winter = s === 3
    // A few bent stalks stand above the winter snow. In autumn the bed
    // is still full of grasses, golden seed heads and fallen leaves.
    for (let i = 0; i < (winter ? 4 : 15); i++) {
      const x = r() * 126 - 63,
        y = r() * 12 + 9
      b.at(
        x,
        y,
        () => {
          for (let j = 0; j < 6; j++) {
            const tip = r() * 46 - 23,
              h = (winter ? 14 : 28) + r() * 27
            b.path(
              `M0 0Q${tip * 0.2} -${h * 0.84} ${tip} -${h}`,
              undefined,
              winter
                ? '#926d52'
                : ['#a5422a', '#c96224', '#ffa931', '#835328'][j % 4],
              1.5 + r() * 1.6,
            )
            if (j === 0 || (!winter && j % 3 === 1)) {
              b.oval(
                tip,
                -h,
                2.4,
                7.5,
                winter ? '#af8052' : '#ffcc54',
                '#865335',
                0.9,
                tip / 29,
              )
              if (winter) b.oval(tip, -h - 4, 4, 2.6, '#fffdf7')
            }
          }
        },
        winter ? 0.54 + r() * 0.35 : 0.74 + r() * 0.36,
      )
    }
    if (winter) {
      for (let i = 0; i < 7; i++) {
        const x = -61 + i * 20,
          y = 7 + r() * 10,
          w = 16 + r() * 15
        b.oval(x, y, w, 7, '#7297bd82')
        b.oval(x, y - 4, w, 8 + r() * 6, '#d3e9fa')
        b.oval(x - 3, y - 8, w * 0.88, 6 + r() * 5, '#fffefa')
      }
    } else {
      for (let i = 0; i < 40; i++)
        b.at(
          r() * 133 - 66,
          r() * 30 - 9,
          () => {
            b.path(
              'M-11 0L-4 -3L-5 -6L2 -4L9 0L2 4L-6 6L-4 2Z',
              ['#f7ae26', '#ce4528', '#e77019', '#ffdc68'][i % 4],
              '#8f3925',
              0.8,
            )
            b.line(-12, 0, 5, 0, '#a44b2b', 0.9)
          },
          0.54 + r() * 0.6,
          r() * 2 - 1,
        )
    }
    return
  }
  const spring = s === 0
  const foliage = spring ? ['#92c853', '#389467'] : ['#539b36', '#1d7053']
  const petals = spring
    ? ['#fff9f9', '#fca6bd', '#ffe2e9', '#fffce0']
    : ['#fffce9', '#ffd433', '#ff684f', '#ffb442']
  for (let j = 0; j < 85; j++) {
    const k = r()
    b.oval(
      r() * 128 - 64,
      r() * 19,
      4 + k * 4,
      (spring ? 7 : 12) + k * 14,
      foliage[j % 2],
      undefined,
      0,
      r() * 2 - 1,
    )
  }
  for (let i = 0; i < (spring ? 12 : 17); i++) {
    const x = r() * 130 - 65,
      y = -r() * (spring ? 33 : 47)
    b.line(x, y, x + 4, 12, '#42653e', 2)
    b.at(
      x,
      y,
      () => {
        if (spring && i % 3 === 0) {
          b.path(
            'M0 4Q-11 -2 -5 -12L0 -8L4 -13Q11 -4 0 4Z',
            '#ff92b1',
            '#9e455c',
            1,
          )
          return
        }
        const count = spring ? 5 : 8
        for (let j = 0; j < count; j++)
          b.at(
            0,
            0,
            () =>
              b.oval(
                0,
                6,
                spring ? 4.6 : 3.1,
                6,
                petals[i % 4],
                '#87374375',
                0.85,
              ),
            1,
            (j * tau) / count,
          )
        b.oval(0, 0, 4, 4, spring ? '#ffca54' : '#ffad25', '#ad4b29', 1)
      },
      0.53 + r() * 0.65,
      r(),
    )
  }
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
