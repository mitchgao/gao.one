import type { MapDefinition, Text } from '../engine/schema.ts'
import { landing } from './index.ts'
import { quests } from '../engine/registry.ts'

export const zones = {
  pier: -2210,
  meadow: -1130,
  house: 0,
  drive: 1340,
  forest: 2380,
}
export const cottage = 356
export const rooms = [
  { x: -119, y: -43 },
  { x: 108, y: -43 },
  { x: -111, y: -156 },
  { x: 111, y: -156 },
]
export const mechanisms = {
  tower: [cottage, -247, 122],
  chimney: [305, -533, 78],
  scope: [566, -467, 98],
}
export const stops = {
  bell: { x: zones.pier, y: -243, size: 128 },
  balloon: { x: zones.meadow, y: -400, size: 283 },
  treehouse: { x: zones.forest, y: -290, size: 270 },
}
export const fixtures = {
  wings: zones.drive + 120,
  flash: zones.drive - 160,
  lamp: cottage - 87,
  mill: cottage - 150,
  door: cottage,
}
export const missions = {
  plane: -120,
  kite: -110,
  bloom: 0,
  spark: 0,
  mill: 262,
  lamp: 345,
  wings: zones.drive,
  flash: zones.drive,
  bell: zones.pier,
  balloon: zones.meadow,
  treehouse: zones.forest,
}
export const journal = quests([
  {
    id: 'lights',
    name: ['Little Lights', '拾光'],
    giver: 'hudson',
    objectives: Object.keys(missions).map((action) => ({
      map: landing.id,
      action,
      count: 1,
    })),
    rewards: { stars: 11, items: {} },
  },
]).get('lights')!
const labels: Record<string, Text> = {
  pier: ['Pier', '码头'],
  meadow: ['Meadow', '草地'],
  house: ['Cottage', '小屋'],
  drive: ['Garage', '车库'],
  forest: ['Forest', '树林'],
  wings: ['Model X', 'Model X'],
  flash: ['Model Y', 'Model Y'],
  lamp: ['Lantern', '灯笼'],
  mill: ['Mill', '风车'],
  door: ['Door', '门'],
  tower: ['Clock', '时钟'],
  chimney: ['Chimney', '烟囱'],
  scope: ['Telescope', '望远镜'],
  bell: ['Bell', '钟'],
  balloon: ['Balloon', '气球'],
  treehouse: ['Treehouse', '树屋'],
}
const points = {
  ...fixtures,
  ...Object.fromEntries(Object.entries(mechanisms).map(([id, [x]]) => [id, x])),
  ...Object.fromEntries(Object.entries(stops).map(([id, s]) => [id, s.x])),
}
const bounds = { left: -2650, right: 2690, bottom: -400, top: 1800 }
const hudson: MapDefinition = {
  ...landing,
  bounds,
  zones,
  physics: { gravity: 1100, speed: 400, jump: 510 },
  indoor: false,
  weather: true,
  lighting: 'solar',
  layers: [
    { shader: 'hudson-sky', parallax: 0.23 },
    { shader: 'hudson-bank', parallax: 1 },
  ],
  platforms: [
    { id: 'bank', kind: 'solid', x: bounds.left, end: bounds.right, y: 0 },
  ],
  climbs: [],
  water: [],
  spawns: { home: { x: -346, y: 0 }, portrait: { x: -212, y: 0 } },
  portals: [],
  npcs: [],
  interactables: [
    ...Object.entries(points).map(([id, x]) => ({
      id,
      x,
      y: 0,
      label: labels[id],
      action: id,
    })),
    ...rooms.map(({ x }, i) => ({
      id: 'window' + i,
      x: cottage + x,
      y: 0,
      label: ['Window', '窗灯'] as Text,
      action: 'window',
    })),
  ],
  anchors: { door: { x: cottage, y: 90 }, pier: { x: zones.pier, y: 0 } },
  emitters: [
    { effect: 'smoke', x: mechanisms.chimney[0], y: -mechanisms.chimney[1] },
  ],
  music: '/audio/hudson-pinwheel.mp3?v=2',
  sound: 'river',
  minimap: {
    accent: '#286766',
    markers: Object.entries(zones).map(([id, x]) => ({
      id,
      x,
      y: 0,
      label: labels[id],
    })),
  },
}
export default hudson
