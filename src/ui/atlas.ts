import { route, type network, type journey } from '../engine/network.ts'
import type { MapConnection, Point } from '../engine/schema.ts'

const get = (id: string) => document.getElementById(id)!
export function atlas(
  net: ReturnType<typeof network>,
  trip: Awaited<ReturnType<typeof journey>>,
  player: Point,
  fail: () => void,
) {
  const dialog = get('atlas') as HTMLDialogElement
  const chart = get('chart')
  const close = () => dialog.close()
  get('atlasClose').onclick = close
  function take(edge: MapConnection) {
    close()
    void trip.travel(edge).catch(fail)
  }
  function near() {
    const m = trip.map
    return [...m.portals, ...m.interactables]
      .filter((p) => Math.hypot(p.x - player.x, p.y - player.y) < 120)
      .flatMap((p) => trip.departures(p.id))
  }
  function show(zh: boolean, options: MapConnection[] = []) {
    const lang = Number(zh)
    get('atlas-title').textContent = zh ? '世界地图' : 'World map'
    get('atlasClose').setAttribute('aria-label', zh ? '关闭' : 'Close')
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    line.setAttribute('viewBox', '0 0 100 100')
    line.setAttribute('preserveAspectRatio', 'none')
    chart.replaceChildren(line)
    const here = trip.map.id
    const buttons = get('departures')
    const result = get('itinerary')
    const soon = zh ? '即将开放' : 'Coming soon'
    function offer(edges: MapConnection[]) {
      buttons.replaceChildren()
      for (const e of edges) {
        const b = document.createElement('button')
        b.textContent = e.name[lang]
        b.onclick = () => take(e)
        buttons.append(b)
      }
    }
    const shown = new Set<string>()
    const rows = new Map<string, number>()
    for (const e of net.edges) {
      if (e.reverse && shown.has(e.reverse)) continue
      shown.add(e.id)
      const pair = [e.from, e.to].sort().join('/')
      const row = rows.get(pair) ?? 0
      rows.set(pair, row + 1)
      const a = net.nodes.get(e.from)!.node,
        b = net.nodes.get(e.to)!.node
      const path = document.createElementNS(line.namespaceURI, 'path')
      path.setAttribute('d', `M${a.x} ${a.y} L${b.x} ${b.y}`)
      path.setAttribute('stroke', trip.available(e) ? '#2a766f' : '#aab8b1')
      path.setAttribute('stroke-width', '.7')
      line.append(path)
      const badge = document.createElement('span')
      badge.textContent = e.icon ?? e.mode
      badge.style.left = (a.x + b.x) / 2 + '%'
      badge.style.top = (a.y + b.y) / 2 + '%'
      badge.style.marginTop = row * 2.5 + 'em'
      chart.append(badge)
    }
    for (const node of net.nodes.values()) {
      const b = document.createElement('button')
      b.style.left = node.node.x + '%'
      b.style.top = node.node.y + '%'
      const path = route(net.edges, here, node.id, trip.available)
      b.textContent = node.name[lang] + (node.future ? ' · ' + soon : '')
      b.setAttribute('aria-current', String(node.id === here))
      b.setAttribute('aria-disabled', String(!path || !!node.future))
      b.onclick = () => {
        result.textContent =
          node.description[lang] +
          ' ' +
          (node.future
            ? soon
            : !path
              ? zh
                ? '未解锁'
                : 'Locked'
              : path
                  .map(
                    (e) =>
                      (e.icon ?? e.mode) +
                      ' · ' +
                      e.name[lang] +
                      ' → ' +
                      net.nodes.get(e.to)!.name[lang],
                  )
                  .join(' · '))
        offer(
          net.edges.filter(
            (e) =>
              e.fastTravel &&
              e.from === here &&
              e.to === node.id &&
              trip.available(e),
          ),
        )
      }
      chart.append(b)
    }
    result.textContent = options.length
      ? zh
        ? '选择路线'
        : 'Choose a route'
      : trip.map.description[lang]
    offer(options)
    dialog.showModal()
  }
  return {
    show,
    interact(zh: boolean) {
      const choices = near()
      if (!choices.length) return false
      if (choices.length === 1) take(choices[0])
      else show(zh, choices)
      return true
    },
  }
}
