import { network } from '../engine/network.ts'
import type { MapNode, MapDefinition, MapConnection } from '../engine/schema.ts'
export const landing: MapNode & Pick<MapDefinition, 'region'> = {
  id: 'hudson',
  name: ['Hudson River', '哈德逊河畔'],
  node: { x: 50, y: 50 },
  description: ['A riverbank across from Manhattan.', '隔河遥望曼哈顿。'],
  region: {
    timezone: 'America/New_York',
    locale: 'en-US',
    calendar: ['US', 'CN'],
    coordinates: { x: -74.006, y: 40.7128 },
  },
}
export const connections: MapConnection[] = []
export const maps = network(
  [{ ...landing, load: () => import('./hudson.ts').then((m) => m.default) }],
  connections,
)
