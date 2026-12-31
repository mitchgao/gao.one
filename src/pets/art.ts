import { Brush } from '../world/brush.ts'
import type { Pose } from './motion.ts'
export function bird(b: Brush, t: number, facing: number, flap = 1) {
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
    Math.sin(t * 12) * 0.67 * flap,
  )
}
// Side view, paws rest at y=0. The diagonal pairs alternate stance and swing.
function paws(b: Brush, p: Pose) {
  const cat = p.kind === 'cat'
  const ink = '#432e38',
    fur = cat ? '#596281' : '#e69142',
    dark = cat ? '#39445f' : '#a2542c',
    cream = '#ffefd1'
  const { phase, pace, clock } = p
  const bob = pace * Math.cos(2 * phase) * (cat ? 1.5 : 3)
  b.c.scale(p.facing, 1)
  b.oval(0, 0, 37, 5, '#35223640')
  b.at(
    -23,
    -23 + bob,
    () => {
      const d = cat
        ? 'M0 3Q-20 -9 -16 -35Q-15 -52 -25 -45'
        : 'M0 2Q-23 0 -20 -21'
      b.c.lineCap = 'round'
      b.path(d, undefined, ink, 13)
      b.path(d, undefined, fur, 8)
      b.oval(cat ? -25 : -20, cat ? -45 : -21, 4, 4, cream)
    },
    1,
    Math.sin(clock * (cat ? 2 : 10)) * (cat ? 0.15 : 0.42),
  )
  function legs(near: boolean) {
    for (const side of [-1, 1]) {
      const stride = (near ? 1 : -1) * side * pace
      const x = side * 16,
        foot = x + stride * Math.sin(phase) * 11
      const y = -4 - 9 * Math.max(0, stride * Math.cos(phase))
      b.line(x, -22 + bob, foot, y, ink, 12)
      b.line(x, -22 + bob, foot, y, near ? fur : dark, 8)
      b.oval(foot + 1, y, 6, 4, near ? cream : dark, ink, 1.6)
    }
  }
  legs(false)
  b.oval(0, -23 + bob, 30, 15, fur, ink, 2.5)
  legs(true)
  const watch = cat && !pace ? Math.sin(clock * 1.7) : 0
  b.at(
    20,
    -39 + bob,
    () => {
      b.path('M-15 12L11 13L8 21L-13 17Z', cat ? '#ed6870' : '#299f9e', ink, 2)
      b.oval(5, 20, 4, 4, '#ffcf64', ink, 1.4)
      if (cat) b.path('M-20 -4L-20 -26L-3 -15L15 -25L18 -3Z', fur, ink, 2.4)
      else b.oval(14, -12, 8, 12, dark, ink, 2)
      b.oval(0, 0, 22, 18, fur, ink, 2.5)
      if (!cat)
        b.oval(
          -19,
          1,
          9,
          16,
          dark,
          ink,
          2,
          -0.2 + pace * Math.sin(phase) * 0.22,
        )
      else for (const x of [-7, 0, 7]) b.line(x, -16, x + 2, -10, dark, 3)
      b.oval(8, 8, cat ? 12 : 16, 9, cream, ink, 1.6)
      for (const x of [-3, 14]) {
        b.oval(x + watch * 2, -2, 3, 4, ink)
        b.oval(x + watch * 2 + 1, -3, 1.2, 1.4, 'white')
      }
      b.oval(10, 5, 4, 2.8, cat ? '#e67f86' : ink)
      if (cat) b.path('M-3 7L-22 4M-3 10L-20 13M18 9L28 6', undefined, ink, 1.4)
      else b.path('M8 12Q12 22 16 12Z', '#ec7880', ink, 1.6)
    },
    1,
    pace * 0.08 * Math.sin(phase) +
      (1 - pace) * 0.07 * Math.sin(clock * 2) +
      watch * 0.1,
  )
}

export function paintPet(b: Brush, p: Pose) {
  b.c.clearRect(0, 0, 336, 288)
  b.at(
    168,
    p.kind === 'bird' ? 150 : 252,
    () => {
      if (p.kind === 'bird')
        bird(
          b,
          p.clock,
          p.facing,
          Math.max(
            0,
            Math.min(1, 1.2 + Math.cos(p.clock * 1.7) * 1.8 + p.pace * 0.4),
          ),
        )
      else paws(b, p)
    },
    3,
  )
}
