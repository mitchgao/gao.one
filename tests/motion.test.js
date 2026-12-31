import test from 'node:test'
import assert from 'node:assert/strict'
import { motion, solveLeg } from '../src/roster/motion.ts'
import { cast } from '../src/roster/index.ts'
const ground = {
  dt: 1 / 60,
  scale: 0.65,
  speed: 0,
  height: 0,
  velocity: 0,
  crouch: false,
  still: false,
  glide: false,
  mood: 'idle',
  look: 0,
  cast: 0,
}
test('ankles meet their targets, including deep crouches', () => {
  for (const [x, y] of [
    [-8, 105],
    [32, 65],
    [0, 74],
    [-61, 35],
  ]) {
    const { thigh, shin, ankle } = solveLeg(x, y)
    const angles = [thigh, thigh + shin].map((v) => (v * Math.PI) / 180)
    const projected = (fn) => 53 * (fn(angles[0]) + fn(angles[1]))
    assert.ok(Math.abs(projected(Math.cos) - y) < 1e-8)
    assert.ok(Math.abs(projected(Math.sin) + x) < 1e-8)
    assert.ok(Math.abs(thigh + shin + ankle) < 1e-8)
  }
})
test('each jump compresses, lifts, tucks and extends before landing', () => {
  for (const person of cast) {
    const pose = motion(person.id, 0)
    const idle = pose(ground)
    const path = []
    for (let i = 1; i <= 60; i++) {
      const t = i / 60
      path.push(
        pose({
          ...ground,
          height: 550 * t * (1 - t),
          velocity: 550 - 1100 * t,
        }),
      )
    }
    assert.equal(path[2].state, 'takeoff')
    assert.ok(path[2].hipY > idle.hipY + 25)
    assert.equal(path[10].state, 'rise')
    assert.equal(path[29].state, 'apex')
    assert.ok(path[29].legs[0].shin > path[58].legs[0].shin + 30)
    assert.equal(path[48].state, 'fall')
    assert.equal(path[59].state, 'land')
    assert.ok(pose(ground).hipY > idle.hipY + 10)
    for (let i = 0; i < 15; i++) pose(ground)
    assert.equal(pose(ground).state, 'idle')
  }
})
test('distinct strides, glide and double jump with reduced motion fallback', () => {
  const strides = cast.map(
    (c) => motion(c.id, 0)({ ...ground, speed: 365, dt: 0.06 }).hipY,
  )
  assert.equal(new Set(strides).size, 4)
  const fall = { ...ground, height: 75, velocity: -145 }
  assert.equal(motion('pilot', 0)({ ...fall, glide: true }).state, 'glide')
  for (const still of [true, false]) {
    const pose = motion('runner', 0)
    pose({ ...fall, still })
    const second = pose({ ...fall, velocity: 500, still })
    assert.equal(second.spin > 0, !still)
  }
})
