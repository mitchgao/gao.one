import type { MapDefinition, Point, Platform } from './schema.ts'
export const limit = (x: number, min: number, max: number) =>
  Math.min(max, Math.max(min, x))
export function surface(p: Platform, x: number, time = 0) {
  const lift = p.lift
  return (
    p.y +
    (((p.endY ?? p.y) - p.y) * (x - p.x)) / (p.end - p.x) +
    (lift
      ? (lift.rise * (1 - Math.cos((2 * Math.PI * time) / lift.period))) / 2
      : 0)
  )
}
const covers = (p: Platform, x: number) => x >= p.x && x <= p.end
export function spawn(at: Point) {
  return {
    x: at.x,
    y: at.y,
    vx: 0,
    vy: 0,
    facing: 1,
    ground: '',
    grace: 0,
    buffer: 0,
    drop: '',
    climbing: false,
    crouched: false,
    extra: false,
  }
}
export type Body = ReturnType<typeof spawn>
export type Motion = {
  axis: number
  vertical: number
  jump: boolean
  double?: boolean
  glide?: boolean
}
export function advance(
  b: Body,
  map: MapDefinition,
  input: Motion,
  time: number,
  dt: number,
) {
  const {
    speed = 400,
    acceleration = 3000,
    friction = 4200,
    jump = 510,
    gravity = 1100,
  } = map.physics
  const { left, right, top, bottom } = map.bounds
  const { axis, vertical } = input
  const ground = map.platforms.find(
    (p) =>
      p.id === b.ground ||
      (!b.ground &&
        p.id !== b.drop &&
        !b.vy &&
        covers(p, b.x) &&
        Math.abs(surface(p, b.x, time) - b.y) < 0.01),
  )
  const ladder = map.climbs.find(
    (l) => Math.abs(l.x - b.x) < 24 && b.y >= l.y && b.y <= l.top,
  )
  const wet = map.water.some(
    (w) =>
      b.x >= w.x && b.x <= w.x + w.width && b.y >= w.y && b.y <= w.y + w.height,
  )
  b.crouched = !!ground && vertical < 0 && !input.jump && !ladder
  if (input.jump) b.buffer = 0.13
  if (ground) {
    b.grace = 0.1
    b.extra = !!input.double
    if (vertical < 0 && b.buffer > 0 && ground.kind === 'one-way') {
      b.drop = ground.id
      b.grace = b.buffer = 0
      b.vy = -90
    }
  }
  if (
    ladder &&
    !axis &&
    !input.jump &&
    (b.climbing ||
      (vertical > 0 && b.y < ladder.top) ||
      (vertical < 0 && b.y > ladder.y))
  ) {
    b.x = ladder.x
    b.vx = b.vy = 0
    b.ground = ''
    b.y = limit(b.y + vertical * speed * 0.6 * dt, ladder.y, ladder.top)
    b.climbing = b.y > ladder.y && b.y < ladder.top
    return
  }
  if (b.buffer > 0 && (b.grace > 0 || b.extra || b.climbing || wet)) {
    if (!b.grace) b.extra = false
    b.vy = wet ? jump * 0.6 : jump
    b.grace = b.buffer = 0
  }
  b.climbing = false
  b.buffer = Math.max(0, b.buffer - dt)
  b.grace = Math.max(0, b.grace - dt)
  const change = (axis ? acceleration : friction) * dt
  b.vx += limit(axis * speed - b.vx, -change, change)
  if (axis) b.facing = Math.sign(axis)
  const oldX = b.x
  b.x = limit(b.x + (b.vx + (ground?.conveyor ?? 0)) * dt, left, right)
  const oldY = b.y
  b.vy -= gravity * (wet ? 0.22 : 1) * dt
  if (wet || input.glide) b.vy = Math.max(wet ? -68 : -145, b.vy)
  b.y += b.vy * dt
  if (b.y >= top) {
    b.y = top
    b.vy = 0
  }
  b.ground = ''
  // Sweep the feet against the previous and current surface, including moving floors.
  for (const p of map.platforms) {
    if (!covers(p, b.x) || p.id === b.drop) continue
    const y = surface(p, b.x, time + dt)
    const riding = p === ground && b.vy <= 0
    if (
      (riding ||
        (oldY >= surface(p, limit(oldX, p.x, p.end), time) - 0.001 &&
          b.y <= y)) &&
      (!b.ground || y > b.y)
    ) {
      b.y = y
      b.vy = 0
      b.ground = p.id
    }
  }
  if (
    b.drop &&
    !map.platforms.some(
      (p) => p.id === b.drop && b.y >= surface(p, b.x, time) - 5,
    )
  )
    b.drop = ''
  if (b.y < bottom) Object.assign(b, spawn(Object.values(map.spawns)[0]))
}
