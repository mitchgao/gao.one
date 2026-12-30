import { Brush, Frame, clamp, mod, tau } from './brush'

// Four guide stars trace the family's roofline. Looking through the
// telescope reveals the much fainter strokes between them.
export function constellation(b: Brush, f: Frame) {
  const { width: w, baseline: y, night, time: t, watch } = f
  const reveal = clamp(watch * 2) * clamp(7 - watch)
  const visibility = Math.max(reveal, night * (1 - f.weather.cover * 0.86))
  if (visibility < 0.02) return
  const cx =
    w < 930
      ? -w * 0.14 - f.camera * 0.04
      : -Math.min(w / 2 - 155, 362 + 80 * clamp(f.camera / 356))
  const cy = (y - 255) * 0.28 - y
  b.at(
    cx,
    cy,
    () => {
      const c = b.c
      if (reveal > 0) {
        c.globalAlpha = reveal
        b.glow(0, 0, 158, '#0d3364ce')
        c.setLineDash([2, 5])
        b.path(
          'M-5 -70L4 -58M-63 -49Q0 -46 63 -49M-31 -36H31V-11H-31ZM-53 58V1H53V58L41 54M-19 18H19V43H-19Z',
          undefined,
          '#fff3b3bd',
          1.7,
        )
        c.setLineDash([])
      }
      for (const [i, [x, y]] of [
        [0, -66],
        [-63, -49],
        [63, -49],
        [0, 30],
      ].entries()) {
        const pulse = 0.84 + 0.16 * Math.sin(t * 2.2 - i * 1.3)
        c.globalAlpha = visibility * pulse
        b.glow(x, y, 12 + reveal * 20, '#ffda6399')
        b.at(
          x,
          y,
          () => b.path('M0 -9L2 -2L8 0L2 2L0 9L-2 2L-8 0L-2 -2Z', '#fffbd9'),
          0.46 + reveal * 0.7,
        )
      }
    },
    w < 930 ? 0.93 : 1.16,
  )
  // Brief automatic meteor at night, a small shower on demand.
  for (let i = 0; i < 5; i++) {
    const p = i === 0 ? mod(t + 8, 48) / 1.3 : (watch - i * 0.79) / 1.12
    if (p < 0 || p >= 1) continue
    const x =
      cx + Math.min(w * 0.27, 345) - p * Math.min(w * 0.52, 635) - i * 48
    b.at(x, cy - 87 + p * 156 + i * 14, () => {
      b.c.globalAlpha = Math.sin(p * Math.PI) * (i === 0 ? night : 1)
      b.line(
        0,
        0,
        146,
        -39,
        b.grad(0, 0, 146, -39, '#ffffce', '#fff0b100'),
        2.5,
      )
      b.glow(0, 0, 18, '#ffd56abd')
      b.oval(0, 0, 3, 3, '#fffedf')
    })
  }
}

export function smokeRings(b: Brush, f: Frame) {
  const wind = -Math.sin((f.weather.direction * Math.PI) / 180)
  for (let i = 0; i < 4; i++) {
    const u = (f.puff - i * 0.46) / 2.45
    if (u < 0 || u > 1) continue
    b.at(
      -51 + wind * 104 * u,
      -501 - 157 * u,
      () => {
        b.c.globalAlpha = Math.min(1, u * 10) * (1 - u * u)
        for (let j = 0; j < 22; j++) {
          const angle = (j * tau) / 22
          const x = Math.sin(angle),
            y = Math.cos(angle)
          b.oval(
            x * (22 + 22 * u),
            y * (10 + 13 * u),
            6 + (j % 4),
            5 + (j % 4),
            '#fff8e5ba',
          )
        }
        b.oval(0, 0, 22 + u * 22, 10 + u * 13, '#fff2cd15', '#fffce9', 3)
      },
      0.62 + u * 0.7,
      -wind * 0.22,
    )
  }
}
