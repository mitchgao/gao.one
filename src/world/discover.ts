import { Brush, Frame, mod, tau } from './brush'

export const stops = {
  bell: { x: -2210, y: -243, size: 128 },
  balloon: { x: -1130, y: -400, size: 283 },
  treehouse: { x: 2380, y: -290, size: 270 },
}
const brown = '#532c29',
  brass = '#ed9741',
  cream = '#fff1b1',
  coal = '#1b3744'
export function discoveries(b: Brush, f: Frame, active: Set<string>) {
  const t = f.time
  for (const [name, { x, y, size }] of Object.entries(stops)) {
    if (Math.abs(f.camera - x) > f.width / 2 + 380) continue
    const on = active.has(name)
    b.at(x, y, () => {
      if (name === 'bell') {
        b.path('M-78 187V-70H74V187H57V-53H-61V187Z', '#b85b29', brown, 4)
        b.path(
          'M-90 -70Q-53 -66 0 -114Q49 -70 90 -70L76 -57H-76Z',
          '#278086',
          coal,
          5,
        )
        b.line(0, -61, 0, -29, coal, 7)
        b.at(
          0,
          -23,
          () => {
            b.oval(0, 62, 11, 16, brass, brown, 4)
            b.path(
              'M-51 57Q-32 42 -31 10C-31 -41 31 -41 31 10Q32 42 51 57Z',
              b.grad(-46, 0, 87, 0, '#bb5b20', '#fff78a', brass, '#b24920'),
              brown,
              5,
            )
            b.line(-33, 43, 33, 43, brown, 4)
            b.line(-26, 4, 26, 4, brown, 3)
            b.oval(0, 22, 8, 9, cream, brown, 2)
          },
          1,
          Math.sin(t * (on ? 5 : 2)) * (on ? 0.55 : 0.06),
        )
      } else if (name === 'balloon') {
        const bob = on ? -112 + Math.sin(t) * 35 : Math.sin(t * 1.6) * 10
        b.path(`M0 330Q64 230 0 ${bob + 84}`, undefined, cream, 3)
        b.at(
          0,
          bob,
          () => {
            for (const i of [-1, 1]) b.line(i * 52, 27, i * 24, 110, brown, 4)
            b.rect(-28, 103, 56, 37, brass, brown, 5)
            b.rect(-32, 99, 64, 10, cream, brown, 4)
            for (let i = -22; i <= 22; i += 11) b.line(i, 112, i, 135, brown)
            b.path('M-24 67C-178 -135 178 -135 24 67Z', '#e34930', brown, 5)
            b.path('M-17 66C-118 -132 118 -132 17 66Z', cream, brass, 3)
            b.path('M-10 65C-47 -130 47 -130 10 65Z', '#27a5a6', coal, 2)
            b.rect(-29, 61, 58, 15, coal, brass, 3)
            b.path(
              'M-77 -18Q-44 27 -24 -9Q0 30 24 -9Q44 27 77 -18',
              undefined,
              brass,
              4,
            )
            if (on || f.night > 0.4) b.glow(0, 71, 76, '#ffb435e5')
          },
          1,
          Math.sin(t) * 0.06,
        )
      } else {
        b.path(
          'M-81 228Q-53 212 -65 161L-89 77H91Q51 167 70 202L97 233Z',
          '#954530',
          brown,
          5,
        )
        b.path(
          'M-53 220Q-41 175 -66 85L-38 81L-23 204L24 135L37 79L48 82L33 185L50 220Z',
          '#cb7539',
        )
        b.rect(-100, -53, 200, 139, '#c76434', brown, 5)
        for (let i = -48; i < 86; i += 12) b.line(-98, i, 97, i, '#8c4028', 2)
        b.path('M-132 -50L0 -148L132 -50L122 -33H-122Z', '#266773', coal, 5)
        b.path('M-137 -52L0 -155L137 -52', undefined, brass, 7)
        b.path('M-102 -52L0 -126L102 -52', undefined, '#408695', 5)
        b.oval(0, -78, 24, 24, brown, brass, 4)
        b.oval(0, -78, 17, 17, cream, coal, 2)
        b.line(-17, -78, 17, -78, brown, 3)
        b.line(0, -94, 0, -61, brown, 3)
        b.rect(-125, 72, 250, 18, brass, brown, 5)
        for (let i = 0; i < 10; i++)
          b.line(-28, i * 16 + 99, 28, i * 16 + 99, brass, 7)
        for (const i of [-1, 1]) b.line(i * 28, 82, i * 31, 248, brown, 7)
        for (const x of [-62, 0, 62]) {
          b.oval(x, 8, 23, 31, on ? cream : coal, brass, 6)
          b.line(x, -21, x, 37, brown, 4)
          b.line(x - 22, 8, x + 22, 8, brown, 4)
          if (on) b.glow(x, 8, 63, '#ffba45ad')
        }
        for (const i of [-1, 1]) {
          b.path(
            `M${i * 115} -42Q${i * 240} 120 ${i * 379} -170`,
            undefined,
            coal,
            3,
          )
          for (let j = 0; j <= 16; j++) {
            const p = j / 16
            const u = i * (115 + 250 * p + 14 * p * p),
              v = -42 + 324 * p - 452 * p * p
            b.oval(u, v + 6, 6, 9, on ? cream : brass, brown, 2)
            if (on) b.glow(u, v + 6, 31 + 5 * Math.sin(t * 3 + j), '#ffe164cf')
          }
        }
      }
      const cy =
        (name === 'balloon' ? -103 : -size * 0.62 - 46) + Math.sin(t * 3) * 5
      if (!on)
        b.at(0, cy, () => {
          b.glow(0, 0, 33, '#fff36cca')
          b.path('M0 -15L5 -4L14 0L5 4L0 15L-5 4L-14 0L-5 -4Z', cream, brass, 2)
        })
    })
  }
}

// Boats stay behind the pier railings and share the river's world-space horizon.
export function sailboats(b: Brush, f: Frame) {
  for (let j = 0; j < 4; j++) {
    const p = mod(f.time * 0.058 + j * 0.25, 1)
    const u = -2210 + (p - 0.5) * 1390
    b.at(
      u,
      -236 + 14 * j + Math.sin(f.time * 2 + j) * 2,
      () => {
        b.oval(0, 15, 75, 4, '#ffffff80')
        b.line(-125, 18, -26, 13, cream, 2)
        b.line(0, 0, 0, -91, brown, 4)
        b.path('M-50 -7L-6 -86V-7Z', j % 2 ? '#ff5942' : '#28afb2', cream, 3)
        b.path('M5 -81L49 -8H5Z', cream, brown, 2)
        b.path('M-62 0H56L40 14H-39Z', coal, brass)
      },
      0.53 + j * 0.09,
    )
  }
}
