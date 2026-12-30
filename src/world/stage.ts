import { Brush, Frame, surface, mod, clamp } from './brush'
import { cottage, drawHouse, mechanisms } from './house'
import { ferry, tree, ground, wildflowers, cluster, lampPost } from './garden'
import { discoveries, sailboats } from './discover'
import { constellation } from './wishes'
import { sky } from './sky'

function bird(b: Brush, t: number, facing: number) {
  b.c.scale(facing, 1)
  const ink = '#493039'
  b.at(
    -15,
    3,
    () => {
      b.path('M0 2Q-17 -7 -40 2L-31 6L-36 12Q-18 5 0 13Z', '#ef4931', ink, 2.4)
      b.line(-27, 2, -26, 8, '#ffce59', 3)
    },
    1,
    Math.sin(t * 5) * 0.21,
  )
  for (const x of [-8, 7]) b.oval(x, 19, 7, 4, '#eb8230', ink)
  b.oval(0, 4, 22, 18, '#fff4d7', ink, 2.4)
  b.oval(0, 1, 22, 8, '#eb4929', ink, 2)
  b.path(
    'M-18 -14Q-21 -34 -9 -25Q-10 -40 5 -25Q24 -24 23 -6Q22 8 3 6Q-22 7 -18 -14Z',
    '#fffdf2',
    ink,
    2.4,
  )
  b.path('M17 -8L31 -4L18 0Z', '#ffbf33', ink)
  b.oval(11, -8, 3.5, 4.5, ink)
  b.oval(12, -10, 1.6, 1.6, '#fff')
  b.oval(3, -2, 4, 2, '#ffae82')
  b.line(-17, -12, 18, -22, '#713526', 5)
  for (const x of [0, 15]) {
    b.oval(x, -21, 8, 7, '#2b6878', ink, 4)
    b.oval(x, -21, 7, 6, '#4197ba', '#ffbd46', 2)
    b.line(x - 3, -21, x, -24, '#e3fffd', 2)
  }
  b.at(
    -14,
    7,
    () => {
      b.path(
        'M3 4Q-7 18 -24 4L-19 1Q-30 -5 -21 -7L-23 -11Q-10 -13 3 -3Z',
        '#fffad9',
        ink,
        2.4,
      )
      b.oval(-4, 1, 5, 5, '#f0ad46', ink)
    },
    1,
    Math.sin(t * 12) * 0.67,
  )
}
export function world(
  skyCanvas: HTMLCanvasElement,
  garden: HTMLCanvasElement,
  front: HTMLCanvasElement,
) {
  const background = sky(skyCanvas)
  const ctx = garden.getContext('2d')!,
    lit = front.getContext('2d')!
  const b = new Brush(ctx),
    a = new Brush(lit)
  const cache = new Map<string, HTMLCanvasElement>()
  let prev = '',
    layout = ''
  return function draw(
    f: Frame,
    player: { x: number; y: number; facing: number },
    active: Set<string>,
  ) {
    const {
      width: w,
      height: h,
      baseline: y,
      pixel: p,
      time: t,
      camera: x,
      night,
      season: s,
    } = f
    const key = [s, p].join(',')
    if (key !== prev) {
      cache.clear()
      prev = key
    }
    const position = [
      key,
      w,
      h,
      x,
      f.hour,
      f.weather.kind,
      f.weather.cover,
    ].join(',')
    background(f, layout !== position)
    layout = position
    const left = x - w / 2,
      right = x + w / 2
    for (const c of [ctx, lit]) {
      if (
        c.canvas.width !== Math.round(w * p) ||
        c.canvas.height !== Math.round(h * p)
      ) {
        c.canvas.width = Math.round(w * p)
        c.canvas.height = Math.round(h * p)
      }
      c.setTransform(p, 0, 0, p, 0, 0)
      c.clearRect(0, 0, w, h)
      c.lineJoin = 'round'
      c.lineCap = 'round'
      c.translate(w / 2, y)
    }
    constellation(a, f)
    const plane = mod(t * 42 + 215 - x * 0.11, w + 560) - w / 2 - 150
    b.at(
      plane,
      -y * 0.81 + Math.sin(t * 0.2) * 7,
      () => {
        b.rect(
          -226,
          0,
          210,
          2,
          b.grad(-226, 0, 210, 0, '#fffcea00', '#fffceab0'),
        )
        b.path(
          'M-22 -8L-16 -8L-9 -3H1L-5 -14H1L10 -3Q25 -4 26 1L11 4L1 16H-6L0 4L-17 3Z',
          '#fffcdf',
          '#34648a',
          1,
        )
        b.path('M-22 -8L-16 -8L-8 -2H-19Z', '#d53f28')
        if (Math.sin(t * 6) > 0.45) b.glow(3, -10, 8, '#ff5a31ef')
      },
      0.68,
      -0.064,
    )
    ferry(b, f)
    const used = new Set<string>()
    function sprite(
      id: string,
      u: number,
      v: number,
      width: number,
      height: number,
      paint: (brush: Brush) => void,
      k = 1,
      angle = 0,
    ) {
      if (u + (width * k) / 2 < left - 40 || u - (width * k) / 2 > right + 40)
        return
      used.add(id)
      if (!cache.has(id)) {
        const off = surface(
          width,
          height,
          Math.min(3, Math.max(0.95, p * Math.max(1, k))),
        )
        off.translate(width / 2, height)
        paint(new Brush(off))
        cache.set(id, off.canvas)
      }
      b.at(
        u,
        v,
        () =>
          ctx.drawImage(
            cache.get(id)!,
            -width / 2,
            -height,
            width + (id.startsWith('road') ? 1.6 / p : 0),
            height,
          ),
        k,
        angle,
      )
    }
    ctx.translate(-x, 0)
    lit.translate(-x, 0)
    if (active.has('bell')) sailboats(b, f)
    const sway = Math.sin(t * 1.5) * (0.006 + f.weather.speed * 0.00032)
    // Middle distance, riverbank and the raised walking trail.
    for (const [i, u] of [
      -1810, -1340, -993, -800, 789, 930, 1920, 2160, 2310, 2690, 2830, 3010,
      3230, 3450,
    ].entries()) {
      const k = [0.52, 0.76, 0.71, 1.22, 1.13, 0.74, 0.92][i % 7]
      sprite(
        'tree' + (i % 4),
        u + x * 0.13,
        -83,
        560,
        710,
        (q) => tree(q, s, 484 + (i % 4)),
        k,
        sway * Math.cos(i),
      )
    }
    for (
      let i = Math.floor((left - x * 0.06 - 200) / 160);
      i <= (right - x * 0.06 + 180) / 160;
      i++
    ) {
      const u = i * 160 + x * 0.06
      if (u < -1610 || (u > -595 && u < 90) || (u > 950 && u < 1810)) continue
      sprite(
        'hedge' + (i % 3),
        u,
        -77,
        357,
        164,
        (q) => cluster(q, 0, -52, 130, 62, s === 0 ? 1 : s, (i % 3) - 1),
        1,
        sway * 3,
      )
    }
    for (let i = Math.floor(left / 480); i <= right / 480; i++)
      sprite('road' + i, 240 + i * 480, 485, 480, 698, (q) => {
        q.c.translate(-240 - i * 480, -485)
        ground(q, i * 480, 480, s)
      })
    if (left < 690 && right > 20) {
      sprite('house', cottage, -27, 660, 690, (q) =>
        q.at(0, -33, () => drawHouse(q, s === 3)),
      )
      a.at(cottage, -60, () => mechanisms(a, f))
    }
    for (
      let i = Math.floor((left + x * 0.076) / 127) - 4;
      i <= (right + x * 0.076) / 127 + 4;
      i++
    ) {
      const u = i * 127
      for (const j of [0, 1]) {
        const place = j ? u - x * 0.076 : u
        if (
          !j &&
          (place < -1890 ||
            Math.abs(place - 356) < 95 ||
            (place > 900 && place < 1810))
        )
          continue
        sprite(
          'flowers' + (i % 5),
          place,
          j ? 149 : -20,
          198,
          136,
          (q) => q.at(0, -56, () => wildflowers(q, s, (i % 5) + 345)),
          j ? 1.16 : 0.79,
          sway * 7 * Math.sin(i + 1),
        )
      }
    }
    for (
      let i = Math.floor((left + x * 0.105 - 250) / 200);
      i <= (right + x * 0.105 + 250) / 200;
      i++
    ) {
      const u = i * 200 - x * 0.105
      sprite(
        'near' + (i % 4),
        u,
        368,
        440,
        300,
        (q) => cluster(q, 0, -113, 181, 93, s === 0 ? 1 : s, (i % 4) + 100),
        1.3 + 0.17 * Math.sin(i * 4),
        sway * 4,
      )
    }
    for (const u of [-2580, -1690, -562, 681, 1900, 2570]) {
      if (u > left - 120 && u < right + 120)
        a.at(u, -42, () => lampPost(a, t, night), 0.83)
    }
    for (const u of [-1810, -960, 1970]) {
      if (u < left - 170 || u > right + 170) continue
      a.at(u, -63, () => {
        a.line(0, 0, 0, -143, '#482c2c', 14)
        for (const i of [-1, 1])
          a.at(
            0,
            i === 1 ? -130 : -90,
            () => {
              a.c.scale(i, 1)
              a.path('M-46 -14L30 -16L53 0L30 16H-46Z', '#c97537', '#492e32', 4)
              a.path('M-14 0H14M6 -8L16 0L6 8', undefined, '#fff1ba', 5)
            },
            1,
            Math.sin(t + u) * 0.045,
          )
      })
    }
    discoveries(a, f, active)
    const bob = 5 * Math.sin(t * 3.6)
    a.oval(player.x, 16, clamp(25 - player.y * 0.08, 9, 25), 5, '#2c213b46')
    a.at(player.x, -51 - player.y + bob, () => bird(a, t, player.facing), 1.11)
    if (night > 0.24)
      a.glow(player.x - 5, -39 - player.y + bob, 56, '#ffdc5337')
    for (let i = 0; i < 37; i++) {
      const u = mod(i * 77.47 + t * 12, w + 90) - w / 2 - 45 + x,
        v = -56 - 95 * Math.sin(i * 351) ** 2 + 29 * Math.sin(t + i)
      const alpha = (0.55 + 0.45 * Math.sin(2.6 * t + i)) * night
      lit.globalAlpha = alpha
      a.glow(u, v, 11, '#f9ff69bc')
      a.oval(u, v, 2, 2, '#fffc8d')
    }
    lit.globalAlpha = 1
    for (const id of cache.keys()) if (!used.has(id)) cache.delete(id)
  }
}
