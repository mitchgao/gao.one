import test from 'node:test'
import assert from 'node:assert/strict'
import { storage, key, migrate } from '../src/engine/save.ts'
import { partyState } from '../src/engine/party.ts'
import { cast } from '../src/roster/index.ts'
import { slots, wardrobe } from '../src/roster/wardrobe.ts'
const ids = cast.map((p) => p.id)
const fresh = (raw) => migrate(raw, ['plane'], 'metric', ids, 'hudson')

test('starter pins have one owner, transfer with stats and survive upgrades', () => {
  const data = fresh()
  const team = partyState(data)
  assert.equal(team.active().stats.mp, 75)
  assert.ok(team.equip('compass'))
  assert.equal(team.active().mp, 60)
  data.selected = 'runner'
  assert.ok(team.equip('compass'))
  assert.equal(team.active().stats.mp, 70)
  data.selected = 'pilot'
  assert.equal(team.equip('compass'), false)
  const loaded = fresh(JSON.parse(JSON.stringify(data)))
  const next = partyState(loaded)
  assert.equal(next.owner('compass').person.id, 'runner')
  assert.equal(next.owner('wing'), undefined)
  assert.deepEqual(loaded.quests.lights, ['plane'])
})
test('all twelve skills cost MP, respect cast time and retain individual cooldowns', () => {
  for (const id of ids)
    for (let i = 0; i < 3; i++) {
      const data = fresh()
      data.selected = id
      const team = partyState(data)
      const m = team.active()
      const before = m.mp
      const { skill } = team.castSkill(i)
      assert.equal(m.mp, before - skill.cost)
      assert.equal(team.castSkill((i + 1) % 3), undefined)
      data.selected = ids[(ids.indexOf(id) + 1) % 4]
      assert.ok(team.castSkill(0))
      data.selected = id
      team.tick(1)
      assert.equal(team.castSkill(i), undefined)
      team.tick(skill.cooldown)
      assert.ok(team.castSkill(i))
      assert.equal(m.record.xp, 20)
    }
})
test('upgrades, respec, party healing, recovery and timed boosts', () => {
  const data = fresh()
  const party = partyState(data)
  party.gain(200)
  assert.equal(party.train('spark'), false)
  party.train('plane')
  party.train('plane')
  assert.equal(party.castSkill(0).power, 150)
  assert.equal(party.active().boosts.get('speed').power, 150)
  party.tick(7)
  assert.equal(party.active().boosts.size, 0)
  party.train()
  assert.equal(party.active().record.points, 2)
  assert.equal(party.rank('plane'), 1)
  const pilot = party.active()
  party.land(750)
  data.selected = 'dreamer'
  party.castSkill(0)
  assert.equal(pilot.hp, pilot.stats.hp)
  party.active().hp = 5
  assert.equal(party.land(800), 1)
  assert.equal(party.active().hp, party.active().stats.hp)
})
test('stale tabs cannot replace a save, undo reset or downgrade it', (t) => {
  const store = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
      removeItem: (k) => store.delete(k),
    },
  })
  t.after(() =>
    original
      ? Object.defineProperty(globalThis, 'localStorage', original)
      : delete globalThis.localStorage,
  )
  const open = () => storage(ids, 'hudson')
  const a = open(),
    b = open()
  a.data.quests.lights.push('plane')
  a.write()
  b.write()
  assert.deepEqual(open().data.quests.lights, ['plane'])
  open().reset()
  a.write()
  assert.equal(store.has(key), false)
  store.set(key, '{"version":2}')
  b.write()
  assert.equal(JSON.parse(store.get(key)).version, 2)
})

test('nickname and growth preserve the same member and gear', () => {
  const data = fresh()
  data.selected = 'star'
  const team = partyState(data, 2026)
  assert.equal(team.displayName('star', false), 'Little Bro')
  assert.equal(team.active().movement.mode, 'crawl')
  assert.equal(team.active().stats.jump, 345)
  team.rename('  Blue   Sky ')
  const restored = partyState(fresh(JSON.parse(JSON.stringify(data))), 2027)
  assert.equal(restored.displayName('star', true), 'Blue Sky')
  assert.equal(restored.displayName('runner', false), 'Big Bro')
  restored.updateYear(2028)
  assert.equal(restored.active().movement, undefined)
  assert.equal(restored.active().stats.jump, 655)
  assert.equal(restored.displayName('star', false), 'Blue Sky')
  restored.rename(' ')
  assert.equal(restored.displayName('star', true), '弟弟')
})

test('closet accepts registered styles only in their intended slots', () => {
  assert.equal(slots.length, 10)
  assert.equal(wardrobe.size, 22)
  for (const slot of slots)
    assert.ok([...wardrobe.values()].filter((i) => i.slot === slot).length >= 2)
  const data = fresh()
  assert.deepEqual(data.roster.pilot.look, {})
  data.roster.pilot.look = {
    hat: 'sailor',
    top: 'sailor',
    hand: 'invalid',
    unknown: 'specs',
  }
  assert.deepEqual(fresh(data).roster.pilot.look, { hat: 'sailor' })
})
test('cosmetics persist independently of gear bonuses, swaps and owners', () => {
  const data = fresh()
  const team = partyState(data)
  const base = { ...team.active().stats }
  team.wear({ shoes: 'sneaker' })
  assert.deepEqual(team.active().stats, base)
  assert.ok(team.equip('runners'))
  assert.equal(team.active().stats.speed, base.speed + 24)
  assert.ok(team.equip('springs'))
  assert.equal(team.active().stats.speed, base.speed)
  assert.equal(team.active().stats.jump, base.jump + 32)
  assert.ok(team.equip('flask'))
  data.selected = 'runner'
  assert.equal(team.equip('springs'), false)
  assert.ok(team.equip('runners'))
  team.wear({ shoes: 'sneaker' })
  data.selected = 'pilot'
  const restored = partyState(fresh(JSON.parse(JSON.stringify(data))))
  assert.equal(restored.active().stats.mp, base.mp + 10)
  assert.equal(restored.active().stats.jump, base.jump + 32)
  assert.deepEqual(restored.active().record.look, { shoes: 'sneaker' })
})
