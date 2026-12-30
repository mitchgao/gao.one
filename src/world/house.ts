import { smokeRings } from './wishes'
import { Brush, Frame, random, tau, mod, clamp } from './brush'
const ink = '#452b34',
  dark = '#613836',
  trim = '#ac5730',
  brass = '#f1ac49',
  gold = '#ffdf86',
  ivory = '#fff0b6'
export const rooms = [
  { x: -119, y: -43 },
  { x: 108, y: -43 },
  { x: -111, y: -156 },
  { x: 111, y: -156 },
]
const panes: number[][] = []
export const cottage = 356,
  mill = [cottage - 150, -405],
  lamp = [cottage - 87, -172]
function timber(b: Brush, x: number, y: number, w: number, h: number) {
  b.rect(x, y, w, h, b.grad(x, y, 0, h, brass, trim, dark), ink, 3)
  b.line(x + 4, y + 2, x + w - 4, y + 2, gold, 1.6)
  for (let i = 6; i < w - 3; i += 21)
    b.oval(x + i, y + h * 0.56, 1.55, 1.55, ink)
}
function roof(
  b: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  red = true,
) {
  const tiles = red
    ? ['#932d2c', '#bc4029', '#df5231', '#f1753d', '#fd9649']
    : ['#163447', '#165263', '#207582', '#319197', '#77bab3']
  const r = random(x + 512)
  b.at(x, y, () => {
    const d = `M${-w} -6 Q${-w * 0.47} ${-h * 0.19} 0 ${-h} Q${w * 0.45} ${-h * 0.18} ${w} -6 Q0 24 ${-w} -6Z`
    b.path(d, tiles[1], ink, 6)
    b.c.save()
    b.c.clip(new Path2D(d))
    for (let j = Math.ceil(h / 12); j >= 0; j--) {
      const v = -h + j * 12
      for (let u = -w - 14 + (j % 2) * 10; u < w + 16; u += 20) {
        const t = v - (u / w) ** 2 * 12
        const col = tiles[Math.floor(r() * 2) + 2]
        b.at(
          u,
          t,
          () => {
            b.path('M0 -16H21V-2Q12 5 0 0Z', col, tiles[0], 1.3)
            b.line(2, -2, 11, -1, red ? '#ffba6b' : '#8bdbca', 1.7)
          },
          1,
          (-u / w) * 0.22,
        )
      }
    }
    b.rect(
      -w,
      -h,
      w * 2,
      h + 22,
      b.grad(
        -w * 0.5,
        0,
        w * 1.4,
        0,
        '#ffda6222',
        '#ffca4800',
        '#3d133580',
        '#1f1b3999',
      ),
    )
    b.c.restore()
    b.path(
      `M${-w} -6 Q0 22 ${w} -6 L${w - 10} 6 Q0 34 ${-w + 8} 6Z`,
      dark,
      ink,
      3,
    )
    b.path(`M${-w} -5 Q0 22 ${w} -5`, undefined, brass, 4)
    for (let i = -w + 9; i < w; i += 15)
      b.oval(i, 13 - 14 * (i / w) ** 2, 2, 2, gold)
    b.line(0, -h + 8, 0, -h - 21, ink, 5)
    b.oval(0, -h - 9, 6, 7, brass, ink, 2)
    b.oval(-2, -h - 12, 2, 2, ivory)
  })
}
function windowAt(b: Brush, x: number, y: number, w: number, h: number) {
  panes.push([x, y, w, h])
  b.at(x, y, () => {
    const d = arch(w, h)
    b.path(d, '#244558', ink, 10)
    b.path(d, b.grad(0, -h, 0, h, '#224154', '#59a6ae', '#f5db93'), brass, 4)
    b.line(0, -h, 0, 0, dark, 3)
    b.line(-w * 0.5, -h * 0.48, w * 0.5, -h * 0.48, dark, 3)
    b.line(-w * 0.35, -h * 0.59, -1, -h * 0.83, ivory, 2)
    timber(b, -w * 0.5 - 8, 0, w + 16, 7)
  })
}
function arch(w: number, h: number) {
  return `M${-w / 2} 0V${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0Z`
}
function wall(b: Brush, x: number, y: number, w: number, h: number) {
  const r = random(x + h)
  b.rect(
    x,
    y,
    w,
    h,
    b.grad(x, y, w, 0, '#f8b765', '#ffefb5', '#fed58a', '#c77b47', '#844335'),
    ink,
    5,
  )
  b.rect(x, y, w, 34, b.grad(x, y, 0, 34, '#462132b0', '#94382400'))
  for (let i = 0; i < (w * h) / 290; i++)
    b.rect(
      x + 3 + r() * (w - 20),
      y + r() * (h - 6),
      6 + r() * 12,
      4 + r() * 3,
      r() < 0.55 ? '#a54a3035' : '#ffffd444',
    )
  for (const u of [x + 6, x + w - 15]) b.rect(u, y, 9, h, trim, dark)
  timber(b, x - 5, y + h - 13, w + 10, 14)
}
function pipe(b: Brush, x: number, y: number, w: number, h: number) {
  b.rect(
    x,
    y,
    w,
    h,
    b.grad(x, y, w, 0, dark, '#d77538', '#ffd988', '#c46337', dark),
    ink,
    3,
  )
  for (let j = 7; j < h; j += 39) timber(b, x - 3, y + j, w + 6, 8)
  timber(b, x - 6, y - 6, w + 12, 10)
  b.oval(x + w * 0.5, y - 6, w * 0.5 + 6, 5, ink, brass)
}
export function drawHouse(b: Brush, season: number) {
  const snow = season === 3
  const vines = [
    ['#386548', '#70a951', '#acd962', '#e3e883'],
    ['#264339', '#427359', '#9abd48', '#dcc94b'],
    ['#762e2c', '#c24925', '#eb832c', '#f5ba42'],
  ]
  panes.length = 0
  const r = random(493)
  b.oval(0, 1, 286, 26, '#172e4272')
  pipe(b, -68, -488, 31, 268)
  pipe(b, -23, -447, 19, 245)
  pipe(b, 192, -349, 24, 207)
  // A brass telescope, sighting rails and a cylindrical observatory.
  b.at(
    133,
    -372,
    () => {
      b.rect(
        0,
        -14,
        116,
        28,
        b.grad(0, -14, 0, 28, '#214059', '#78b6b6', '#2a5470', '#142a38'),
        ink,
        4,
      )
      for (const u of [36, 61, 97, 113]) b.rect(u, -19, 10, 38, brass, ink, 3)
      b.oval(122, 0, 8, 17, '#8ce4ed', dark, 4)
      b.oval(124, -6, 3, 6, ivory)
    },
    1,
    -0.45,
  )
  wall(b, 16, -395, 151, 282)
  for (const x of [46, 91, 137]) windowAt(b, x, -322, 25, 48)
  timber(b, 3, -307, 177, 14)
  for (let j = 0; j < 11; j++)
    b.line(8 + j * 16, -305, 8 + j * 16, -334, dark, 4)
  timber(b, 0, -339, 184, 7)
  roof(b, 90, -404, 112, 140, false)
  wall(b, -210, -369, 120, 278)
  for (const x of [-177, -125]) windowAt(b, x, -284, 28, 54)
  roof(b, -150, -376, 87, 64)
  wall(b, 138, -213, 88, 212)
  windowAt(b, 185, -133, 32, 56)
  windowAt(b, 185, -42, 32, 55)
  roof(b, 184, -229, 99, 73, false)
  // Central gable and overhanging eaves.
  wall(b, -151, -233, 301, 230)
  roof(b, -4, -238, 207, 104)
  for (let i = 0; i < 3; i++) {
    const x = -96 + i * 96
    b.at(x, -251, () => {
      b.path('M-30 2V-40L0 -73L30 -40V2Z', '#ffdc93', dark, 4)
      b.path('M-39 -34L0 -80L39 -34L30 -31L0 -65L-30 -31Z', '#337f85', ink, 3)
      b.line(-37, -38, 0, -80, gold, 3)
    })
    windowAt(b, x, -255, 27, 38)
  }
  for (const u of [-71, 68]) {
    b.rect(u - 5, -224, 11, 207, trim, dark, 3)
    b.line(u, -135, u + (u > 0 ? 65 : -65), -200, dark, 9)
  }
  timber(b, -165, -137, 325, 15)
  for (const { x, y } of rooms)
    windowAt(b, x, y, y === -43 ? 39 : 36, y === -43 ? 58 : 50)
  b.oval(0, -187, 61, 61, '#234651', ink, 6)
  b.oval(0, -187, 55, 55, brass, dark, 3)
  b.oval(0, -187, 46, 46, ivory, dark, 5)
  for (let j = 0; j < 60; j++)
    b.at(
      0,
      -187,
      () => b.line(0, -42, 0, j % 5 ? -39 : -34, dark, j % 5 ? 1 : 4),
      1,
      (j * tau) / 60,
    )
  b.path('M-69 -124L-51 -143H51L69 -124V-111H-69Z', '#246774', ink, 4)
  timber(b, -78, -120, 155, 12)
  b.at(0, -7, () => {
    b.path(arch(91, 95), dark, ink, 7)
    b.path(arch(72, 88), '#254958', brass, 4)
    for (let x = -27; x < 30; x += 9) b.line(x, -5, x, -67, '#1a3243', 2)
    b.oval(0, -58, 17, 17, '#ffda72', ink, 4)
    b.line(-15, -58, 15, -58, trim, 3)
    b.line(0, -73, 0, -43, trim, 3)
    b.oval(25, -30, 5, 5, brass, ink)
  })
  for (let j = 0; j < 3; j++)
    timber(b, -56 - j * 7, -14 + j * 7, 112 + j * 14, 8)
  wall(b, -244, -146, 99, 145)
  roof(b, -199, -158, 84, 61, false)
  windowAt(b, -196, -65, 39, 59)
  for (let j = 0; j < 3; j++) pipe(b, -265 + j * 16, -235 + j * 24, 13, 158)
  for (const [x, y] of [
    [-243, -46],
    [-140, -29],
    [147, -28],
    [216, -93],
    [-59, -298],
    [123, -279],
    [205, -152],
    [19, -325],
  ]) {
    if (snow) continue
    for (let i = 0; i < (season === 1 ? 42 : 30); i++) {
      const xx = x + (r() - 0.5) * 54,
        yy = y - r() * 22
      b.oval(
        xx,
        yy,
        3 + r() * 4,
        4 + r() * 7,
        vines[season][i % 4],
        undefined,
        1,
        r() * 4,
      )
      if (season < 2 && i % 4 === 0)
        b.oval(
          xx,
          yy,
          3,
          3,
          i % 8 ? (season === 0 ? '#ffaacc' : '#fa6141') : '#fff3cd',
        )
    }
  }
  if (snow) {
    for (const [x, y, w] of panes) {
      if (y !== -43 && y !== -42 && y !== -65) continue
      b.oval(x, y + 1, w * 0.64, 5, '#b3d3eb')
      b.oval(x - 2, y - 2, w * 0.6, 4, '#fffdf5')
    }
    for (const [x, y, w] of [
      [90, -411, 106],
      [-150, -381, 79],
      [-4, -244, 205],
      [184, -235, 94],
      [-199, -164, 79],
      [0, -122, 71],
    ]) {
      b.at(x, y, () => {
        b.path(`M${-w} 0Q0 31 ${w} 0`, undefined, '#a7c6e2', 13)
        b.path(`M${-w} -3Q0 28 ${w} -3`, undefined, '#fffaf3', 10)
      })
    }
  }
}
function gear(b: Brush, x: number, y: number, r: number, t: number) {
  b.at(
    x,
    y,
    () => {
      for (let j = 0; j < 16; j++)
        b.at(
          0,
          0,
          () => {
            b.rect(-4, -39, 8, 11, brass, ink, 2.5)
            if (j % 2 === 0) b.line(0, 0, 0, -29, trim, 7)
          },
          1,
          (j * tau) / 16,
        )
      b.oval(0, 0, 29, 29, '#0f293733', ink, 10)
      b.oval(0, 0, 29, 29, '#0000', brass, 6)
      b.oval(0, 0, 11, 11, trim, ink, 3)
      b.oval(0, 0, 5, 5, gold)
    },
    r / 40,
    t,
  )
}
export function mechanisms(b: Brush, f: Frame) {
  const { time: t, spin, hour, night, lights } = f
  smokeRings(b, f)
  for (let i = 0; i < 13; i++) {
    const p = mod(i / 13 + t * 0.18, 1)
    b.oval(
      -51 -
        p *
          (40 + f.weather.speed * 1.7) *
          Math.sin((f.weather.direction * Math.PI) / 180) +
        9 * Math.sin(p * 9),
      -501 - p * 214,
      9 + p * 40,
      8 + p * 35,
      `rgba(255,248,227,${0.46 * (1 - p) ** 2})`,
    )
  }
  for (const [x, y] of [
    [90, -553],
    [-150, -450],
  ]) {
    b.line(x, y, x, y - 35, ink, 3)
    b.oval(x, y - 35, 4, 4, brass, ink)
    const a = Math.sin(t * 4 + x) * 6
    b.at(x, y - 31, () =>
      b.path(
        `M0 0 Q19 ${-9 + a} 37 1L63 ${a}L50 10L62 ${19 + a} Q32 10 0 22Z`,
        '#f24c33',
        dark,
        2,
      ),
    )
  }
  b.c.save()
  for (const [x, y, w, h] of panes)
    b.at(x, y, () => {
      const room = rooms.findIndex((p) => p.x === x && p.y === y)
      b.c.globalAlpha = room < 0 ? f.hall : f.rooms[room]
      if (!b.c.globalAlpha) return
      b.path(arch(w, h), b.grad(0, -h, 0, h, '#ff9b32', '#fff8a5'), brass, 2)
      b.line(0, 0, 0, -h, dark, 3)
      b.line(-w / 2, -h * 0.48, w / 2, -h * 0.48, dark, 3)
      b.glow(0, -h * 0.5, 58 + Math.sin(t + x) * 5, '#ffac335e')
    })
  b.c.restore()
  if (f.garland) {
    for (const side of [-1, 1])
      b.at(0, 0, () => {
        b.c.scale(side, 1)
        b.path('M57 -141 Q101 -80 161 -134', undefined, ink, 2)
        for (let j = 0; j < 8; j++) {
          const p = (j + 0.5) / 8
          const x = 57 + 88 * p + 16 * p * p,
            y = -141 + 122 * p - 115 * p * p
          const color = ['#ffab59', '#ff6943', '#75eee4', '#fff2a1'][j % 4]
          b.line(x, y, x, y + 6, ink, 3)
          b.oval(x, y + 10, 4.8, 6.3, color, ink, 1.5)
          b.glow(x, y + 10, 17 + 5 * Math.sin(t * 4 + j), color + 'cc')
          b.oval(x - 1, y + 8, 1.5, 2, '#fff')
        }
      })
  }
  if (f.door > 0)
    b.at(0, -8, () => {
      b.c.clip(new Path2D(arch(72, 88)))
      b.c.scale(f.door, 1)
      b.rect(-36, -91, 72, 95, b.grad(0, -91, 0, 91, '#ff8230', '#fff29b'))
      b.rect(-28, -51, 38, 6, dark)
      b.rect(-22, -69, 7, 18, '#176753')
      b.rect(-10, -62, 7, 11, '#d84b32')
      b.rect(-35, -26, 70, 7, dark)
      b.oval(11, -35, 9, 11, trim)
      b.line(12, -46, 8, -64, '#366634', 3)
      b.oval(4, -58, 7, 4, '#377c38')
      b.oval(16, -64, 9, 5, '#4b8934')
    })
  for (const [angle, len] of [
    [hour / 12, 23],
    [hour % 1, 32],
    [t / 60, 36],
  ])
    b.at(
      0,
      -187,
      () =>
        b.line(
          0,
          5,
          0,
          -len,
          len === 36 ? '#bd3923' : ink,
          len === 36 ? 1.4 : 5,
        ),
      1,
      angle * tau,
    )
  b.oval(0, -187, 5, 5, brass, ink)
  gear(b, 162, -204, 43, -spin)
  gear(b, 213, -165, 27, spin * 1.6)
  gear(b, -198, -32, 26, spin)
  b.at(
    -150,
    -345,
    () => {
      for (let i = 0; i < 4; i++)
        b.at(
          0,
          0,
          () => {
            b.path('M-4 -24L-4 -126L-34 -119L-23 -36Z', ivory, dark, 3)
            b.path('M-4 -126L-4 -101L-31 -92L-34 -119Z', '#dc492c', dark, 2)
            b.line(0, 0, 0, -133, dark, 8)
            b.line(-1, 0, -1, -133, brass, 3)
            for (let i = 0; i < 6; i++)
              b.line(-3, -42 - i * 13, -23 - i * 1.7, -38 - i * 13, trim, 1.5)
          },
          1,
          (i * tau) / 4,
        )
      b.oval(0, 0, 21, 21, '#29707b', ink, 4)
      b.oval(0, 0, 14, 14, brass, ink, 3)
      b.oval(-3, -4, 6, 6, ivory)
    },
    1,
    spin,
  )
  b.at(
    -87,
    -137,
    () => {
      b.line(0, 0, 0, 53, ink, 3)
      b.oval(0, 25, 15, 19, lights ? '#ff4826' : '#c22d25', ink, 3)
      b.oval(0, 25, 8, 19, lights ? '#ffbd38' : '#e74426', trim)
      for (const j of [5, 43]) b.rect(-8, j, 16, 5, brass, dark)
      b.line(0, 48, 0, 63, '#e9411f', 5)
      if (lights) b.glow(0, 25, 60 + Math.sin(t * 3) * 6, '#ffab578c')
    },
    1,
    Math.sin(t * 2) * 0.11,
  )
  if (night > 0.1) b.glow(0, -188, 45, '#ffbb4755')
}
