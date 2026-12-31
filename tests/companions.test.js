import assert from 'node:assert/strict'
import test from 'node:test'
import { follower, species } from '../src/pets/motion.ts'
import { dialogue, contextEvent } from '../src/engine/dialogue.ts'
import { lines, welcome } from '../src/roster/lines.ts'
import { migrate } from '../src/engine/save.ts'

test('pets track their own ground or flight path independently of jumps', () => {
  for (const id of ['dog', 'cat', 'bird']) {
    const follow = follower(id)
    for (let i = 0; i < 180; i++) {
      const pet = follow(1 / 60, i * 4, 1)
      if (id === 'bird') assert.ok(pet.height >= 233 && pet.height <= 259)
      else assert.equal(pet.height, 0)
      assert.ok(Math.abs(pet.x - i * 4) < 270)
    }
    const moved = follow(1 / 60, -1500, -1)
    assert.ok(Math.abs(moved.x + 1500) < 120)
    assert.equal(moved.facing, -1)
    const still = follow(1 / 60, 100, 1, true)
    assert.deepEqual(follow(1 / 60, 100, 1, true), still)
  }
})
test('dog follows immediately, cat pauses then catches up, bird scouts ahead', () => {
  const dog = follower('dog'),
    cat = follower('cat')
  for (const f of [dog, cat]) f(0, 0, 1)
  assert.ok(dog(1 / 60, 60, 1).pace > 0)
  assert.equal(cat(1 / 60, 60, 1).pace, 0)
  assert.ok(cat(1 / 60, 150, 1).pace > 0)
  assert.ok(follower('bird')(0, 0, 1).x > 0)
})
test('old saves and unknown pet choices default to the bird', () => {
  assert.equal(species('unknown'), 'bird')
  assert.equal(species('constructor'), 'bird')
  const load = (raw) => migrate(raw, [], 'metric', ['pilot'], 'hudson')
  assert.equal(load({}).pet, 'bird')
  assert.equal(load({ pet: 'cat', welcomed: true }).pet, 'cat')
  assert.equal(load({ welcomed: 'no' }).welcomed, false)
})
test('dialogue has both languages and avoids consecutive repeats', () => {
  const get = dialogue(lines, () => 0)
  for (const [id, en, zh] of welcome) {
    assert.ok(en && zh)
    for (const pool of Object.values(lines[id]))
      for (const line of pool) assert.ok(line[0] && line[1])
    assert.notEqual(get(id, 'talk'), get(id, 'talk'))
  }
  const scene = { x: 0, garage: 1340, weather: 'clear', night: 0, hour: 12 }
  for (const [overrides, event] of [
    [{ hour: 7 }, 'morning'],
    [{ night: 1 }, 'night'],
    [{ weather: 'flurry' }, 'snow'],
    [{ weather: 'rain' }, 'rain'],
    [{ x: 1280 }, 'car'],
  ]) {
    assert.equal(contextEvent({ ...scene, ...overrides }), event)
  }
})
