import { test } from 'node:test'
import assert from 'node:assert/strict'
import { maps as shipped, landing } from '../src/maps/index.ts'
import { maps, edges } from './fixtures/network.ts'
import {
  allowed,
  route,
  journey,
  validateWorld,
} from '../src/engine/network.ts'
import { spawn, advance } from '../src/engine/physics.ts'
import { ticker, step } from '../src/engine/loop.ts'
import { viewport } from '../src/engine/camera.ts'
import { migrate } from '../src/engine/save.ts'
import {
  characters,
  skills,
  items,
  holidays,
  startCast,
} from '../src/engine/registry.ts'
import { cast } from '../src/roster/index.ts'
const a = await maps.load('hudson')
const b = await maps.load('fixture')
const access = {
  level: 1,
  stars: 0,
  items: [],
  visited: ['hudson'],
  quests: [],
  now: new Date('2026-12-14T18:00Z'),
}
test('Hudson alone ships, portals and transport endpoints are validated', async () => {
  const all = await Promise.all(
    [...shipped.nodes.keys()].map((id) => shipped.load(id)),
  )
  assert.deepEqual(
    all.map((m) => m.id),
    ['hudson'],
  )
  validateWorld(all, shipped.edges, landing.id)
  validateWorld([a, b], edges, a.id)
  for (const mutate of [
    (c, d) => (c.portals[0].spawn = 'oops'),
    (c, d) => (c.portals[0].target = 'oops'),
    (c, d) => (d.spawns.entry.y = 160),
    (c, d) => (d.spawns.entry.x = -60),
    (c, d, e) => (e[0].departure = 'missing'),
    (c, d, e) => (e[1].reverse = 'go2'),
    (c, d, e) => (e[0].to = 'absent'),
    (c, d, e) => (e[1].spawn = 'absent'),
  ]) {
    const c = structuredClone(a),
      d = { ...b, spawns: structuredClone(b.spawns) },
      e = structuredClone(edges)
    mutate(c, d, e)
    assert.throws(() => validateWorld([c, d], e, c.id))
  }
  assert.throws(
    () => validateWorld([...all, { ...b, portals: [] }], [], a.id),
    /orphan/,
  )
})
test('lazy journey serializes transitions, enters on solid ground and returns', async () => {
  const events = []
  const trip = await journey(
    maps,
    'hudson',
    () => access,
    (e) => events.push(e?.id ?? 'ready'),
    (m, p) => events.push([m.id, p]),
  )
  assert.equal(trip.map, a)
  const promise = trip.travel(trip.departures('test')[0])
  assert.equal(trip.busy, true)
  assert.equal(await trip.travel(edges[0]), false)
  assert.equal(trip.map, a)
  await promise
  assert.equal(trip.map, b)
  await trip.travel(trip.departures('return')[0])
  assert.equal(trip.map, a)
  assert.deepEqual(events, [
    'go',
    ['fixture', b.spawns.entry],
    'ready',
    'back',
    ['hudson', a.spawns.home],
    'ready',
  ])
})
test('parallel departures, schedules, and locked multi-hop travel', () => {
  const c = { ...b, id: 'c', portals: [] }
  const flight = {
    id: 'fly',
    from: b.id,
    to: c.id,
    departure: 'gate',
    spawn: 'entry',
    direction: 'one-way',
    mode: 'flight',
    name: ['Flight', '航班'],
    durationMs: 200,
    transition: { style: 'fade' },
    unlock: { item: 'ticket' },
    schedule: { hours: [8, 19], weekdays: [1] },
  }
  const links = [
    ...edges,
    flight,
    {
      ...edges[0],
      id: 'bus',
      direction: 'one-way',
      reverse: undefined,
      mode: 'bus',
    },
  ]
  validateWorld([a, b, c], links, a.id)
  const find = (state) => route(links, a.id, c.id, (e) => allowed(e, state, b))
  assert.equal(find(access), null)
  const ready = { ...access, items: ['ticket'] }
  assert.deepEqual(
    find(ready).map((e) => e.mode),
    ['ferry', 'flight'],
  )
  assert.equal(find({ ...ready, now: new Date('2026-12-14T06:00Z') }), null)
  assert.equal(route(links, c.id, a.id), null)
})
function simulate(body, ticks, input = {}, map = b) {
  for (let i = 0; i < ticks; i++)
    advance(
      body,
      map,
      { axis: 0, vertical: 0, jump: false, ...input },
      i * step,
      step,
    )
  return body
}
test('fixed step, sweep, one-way jump and drop, climb, slope and lift', () => {
  let ticks = 0
  const tick = ticker(() => ticks++)
  for (let i = 0; i < 144; i++) tick(1 / 144)
  assert.equal(ticks, 60)
  const p = spawn({ x: 460, y: 0 })
  p.vy = 630
  simulate(p, 60)
  assert.equal(p.y, 160)
  simulate(p, 1, { jump: true, vertical: -1 })
  simulate(p, 60)
  assert.equal(p.y, 0)
  p.x = 340
  simulate(p, 20, { vertical: 1 })
  assert.equal(p.y, 80)
  simulate(p, 20, { vertical: -1 })
  assert.equal(p.y, 0)
  const slope = simulate(spawn({ x: 100, y: 80 }), 10)
  assert.ok(slope.y > 80)
  const lift = spawn({ x: 250, y: 0 })
  lift.ground = 'elevator'
  assert.equal(simulate(lift, 240).y, 160)
  const v = viewport(3840, 2160, 3)
  assert.ok(v.width * v.height * v.pixel ** 2 <= 9000001)
})
test('jump grace, buffered landing and friction', () => {
  const grace = spawn({ x: 404, y: 14 })
  grace.grace = 0.05
  simulate(grace, 1, { jump: true })
  assert.ok(grace.vy > 0)
  const p = spawn({ x: 490, y: 1 })
  simulate(p, 1, { jump: true })
  simulate(p, 5)
  assert.ok(p.vy > 0)
  simulate(p, 25, { axis: 1 })
  simulate(p, 10)
  assert.equal(p.vx, 0)
})
test('migration keeps legacy discoveries, preferences and unknown future IDs', () => {
  const ids = cast.map((c) => c.id)
  const old = migrate(
    null,
    ['plane', 'bell', 'future'],
    'metric',
    ids,
    'hudson',
  )
  assert.equal(old.settings.units, 'metric')
  old.roster.pilot.skills.later = 3
  old.roster.later = old.roster.runner
  old.inventory.newItem = 4
  old.holiday = { mode: 'on', id: 'future' }
  const save = migrate(
    JSON.parse(JSON.stringify(old)),
    [],
    null,
    [...ids, 'guest'],
    'hudson',
  )
  assert.equal(save.roster.guest.level, 1)
  assert.deepEqual(save.quests.lights, ['plane', 'bell', 'future'])
  assert.equal(save.roster.pilot.skills.later, 3)
  assert.ok(save.roster.later)
  assert.equal(save.inventory.newItem, 4)
  assert.equal(save.holiday.id, 'future')
})
test('definition-only additions and skill resource and cooldown checks', async () => {
  const base = {
    id: 'sample',
    name: ['Test', '测试'],
    description: ['Test', '测试'],
    icon: 'M1 2L4 5',
  }
  const skill = {
    ...base,
    key: 'z',
    cost: 4,
    cooldown: 2,
    castTime: 0.3,
    effect: 'dash',
    params: { distance: 80 },
    tiers: [],
  }
  const guest = { ...cast[0], id: 'guest', skills: [skill.id] }
  assert.equal(characters([...cast, guest]).get('guest'), guest)
  assert.throws(() => characters([...cast, cast[0]]))
  assert.equal(skills([skill]).size, 1)
  assert.throws(() => skills([{ ...skill, cost: -1 }]))
  const coat = {
    ...base,
    category: 'top',
    source: 'shop',
    rarity: 'common',
    stackable: false,
    stats: {},
    flags: [],
    price: 0,
    layer: () => '<path/>',
  }
  assert.equal(items([coat]).size, 1)
  assert.throws(() => items([{ ...coat, price: -1 }]))
  let loads = 0
  const date = {
    ...base,
    rule: { type: 'fixed', month: 5, day: 1 },
    theme: 'flowers',
    window: [0, 1],
    priority: 1,
    greetings: [base.name],
    decorations: {},
    outfits: {},
    items: [],
    interactions: [],
    quests: [],
  }
  const get = holidays({
    sample: async () => {
      loads++
      return date
    },
  })
  assert.equal(loads, 0)
  assert.equal(await get('sample'), date)
  assert.equal(await get('sample'), date)
  assert.equal(loads, 1)
  await assert.rejects(
    holidays({ sample: async () => ({ ...date, window: [1, -1] }) })('sample'),
  )
  const actor = { mp: 9, ready: new Map(), busyUntil: 0 }
  assert.ok(startCast(actor, skill, 0))
  assert.equal(startCast(actor, skill, 1), false)
  assert.equal(actor.mp, 5)
  assert.ok(startCast(actor, skill, 2))
  assert.equal(startCast(actor, skill, 5), false)
  assert.equal(actor.mp, 1)
})
