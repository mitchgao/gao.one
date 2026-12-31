import type {
  Named,
  CharacterDefinition,
  SkillDefinition,
  ItemDefinition,
  HolidayDefinition,
  QuestDefinition,
} from './schema.ts'

export function check(ok: unknown, detail: string): asserts ok {
  if (!ok) throw new Error('Invalid content: ' + detail)
}
export function index<T extends Named>(
  entries: readonly T[],
  validate?: (item: T) => void,
) {
  const result = new Map<string, T>()
  for (const entry of entries) {
    check(
      entry.id &&
        !result.has(entry.id) &&
        entry.name.length === 2 &&
        entry.name.every(Boolean),
      entry.id,
    )
    validate?.(entry)
    result.set(entry.id, entry)
  }
  return result
}
export function lazy<T extends Named>(
  loaders: Record<string, () => Promise<T>>,
  validate: (value: T) => void,
) {
  const cache = new Map<string, Promise<T>>()
  return (id: string) => {
    const load = loaders[id]
    check(Object.hasOwn(loaders, id) && load, 'missing loader ' + id)
    if (!cache.has(id)) {
      cache.set(
        id,
        load()
          .then((value) => {
            check(value.id === id, id)
            validate(value)
            return value
          })
          .catch((error) => {
            cache.delete(id)
            throw error
          }),
      )
    }
    return cache.get(id)!
  }
}
export function characters(list: CharacterDefinition[]) {
  const roster = index(list, (c) => {
    check(
      c.stats.hp > 0 &&
        c.stats.speed > 0 &&
        c.poses.length &&
        typeof c.portrait === 'function',
      c.id,
    )
    c.growth?.forEach(([year, h, movement], i, all) =>
      check(
        h >= 0 &&
          (i === 0 || year > all[i - 1][0]) &&
          (h || c.carrier) &&
          (!movement ||
            (h > 0 &&
              movement.speed > 0 &&
              movement.jump > 0 &&
              c.poses.includes(movement.mode))),
        c.id,
      ),
    )
  })
  for (const c of list)
    if (c.carrier)
      check(roster.has(c.carrier) && !roster.get(c.carrier)?.carrier, c.id)
  return roster
}
export const skills = (list: SkillDefinition[]) =>
  index(list, (s) =>
    check(
      s.icon &&
        s.key &&
        s.effect &&
        s.cost >= 0 &&
        s.cooldown >= 0 &&
        s.castTime >= 0,
      s.id,
    ),
  )
export const items = (list: ItemDefinition[]) =>
  index(list, (i) =>
    check(i.icon && i.category && i.price >= 0 && i.source, i.id),
  )
export const quests = (list: QuestDefinition[]) =>
  index(list, (q) =>
    check(
      q.objectives.length &&
        q.objectives.every((o) => o.map && o.action && o.count > 0),
      q.id,
    ),
  )
export const holidays = (
  loaders: Record<string, () => Promise<HolidayDefinition>>,
) =>
  lazy(loaders, (h) => {
    index([h])
    check(h.window[0] <= h.window[1] && h.theme && h.greetings.length, h.id)
    if (h.rule.type !== 'dates')
      check(
        h.rule.month >= 1 &&
          h.rule.month <= 12 &&
          ('day' in h.rule
            ? h.rule.day >= 1 && h.rule.day <= 31
            : Math.abs(h.rule.nth) <= 5 &&
              h.rule.nth !== 0 &&
              h.rule.weekday >= 0 &&
              h.rule.weekday <= 6),
        h.id,
      )
  })
// All times in simulation seconds. Failure never spends MP or starts a cooldown.
export function startCast(
  actor: { mp: number; busyUntil: number; ready: Map<string, number> },
  skill: SkillDefinition,
  now: number,
) {
  if (
    actor.mp < skill.cost ||
    actor.busyUntil > now ||
    (actor.ready.get(skill.id) ?? 0) > now
  )
    return false
  actor.mp -= skill.cost
  actor.busyUntil = now + skill.castTime
  actor.ready.set(skill.id, now + skill.cooldown)
  return true
}
