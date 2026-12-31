import type { Equipment, Point } from './schema.ts'
export const key = 'gao.save'
type Member = {
  level: number
  xp: number
  points: number
  skills: Record<string, number>
  equipment: Equipment
}
export interface Save {
  version: 1
  roster: Record<string, Member>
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
    still?: boolean
    sound?: boolean
  }
  current?: Point & { map: string; camera: number }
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
  }
  const members = { ...old.roster }
  for (const id of roster)
    members[id] ??= { level: 1, xp: 0, points: 0, skills: {}, equipment: {} }
  const party = ids(old.party)
  return {
    ...old,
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
  const old = read(key)
  let units = null
  try {
    units = localStorage.getItem('gao.weatherUnits')
  } catch {}
  const data = migrate(old, read('gao.stars'), units, roster, home)
  let cleared = false
  function write() {
    if (cleared || old?.version > data.version) return
    try {
      localStorage.setItem(key, JSON.stringify(data))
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
