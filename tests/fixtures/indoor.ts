import type { MapDefinition } from '../../src/engine/schema.ts'
import { landing } from '../../src/maps/index.ts'
// Schema sample only. No production loader, scenery or map assets.
const example: MapDefinition = {
  ...landing,
  id: 'fixture',
  name: ['Indoor test', '室内测试'],
  node: { x: 78, y: 52 },
  description: ['Two floors', '两层'],
  indoor: true,
  weather: false,
  lighting: 'artificial',
  physics: { gravity: 1000 },
  bounds: { left: 0, right: 800, top: 650, bottom: -50 },
  layers: [{ parallax: 1, paint: () => {} }],
  platforms: [
    { id: 'floor', kind: 'solid', x: 0, end: 800, y: 0 },
    { id: 'upstairs', kind: 'one-way', x: 300, end: 800, y: 160 },
    {
      id: 'elevator',
      kind: 'solid',
      x: 200,
      end: 300,
      y: 0,
      lift: { rise: 160, period: 8 },
    },
    {
      id: 'escalator',
      kind: 'slope',
      x: 0,
      end: 200,
      y: 0,
      endY: 160,
      conveyor: 35,
    },
  ],
  water: [],
  climbs: [{ kind: 'ladder', x: 340, y: 0, top: 160 }],
  spawns: { entry: { x: 420, y: 0 } },
  zones: { entry: 420 },
  portals: [
    {
      id: 'return',
      target: 'hudson',
      spawn: 'home',
      x: 430,
      y: 0,
      label: ['Return', '返回'],
    },
  ],
  npcs: [
    {
      id: 'clerk',
      label: ['Clerk', '店员'],
      dialogue: [['Hello', '你好']],
      x: 590,
      y: 160,
    },
  ],
  interactables: [
    { id: 'gate', x: 520, y: 0, action: 'travel', label: ['Gate', '出口'] },
  ],
  anchors: {},
  emitters: [],
  music: '',
  sound: 'quiet',
  minimap: { accent: '#225566', markers: [] },
}
export default example
