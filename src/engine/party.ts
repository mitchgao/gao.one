import { normalizeLook, type Look } from '../roster/wardrobe.ts'
import { nickname, type Save } from './save.ts'
import { startCast } from './registry.ts'
import { cast, roster, growthAt } from '../roster/index.ts'
import { abilities, gearItems, gearSlots, supplies } from '../roster/kits.ts'
import type { Stats } from './schema.ts'

export function partyState(save: Save, year = new Date().getFullYear()) {
  if (!roster.has(save.selected)) save.selected = cast[0].id
  let time = 0
  const members = cast.map((person) => {
    const record = save.roster[person.id]
    if (!save.starterGear) {
      const id = person.equipment.accessory1!
      save.inventory[id] ??= 1
      record.equipment.accessory1 ??= id
    }
    return {
      person,
      record,
      year,
      ...growthAt(person, year),
      hp: record.hp ?? Infinity,
      mp: record.mp ?? Infinity,
      busyUntil: 0,
      ready: new Map<string, number>(),
      boosts: new Map<string, { until: number; power: number }>(),
      kit: person.skills.map((id) => abilities.get(id)!),
      stats: { ...person.stats },
    }
  })
  for (const item of supplies) save.inventory[item.id] ??= 1
  save.starterGear = true
  type Member = (typeof members)[number]
  const active = () => members.find((m) => m.person.id === save.selected)!
  function sync(m: Member) {
    m.record.hp = m.hp = Math.min(m.hp, m.stats.hp)
    m.record.mp = m.mp = Math.min(m.mp, m.stats.mp)
  }
  function refresh(m: Member) {
    const stats = { ...m.person.stats }
    if (m.movement) {
      stats.speed = m.movement.speed
      stats.jump = m.movement.jump
    }
    stats.hp += (m.record.level - 1) * 5
    stats.mp += (m.record.level - 1) * 3
    for (const [slot, id] of Object.entries(m.record.equipment)) {
      if (gearSlots.get(id) !== slot) continue
      const bonus = gearItems.get(id)?.stats ?? {}
      for (const key of Object.keys(bonus) as (keyof Stats)[])
        stats[key] += bonus[key]!
    }
    m.stats = stats
    sync(m)
  }
  function updateYear(next: number) {
    for (const m of members) {
      Object.assign(m, { year: next }, growthAt(m.person, next))
      refresh(m)
    }
  }
  function displayName(id: string, zh: boolean) {
    return save.roster[id].nickname ?? roster.get(id)!.name[Number(zh)]
  }
  function rename(value: string) {
    active().record.nickname = nickname(value)
  }
  members.forEach(refresh)
  function owner(id: string) {
    const slot = gearSlots.get(id)
    return slot && members.find((m) => m.record.equipment[slot] === id)
  }
  function equip(id: string) {
    const m = active()
    const slot = gearSlots.get(id)
    if (!slot || !(save.inventory[id] > 0)) return false
    if (m.record.equipment[slot] === id) delete m.record.equipment[slot]
    else {
      if (owner(id)) return false
      m.record.equipment[slot] = id
    }
    refresh(m)
    return true
  }
  function gain(amount: number) {
    const m = active()
    m.record.xp += amount
    while (m.record.xp >= 100) {
      m.record.xp -= 100
      m.record.level++
      m.record.points++
      refresh(m)
      m.hp = m.stats.hp
      m.mp = m.stats.mp
      sync(m)
    }
  }
  function rank(id: string) {
    const n = active().record.skills[id]
    return Number.isInteger(n) &&
      n > 0 &&
      n <= (abilities.get(id)?.tiers.length ?? 0)
      ? n
      : 1
  }
  function train(id?: string) {
    const { kit, record } = active()
    if (!id) {
      for (const skill of kit) {
        record.points += rank(skill.id) - 1
        delete record.skills[skill.id]
      }
    } else {
      const skill = kit.find((s) => s.id === id)
      if (!skill || !record.points || rank(id) >= skill.tiers.length)
        return false
      record.points--
      record.skills[id] = rank(id) + 1
    }
    return true
  }
  function remaining(id: string) {
    return Math.max(0, (active().ready.get(id) ?? 0) - time)
  }
  function castSkill(index: number) {
    const m = active()
    const skill = m.kit[index]
    if (!skill || !startCast(m, skill, time)) return
    const power = skill.tiers[rank(skill.id) - 1].params.power
    const effect = skill.effect
    if (effect === 'heal' || effect === 'focus') {
      for (const ally of members) {
        if (effect === 'heal') ally.hp += power
        else if (ally !== m) ally.mp += power
        sync(ally)
      }
    } else if (effect !== 'launch') {
      const seconds = effect === 'glide' ? power : effect === 'jump' ? 8 : 6
      m.boosts.set(effect, { until: time + seconds, power })
    }
    sync(m)
    gain(10)
    return { skill, power }
  }
  function tick(dt: number) {
    time += dt
    for (const m of members) {
      m.mp = Math.min(m.stats.mp, m.mp + dt * 2)
      if (Math.floor(m.mp) !== Math.floor(m.record.mp!)) sync(m)
      for (const [id, b] of m.boosts) if (b.until <= time) m.boosts.delete(id)
    }
  }
  function land(speed: number) {
    if (speed < 680) return 0
    const m = active()
    m.hp -= 10
    const recovered = m.hp <= 0
    if (recovered) m.hp = m.stats.hp
    sync(m)
    return recovered ? 1 : -1
  }
  return {
    active,
    displayName,
    rename,
    wear(look: Look) {
      active().record.look = normalizeLook(look)
    },
    updateYear,
    members,
    owner,
    equip,
    gain,
    rank,
    train,
    castSkill,
    tick,
    remaining,
    land,
  }
}
