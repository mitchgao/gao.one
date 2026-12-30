import { Brush, Frame, clamp, mod } from './brush'

// Wrap outside the viewport, including trails. Different depths move by
// different amounts when the viewer drags along the shore.
function lane(
  f: Frame,
  start: number,
  speed: number,
  depth: number,
  gap: number,
) {
  const span = f.width + gap
  return (
    mod(start + speed * f.time - depth * f.camera + span / 2, span) - span / 2
  )
}

const ink = '#203e59',
  ivory = '#fff9df'

function wake(b: Brush, t: number, length: number) {
  for (let i = 0; i < 10; i++) {
    const p = mod(t * 0.58 + i * 0.1, 1)
    const x = -length * (0.28 + 0.83 * p)
    const y = 2 + p * 6 * (i % 2 ? 1 : -0.6) + Math.sin(t * 4 + i)
    b.line(x, y, x - 8 - p * 12, y + 0.4, '#ecffffab', 1.6 - p)
  }
}

function kayak(b: Brush, t: number, hull: string, vest: string) {
  const phase = t * 3.25
  const reach = Math.cos(phase)
  const dip = Math.sin(phase)
  const shoulder = reach * 3 - 1
  const handX = shoulder + 5,
    handY = -16 + 2 * Math.cos(phase * 2)
  const paddle = () => {
    b.at(
      handX,
      handY,
      () => {
        b.line(-22, 0, 22, 0, ink, 2.1)
        for (const sign of [-1, 1]) {
          b.oval(sign * 23, 0, 6.8, 2.6, '#ffce50', ink, 1.1)
          b.line(sign * 23, -1, sign * 27, -1, ivory, 1)
        }
      },
      1,
      -0.75 * dip,
    )
  }
  b.oval(0, 2, 38, 3, '#13395e66')
  b.line(-25, 6 + dip, 4, 6 + dip, hull, 1.5)
  wake(b, t, 76)
  b.path(
    'M-42 -7Q-18 -4 -8 -8H13Q25 -5 43 -8Q37 0 21 0H-23Q-37 0 -42 -7Z',
    hull,
    ink,
    1.45,
  )
  b.line(-35, -5, -13, -5, ivory, 1.3)
  b.oval(1, -7, 12, 2, ink)
  if (dip > 0) paddle()
  b.at(
    shoulder,
    -20,
    () => {
      b.path('M-5 0Q-2 -3 4 -1L6 12H-6Z', vest, ink, 1.45)
      b.line(-3, 7, 4, 7, ivory, 1.4)
      b.oval(0, -5, 4.8, 5.3, '#ffcc92', ink, 1.4)
      b.path('M-5 -3Q-7 -12 1 -11Q5 -11 6 -7L8 -6H-1L-3 -2Z', ink, ink, 1)
      b.line(-4, -9, 3, -9, hull, 2)
    },
    1,
    reach * 0.22,
  )
  b.line(shoulder - 1, -18, handX - 3, handY + 3, ink, 3.5)
  b.line(handX - 3, handY + 3, handX + 4, handY, '#ffc996', 2.6)
  if (dip <= 0) paddle()
  // Each blade leaves a short-lived ring just after it enters the water.
  const ripple = mod(phase / Math.PI - 0.25, 1)
  const side = mod(phase / Math.PI - 0.25, 2) < 1 ? -1 : 1
  b.oval(
    side * 17 - ripple * 18,
    side * 3,
    2 + 8 * ripple,
    1.2 + ripple,
    '#ffffff24',
    '#ffffffad',
    1.4 - ripple,
  )
}

function sloop(b: Brush, f: Frame) {
  const heel = Math.sin(f.time * 1.7) * 0.045
  b.oval(0, 1, 29, 2, '#17487375')
  b.c.scale(-1, 1)
  wake(b, f.time, 48)
  b.at(
    0,
    -4,
    () => {
      b.line(0, 0, 0, -56, ink, 1.7)
      b.path('M-3 -52Q-23 -28 -25 -4L-3 -2Z', ivory, '#54748b', 1.2)
      b.path('M-3 -31L-15 -31L-20 -21L-3 -21Z', '#ff7653')
      b.path('M3 -45Q21 -22 23 -3L4 -4Z', '#ffdda0', '#66758b', 1.2)
      b.path('M0 -55L-13 -53L0 -49Z', '#ef4a36')
    },
    1,
    0.06 + heel,
  )
  b.path('M-30 -7H31L22 0H-21Z', ink, ivory, 1.4)
  for (let i = 0; i < 5; i++) {
    const x = Math.cos(f.time * 3 + i) * 3
    b.line(
      x - i - 5,
      4 + i * 3,
      x + 9,
      4 + i * 3,
      i === 2 ? '#ffb592b3' : '#fffde696',
      1.5,
    )
  }
}

function buoy(b: Brush, f: Frame, i: number) {
  const t = f.time + i * 1.72
  const x = -71 + i * 620 - f.camera * 0.48
  b.at(
    x,
    -204 + 2 * Math.sin(t * 2),
    () => {
      b.oval(0, 1, 14, 2, '#21496b7d', '#eeffff9c', 1)
      b.path('M-8 -6H8L5 0H-5Z', '#dc4c2c', ink, 1.3)
      b.path('M-4 -6L-2 -16H2L4 -6Z', ivory, ink, 1)
      b.rect(-3, -13, 6, 4, '#ff543c')
      const flash = clamp(2 - 7 * mod(t, 2.8)) * f.night
      b.oval(0, -17, 2, 2, flash > 0.3 ? '#fff391' : '#ec5138')
      if (flash) {
        b.c.globalAlpha *= flash
        b.glow(0, -17, 18, '#ff5715ff')
        for (let j = 0; j < 5; j++)
          b.line(
            -3 + Math.sin(t + j) * 3,
            3 + j * 3,
            4,
            3 + j * 3,
            '#ffb657',
            1.4,
          )
      }
    },
    0.86,
    0.12 * Math.sin(t * 2),
  )
}

export function river(b: Brush, f: Frame) {
  const { weather, time: t, night } = f
  const fair =
    weather.kind === 'clear' ||
    (weather.kind === 'cloud' && weather.cover < 0.75)
  const daylight = clamp(1 - night * 3)
  if (fair && daylight && weather.speed < 23) {
    const x = lane(f, -109, -14, 0.32, 400)
    b.at(
      x,
      -231 + Math.sin(t * 2),
      () => {
        b.c.globalAlpha = daylight
        sloop(b, f)
      },
      0.87,
    )
  }
  const center = Math.round((f.camera * 0.48) / 620)
  const count = Math.ceil(f.width / 1240)
  for (let i = center - count; i <= center + count; i++) buoy(b, f, i)
  ferry(b, f)
  if (!fair || !daylight || weather.speed >= 18 || (weather.temp ?? 20) < 8)
    return
  for (let i = 0; i < 2; i++) {
    const x = lane(f, -Math.min(418, f.width * 0.35) + i * 120, 21, 0.68, 240)
    const clock = t + i * 1.24
    b.at(
      x,
      -178 - i * 10 + 1.1 * Math.sin(clock * 3),
      () => {
        b.c.globalAlpha = daylight
        kayak(b, clock, i ? '#ffbe26' : '#ff5736', i ? '#e94529' : '#ffd24f')
      },
      i ? 0.99 : 1.09,
    )
  }
}

function beacon(b: Brush, x: number, y: number, color: string) {
  b.glow(x, y, 9, color)
  b.oval(x, y, 1.7, 1.7, '#fffacc')
}

function airliner(b: Brush, f: Frame) {
  const t = f.time
  if (f.weather.cover < 0.7) {
    for (const v of [-5, 6])
      b.rect(
        -255,
        v,
        241,
        2.2,
        b.grad(-255, v, 241, 0, '#fffcea00', '#fffceacc'),
      )
  }
  b.path(
    'M-29 -12L-22 -12L-12 -4H-2L-9 -18H-3L10 -4Q27 -5 32 1Q28 5 12 5L-3 19H-9L-1 5L-22 3Z',
    ivory,
    ink,
    1.4,
  )
  b.path('M-29 -12L-22 -12L-12 -4L-26 -3Z', '#db4930')
  b.path('M-24 1L28 2L11 5H-1L-22 3Z', '#68a7ca')
  for (let x = -16; x < 18; x += 4) b.oval(x, -1, 0.95, 0.95, ink)
  b.line(22, -2, 26, -1, ink, 2.3)
  for (const i of [-1, 1]) b.rect(-3, i * 11 - 2, 8, 4, '#d7edee', ink, 1)
  if (mod(t, 1.3) < 0.16) beacon(b, -6, 18, '#ff391aff')
  if (f.night > 0.3) beacon(b, 29, 1, '#fff7c2ce')
}

function helicopter(b: Brush, f: Frame) {
  const t = f.time
  const blade = Math.cos(t * 23) * 39
  // The tail rotor spins in profile. The main rotor is seen almost edge-on.
  for (const x of [-7, 12]) b.line(x, 7, x - 3, 15, ink, 2)
  b.path('M-21 15H17Q22 15 24 12', undefined, ink, 2.5)
  b.path('M-12 -5L-45 -9L-51 -18L-56 -18L-52 -5L-14 1Z', '#f36940', ink, 1.7)
  b.line(-41, -8, -42, -5, ivory, 3)
  b.at(
    -51,
    -8,
    () => {
      b.oval(0, 0, 9, 9, '#efffff44', ink, 1)
      b.line(-8, 0, 8, 0, ink, 1.8)
      b.line(0, -8, 0, 8, ivory, 1.5)
      b.oval(0, 0, 2, 2, '#faa832')
    },
    1,
    t * 29,
  )
  b.line(0, -9, 0, -19, ink, 3)
  b.rect(-11, -15, 17, 6, '#cf5235', ink, 1.3)
  b.path(
    'M-18 -6Q-16 -11 -7 -12H9Q22 -12 27 3Q26 11 9 10H-5Q-18 8 -18 -6Z',
    '#ff622b',
    ink,
    1.8,
  )
  b.path(
    'M7 -10Q20 -12 25 1H9ZM3 -10L5 1H-6V-10Z',
    b.grad(0, -10, 0, 12, '#b6e9f1', '#316783', '#19334b'),
    ink,
    1.4,
  )
  b.line(-15, 2, 22, 5, ivory, 2.6)
  b.oval(0, -19, 40, 2, '#1833533b')
  b.line(-blade, -19, blade, -19, ink, 2.1)
  b.line(-blade, -19, -blade * 0.84, -19, ivory, 2)
  if (mod(t, 1.18) < 0.24) beacon(b, -53, -18, '#ff4124ff')
  if (f.night > 0.32) beacon(b, 24, 6, '#fffab4ff')
}

export function airTraffic(b: Brush, f: Frame) {
  const { time: t, baseline: y, weather, width: w } = f
  const sky = y - 255
  const plane = lane(f, -w * 0.36, 48, 0.11, 700)
  b.at(
    plane,
    -y + sky * 0.21 - plane * 0.065,
    () => {
      b.c.globalAlpha = weather.kind === 'fog' ? 0.24 : 1 - 0.38 * weather.cover
      airliner(b, f)
    },
    0.84,
    -0.065,
  )
  if (weather.kind === 'fog' || weather.speed >= 40) return
  // Keep the skyline's opening view clear of the Empire State crown,
  // including when reduced motion holds the helicopter in place.
  const x = lane(f, f.skyline === null ? 25 : w * 0.22, -67, 0.23, 1350)
  if (Math.abs(x) > w / 2 + 80) return
  b.at(
    x,
    -y + sky * 0.445 + 14 * Math.sin(t * 0.67) + 2 * Math.cos(t * 3),
    () => {
      b.c.scale(-1, 1)
      b.c.globalAlpha = 1 - weather.cover * 0.27
      helicopter(b, f)
    },
    0.84,
    0.045 + 0.034 * Math.sin(t * 0.7),
  )
}

function ferry(b: Brush, f: Frame) {
  const x = lane(f, -f.width * 0.32 - 180, 32, 0.55, 480)
  b.at(
    x,
    -211 + Math.sin(f.time * 2) * 2,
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
