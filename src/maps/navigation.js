import { journey } from '../engine/network.ts'
import { layers } from '../engine/layers.ts'
import { atlas } from '../ui/atlas.ts'
import { spawn } from '../engine/physics.ts'
import { bird } from '../world/stage.ts'
import { Brush } from '../world/brush.ts'
const $ = (s) => document.querySelector(s)
export async function navigation(net, home, player, save, enter, fail) {
  const data = save.data
  function access() {
    return {
      visited: data.unlocked,
      items: Object.keys(data.inventory).filter((k) => data.inventory[k] > 0),
      level: data.roster[data.selected]?.level ?? 1,
      stars: data.stars,
      quests: data.completed ?? [],
      now: new Date(),
    }
  }
  const canvas = document.createElement('canvas')
  $('#air').after(canvas)
  const paint = layers(canvas, (c, b, t) => bird(new Brush(c), t, b.facing))
  const loading = $('#passage')
  function transition(edge) {
    loading.hidden = !edge
    loading.textContent = edge
      ? edge.name[Number(document.documentElement.lang === 'zh')]
      : ''
  }
  function prefetch(m) {
    const idle = () => net.prefetch(m.id)
    if (window.requestIdleCallback) window.requestIdleCallback(idle)
    else setTimeout(idle, 900)
  }
  function select(m) {
    const away = m.id !== home.id
    canvas.hidden = !away
    $('#stage').classList.toggle('away', away)
    document.body.classList.toggle('away', away)
    $('#stage').dataset.map = m.id
    prefetch(m)
  }
  const saved = data.current?.map
  const initial =
    net.nodes.get(saved)?.load &&
    data.unlocked.includes(saved) &&
    location.hash !== '#us'
      ? saved
      : home.id
  const session = await journey(
    net,
    initial,
    access,
    transition,
    (map, p, e) => {
      Object.assign(player, spawn(p))
      data.stars -= e.fare ?? 0
      if (!data.unlocked.includes(map.id)) data.unlocked.push(map.id)
      data.current = { map: map.id, ...p, camera: p.x }
      save.write()
      select(map)
      enter(p)
    },
  )
  select(session.map)
  const ui = atlas(net, session, player, fail)
  const near = new Set()
  return {
    session,
    ui,
    paint,
    check() {
      for (const e of net.edges) {
        if (e.from !== session.map.id || near.has(e.id)) continue
        const point = [
          ...session.map.portals,
          ...session.map.interactables,
        ].find((p) => p.id === e.departure)
        if (point && Math.abs(point.x - player.x) < 240) {
          near.add(e.id)
          net.prefetch(e.from, e.departure)
        }
      }
    },
  }
}
