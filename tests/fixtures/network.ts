import { network } from '../../src/engine/network.ts'
import { landing } from '../../src/maps/index.ts'
import type { MapConnection, MapDefinition } from '../../src/engine/schema.ts'
export { landing }
export const edges: MapConnection[] = [
  {
    id: 'go',
    from: landing.id,
    to: 'fixture',
    departure: 'test',
    spawn: 'entry',
    direction: 'bidirectional',
    reverse: 'back',
    name: ['Out', '去程'],
    mode: 'ferry',
    durationMs: 300,
    transition: { style: 'fade' },
  },
  {
    id: 'back',
    from: 'fixture',
    to: landing.id,
    departure: 'return',
    spawn: 'home',
    direction: 'bidirectional',
    reverse: 'go',
    name: ['Back', '回程'],
    mode: 'ferry',
    durationMs: 300,
    transition: { style: 'fade' },
  },
]
export const maps = network(
  [
    {
      ...landing,
      node: { x: 24, y: 50 },
      load: async () => {
        const { default: home } = await import('../../src/maps/hudson.ts')
        return {
          ...home,
          portals: [
            {
              id: 'test',
              label: ['Test', '测试'],
              x: home.spawns.home.x,
              y: 0,
              target: 'fixture',
              spawn: 'entry',
            },
          ],
        } satisfies MapDefinition
      },
    },
    {
      ...landing,
      id: 'fixture',
      name: ['Indoor test', '室内测试'],
      node: { x: 78, y: 52 },
      load: () => import('./indoor.ts').then((m) => m.default),
    },
  ],
  edges,
)
