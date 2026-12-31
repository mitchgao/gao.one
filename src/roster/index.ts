import type { CharacterDefinition } from '../engine/schema.ts'
import { characters } from '../engine/registry.ts'
import { face } from './art.ts'

function base(style: string) {
  return {
    skin: '#ffdaad',
    hairColor: '#302833',
    stats: { hp: 100, mp: 60, speed: 400, jump: 510 },
    mobility: [],
    skills: [],
    equipment: {},
    portrait: () => face(style),
    poses: [
      'idle',
      'walk',
      'hop',
      'wave',
      'stretch',
      'shelter',
      'watch',
      'takeoff',
      'rise',
      'apex',
      'fall',
      'glide',
      'land',
      'crouch',
      'cast',
    ],
    sounds: {},
  }
}
export const cast: CharacterDefinition[] = [
  {
    ...base('pilot'),
    id: 'pilot',
    stats: { hp: 110, mp: 60, speed: 395, jump: 510 },
    mobility: ['glide'],
    skills: ['plane', 'gust', 'lift'],
    equipment: { accessory1: 'compass' },
    name: ['Dad', '爸爸'],
    title: ['Pilot', '飞行家'],
    coat: '#23608c',
    hair: 'short',
    prop: 'satchel',
    action: 'plane',
    silver: 2047,
  },
  {
    ...base('runner'),
    id: 'runner',
    hairColor: '#573837',
    stats: { hp: 95, mp: 55, speed: 465, jump: 555 },
    mobility: ['double-jump'],
    skills: ['kite', 'sprint', 'vault'],
    equipment: { accessory1: 'wing' },
    name: ['Big Bro', '哥哥'],
    title: ['Runner', '追风者'],
    coat: '#f8a523',
    hair: 'tuft',
    prop: 'bag',
    action: 'kite',
    growth: [
      [0, 0.56],
      [2028, 0.64],
      [2031, 0.74],
      [2035, 0.87],
      [2039, 1],
    ],
  },
  {
    ...base('dreamer'),
    id: 'dreamer',
    stats: { hp: 120, mp: 80, speed: 365, jump: 530 },
    mobility: [],
    skills: ['bloom', 'breeze', 'pollen'],
    equipment: { accessory1: 'rose' },
    name: ['Mom', '妈妈'],
    title: ['Dreamer', '寻梦人'],
    coat: '#df4b5c',
    hair: 'long',
    prop: 'ribbon',
    height: 0.925,
    action: 'bloom',
    silver: 2051,
  },
  {
    ...base('star'),
    id: 'star',
    poses: [...base('star').poses, 'crawl'],
    stats: { hp: 85, mp: 95, speed: 380, jump: 610 },
    mobility: ['glide'],
    skills: ['spark', 'comet', 'orbit'],
    equipment: { accessory1: 'moon' },
    name: ['Little Bro', '弟弟'],
    title: ['Star', '小星星'],
    coat: '#41b4a2',
    hair: 'tuft',
    prop: 'bag',
    action: 'spark',
    growth: [
      [0, 0.37, { mode: 'crawl', speed: 185, jump: 300 }],
      [2028, 0.42],
      [2030, 0.56],
      [2032, 0.64],
      [2035, 0.74],
      [2039, 0.87],
      [2043, 0.97],
    ],
  },
]
export const roster = characters(cast)

export function growthAt(person: CharacterDefinition, year: number) {
  const stage = person.growth?.filter(([start]) => year >= start).at(-1)
  return { size: stage?.[1] ?? 1, movement: stage?.[2] }
}
