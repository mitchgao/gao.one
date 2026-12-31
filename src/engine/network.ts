import type { MapDefinition, MapConnection, MapNode, Point } from './schema.ts'
import { index, check, lazy } from './registry.ts'
import { surface } from './physics.ts'
export function validateMap(m: MapDefinition) {
  index([m])
  const { left, right, bottom, top } = m.bounds
  const inside = (p: Point) =>
    p.x >= left && p.x <= right && p.y >= bottom && p.y <= top
  check(
    m.layers.every(
      (l) =>
        Number.isFinite(l.parallax) &&
        ('paint' in l ? typeof l.paint === 'function' : !!l.shader),
    ),
    m.id + ' layers',
  )
  check(
    m.node.x >= 0 &&
      m.node.x <= 100 &&
      m.node.y >= 0 &&
      m.node.y <= 100 &&
      m.region.locale &&
      m.region.timezone &&
      m.description.every(Boolean),
    m.id + ' metadata',
  )
  check(
    m.climbs.every((l) => inside(l) && l.top > l.y && l.top <= top) &&
      m.water.every((w) => inside(w) && w.width > 0 && w.height > 0),
    m.id + ' movement',
  )
  check(
    Object.values(m.physics).every((n) => Number.isFinite(n) && n > 0),
    m.id + ' physics',
  )
  check(
    left < right &&
      bottom < top &&
      Object.keys(m.spawns).length &&
      m.layers.length,
    m.id,
  )
  new Intl.DateTimeFormat(m.region.locale, { timeZone: m.region.timezone })
  const ids = new Set<string>()
  for (const p of m.platforms) {
    check(
      (p.kind !== 'slope' || p.endY !== undefined) &&
        p.id &&
        !ids.has(p.id) &&
        p.x < p.end &&
        inside(p) &&
        inside({ x: p.end, y: p.endY ?? p.y }) &&
        (!p.lift || p.lift.period > 0),
      'platform ' + p.id,
    )
    ids.add(p.id)
  }
  for (const [key, s] of Object.entries(m.spawns))
    check(
      inside(s) &&
        m.platforms.some(
          (p) =>
            p.kind !== 'one-way' &&
            !p.lift &&
            s.x >= p.x &&
            s.x <= p.end &&
            Math.abs(surface(p, s.x) - s.y) < 0.001,
        ),
      'spawn ' + key,
    )
  const points = [...m.portals, ...m.npcs, ...m.interactables]
  check(
    new Set(points.map((p) => p.id)).size === points.length &&
      points.every((p) => inside(p) && p.label.every(Boolean)),
    m.id + ' points',
  )
  check(
    Object.values(m.zones).every((x) => x >= left && x <= right),
    m.id + ' zones',
  )
}
export type Access = {
  items: string[]
  quests: string[]
  visited: string[]
  level: number
  stars: number
  now: Date
}
export function allowed(
  edge: MapConnection,
  a: Access,
  from: Pick<MapDefinition, 'region'>,
) {
  const u = edge.unlock
  if (
    (edge.fare ?? 0) > a.stars ||
    (u?.item && !a.items.includes(u.item)) ||
    (u?.quest && !a.quests.includes(u.quest)) ||
    (u?.level && u.level > a.level) ||
    (u?.visited && !a.visited.includes(u.visited))
  )
    return false
  if (!edge.schedule) return true
  const zone = from.region.timezone
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hour: 'numeric',
    hourCycle: 'h23',
    weekday: 'short',
  }).formatToParts(a.now)
  const hour = Number(parts.find((p) => p.type === 'hour')?.value)
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(
    parts.find((p) => p.type === 'weekday')!.value,
  )
  const {
    hours: [start, end],
    weekdays,
  } = edge.schedule
  return (
    (!weekdays || weekdays.includes(day)) &&
    (start <= end ? hour >= start && hour < end : hour >= start || hour < end)
  )
}
export function route(
  edges: MapConnection[],
  from: string,
  to: string,
  can = (e: MapConnection) => true,
) {
  const paths = new Map<string, MapConnection[]>([[from, []]])
  for (const [id, path] of paths) {
    if (id === to) return path
    for (const e of edges)
      if (e.from === id && !paths.has(e.to) && can(e))
        paths.set(e.to, [...path, e])
  }
  return null
}
export function validateWorld(
  maps: MapDefinition[],
  edges: MapConnection[],
  root: string,
) {
  const nodes = index(maps, validateMap),
    links = index(edges)
  check(nodes.has(root), root)
  for (const m of maps) {
    check(route(edges, root, m.id), 'orphan ' + m.id)
    for (const p of m.portals) {
      const target = nodes.get(p.target)
      check(
        target &&
          Object.hasOwn(target.spawns, p.spawn) &&
          edges.some(
            (e) =>
              e.from === m.id &&
              e.departure === p.id &&
              e.to === p.target &&
              e.spawn === p.spawn,
          ),
        'portal ' + p.id,
      )
    }
  }
  for (const e of edges) {
    const a = nodes.get(e.from),
      b = nodes.get(e.to)
    check(
      a &&
        b &&
        Object.hasOwn(b.spawns, e.spawn) &&
        e.durationMs >= 0 &&
        e.mode &&
        (e.fare ?? 0) >= 0,
      e.id,
    )
    check(
      a.interactables.some((p) => p.id === e.departure) ||
        a.portals.some(
          (p) =>
            p.id === e.departure && p.target === e.to && p.spawn === e.spawn,
        ),
      'departure ' + e.id,
    )
    if (e.direction === 'bidirectional') {
      const r = links.get(e.reverse ?? '')
      check(
        r &&
          r !== e &&
          r.reverse === e.id &&
          r.from === e.to &&
          r.to === e.from &&
          r.direction === e.direction &&
          r.mode === e.mode,
        'reverse ' + e.id,
      )
    } else check(!e.reverse, e.id)
  }
}
type Entry = MapNode & {
  load?: () => Promise<MapDefinition>
  region: MapDefinition['region']
}
export function network(entries: Entry[], edges: MapConnection[]) {
  const nodes = index(entries)
  const load = lazy(
    Object.fromEntries(
      entries.filter((n) => !n.future && n.load).map((n) => [n.id, n.load!]),
    ),
    validateMap,
  )
  const prefetch = (id: string, departure?: string) => {
    for (const e of edges)
      if (
        e.from === id &&
        nodes.get(e.to)?.load &&
        !nodes.get(e.to)?.future &&
        (!departure || e.departure === departure)
      )
        void load(e.to).catch(() => {})
  }
  return { nodes, edges, load, prefetch }
}
export async function journey(
  net: ReturnType<typeof network>,
  initial: string,
  access: () => Access,
  transition: (edge: MapConnection | null) => void,
  arrive: (m: MapDefinition, p: Point, edge: MapConnection) => void,
) {
  let current = await net.load(initial),
    busy = false
  function available(edge: MapConnection) {
    return (
      !net.nodes.get(edge.to)?.future &&
      allowed(edge, access(), net.nodes.get(edge.from)!)
    )
  }
  function departures(id: string) {
    return net.edges.filter(
      (e) => e.from === current.id && e.departure === id && available(e),
    )
  }
  async function travel(edge: MapConnection) {
    if (busy || !departures(edge.departure).includes(edge)) return false
    busy = true
    try {
      transition(edge)
      const [next] = await Promise.all([
        net.load(edge.to),
        new Promise((resolve) => setTimeout(resolve, edge.durationMs)),
      ])
      check(Object.hasOwn(next.spawns, edge.spawn), edge.id)
      arrive(next, { ...next.spawns[edge.spawn] }, edge)
      current = next
      return true
    } finally {
      busy = false
      transition(null)
    }
  }
  return {
    get map() {
      return current
    },
    get busy() {
      return busy
    },
    available,
    departures,
    travel,
  }
}
