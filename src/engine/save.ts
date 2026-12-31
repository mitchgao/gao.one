import { normalizeLook, type Look } from '../roster/wardrobe.ts'
import { species, type Species } from '../pets/motion.ts'
import type { Equipment, Point } from './schema.ts'
export const key = 'gao.save'
type Member = {
  level: number
  nickname?: string
  look: Look
  hudsonX?: number
  hp?: number
  mp?: number
  xp: number
  points: number
  skills: Record<string, number>
  equipment: Equipment
}
export interface Save {
  version: 1
  roster: Record<string, Member>
  welcomed?: boolean
  pet?: Species
  starterGear?: boolean
  party: string[]
  selected: string
  inventory: Record<string, number>
  stars: number
  unlocked: string[]
  completed: string[]
  quests: Record<string, string[]>
  holiday: { mode: 'auto' | 'on' | 'off'; id?: string }
  settings: {
    touch: 'auto' | 'on' | 'off'
    units: 'imperial' | 'metric'
    zh?: boolean
    sound?: boolean
  }
  current?: Point & { map: string; camera: number }
}
export function nickname(value: unknown) {
  if (typeof value !== 'string') return undefined
  return (
    Array.from(value.trim().replace(/\s+/gu, ' ')).slice(0, 16).join('') ||
    undefined
  )
}
function ids(x: unknown): string[] {
  return Array.isArray(x) ? x.filter((i) => typeof i === 'string') : []
}
function record(x: unknown) {
  return x && typeof x === 'object' && !Array.isArray(x) ? x : {}
}
export function migrate(
  raw: unknown,
  stars: unknown,
  units: string | null,
  roster: string[],
  home: string,
): Save {
  const old = record(raw) as Partial<Save>
  const settings = old.settings
  const quests = {
    ...record(old.quests),
    lights: ids(old.quests?.lights ?? stars),
    riverLights: ids(old.quests?.riverLights),
  }
  const members = { ...old.roster }
  for (const id of roster) {
    const m = members[id]
    members[id] = {
      ...m,
      level: Number.isSafeInteger(m?.level) && m.level > 0 ? m.level : 1,
      xp: Number.isSafeInteger(m?.xp) && m.xp >= 0 && m.xp < 100 ? m.xp : 0,
      points: Number.isSafeInteger(m?.points) && m.points > 0 ? m.points : 0,
      nickname: nickname(m?.nickname),
      look: normalizeLook(m?.look),
      hudsonX: Number.isFinite(m?.hudsonX) ? m.hudsonX : undefined,
      hp: Number.isFinite(m?.hp) && m.hp! > 0 ? m.hp : undefined,
      mp: Number.isFinite(m?.mp) && m.mp! >= 0 ? m.mp : undefined,
      skills: { ...m?.skills },
      equipment: { ...m?.equipment },
    }
  }
  const party = ids(old.party)
  return {
    ...old,
    welcomed: old.welcomed === true,
    pet: species(old.pet),
    version: 1,
    roster: members,
    party: party.length ? party : roster,
    selected: old.selected ?? roster[0],
    inventory: { ...old.inventory },
    stars: Number.isFinite(old.stars) ? old.stars! : 0,
    completed: ids(old.completed),
    unlocked: Array.from(new Set([home, ...ids(old.unlocked)])),
    quests,
    holiday: old.holiday ?? { mode: 'auto' },
    settings: {
      ...settings,
      touch:
        settings?.touch === 'on' || settings?.touch === 'off'
          ? settings.touch
          : 'auto',
      units: (settings?.units ?? units) === 'metric' ? 'metric' : 'imperial',
    },
  }
}
export function storage(roster: string[], home: string) {
  function read(k: string) {
    try {
      return JSON.parse(localStorage.getItem(k) ?? 'null')
    } catch {
      return null
    }
  }
  // A second tab may have saved, reset or upgraded since this page opened.
  let snapshot: string | null = null
  let old: Partial<Save> | null = null
  try {
    snapshot = localStorage.getItem(key)
    old = JSON.parse(snapshot ?? 'null')
  } catch {}
  let units = null
  try {
    units = localStorage.getItem('gao.weatherUnits')
  } catch {}
  const data = migrate(old, read('gao.stars'), units, roster, home)
  let cleared = false
  function write() {
    if (cleared || (old?.version ?? 0) > data.version) return
    try {
      if (localStorage.getItem(key) !== snapshot) return false
      const next = JSON.stringify(data)
      if (next === snapshot) return true
      localStorage.setItem(key, next)
      snapshot = next
      return true
    } catch {
      /* Private browsing */
    }
  }
  function reset() {
    cleared = true
    try {
      for (const k of [key, 'gao.stars', 'gao.weatherUnits'])
        localStorage.removeItem(k)
    } catch {}
  }
  return {
    data,
    write,
    reset,
    get cleared() {
      return cleared
    },
  }
}
