import type { CharacterDefinition } from '../engine/schema.ts'
import { characters } from '../engine/registry.ts'
export function portrait(hair: string) {
  const long = hair === 'long'
  return `<g class="portrait">
 <path fill="var(--hair)" d="M52 34Q46 3 80 2Q117 2 107 41L94 50H63Z"/>
 <path fill="#ffc18e" d="M56 30Q47 25 50 37Q52 42 57 41Q63 54 79 54Q98 54 103 41Q111 42 110 32L105 30L100 16L58 14Z"/>
 <path fill="#ffdaad" stroke="none" d="M57 25Q54 52 81 51Q106 49 102 23Z"/>
 <path fill="var(--hair)" d="M54 33Q49 17 58 10Q67 -2 87 4Q109 4 106 34L99 29L98 21L95 24L90 15L90 22L86 20L83 15Q80 21 71 24L73 17L65 23L66 16L60 26L59 33Z"/>
 <path fill="#8c6861" opacity=".5" stroke="none" d="M58 17Q70 1 94 9L87 10L89 12L80 10L67 15L68 12Z"/>
 ${long ? '<path fill="var(--hair)" d="M57 19Q58 48 64 57L54 48L51 56L51 22ZM101 25Q106 39 95 55L106 49L109 58Q111 27 101 19Z"/>' : ''}
 <g class="gaze">
 ${[-1, 1]
   .map(
     (side) => `<g transform="translate(80 34) scale(${side} 1)">
 <path d="M7 -8Q11 -11 17 -8" fill="none"/>
 <ellipse cx="11" cy="0" rx="4.3" ry="6.2" fill="#382733"/>
 <ellipse cx="11" cy="2" rx="2.8" ry="3" fill="#945235" stroke="none"/>
 <circle cx="10" cy="-3" r="1.9" fill="white" stroke="none"/>
 </g>`,
   )
   .join('')}
 </g>
 <path stroke="#fa956f" stroke-width="3.5" d="M59 40H64M95 40H100"/>
 <path fill="#c55e47" d="M76 43Q80 45 84 43Q80 51 76 43Z"/>
 </g>`
}

function base() {
  return {
    skin: '#ffdaad',
    hairColor: '#302833',
    stats: { hp: 100, mp: 60, speed: 400, jump: 510 },
    mobility: [],
    skills: [],
    equipment: {},
    portrait,
    poses: ['idle', 'walk', 'hop', 'wave', 'stretch', 'shelter', 'watch'],
    sounds: {},
  }
}
export const cast: CharacterDefinition[] = [
  {
    ...base(),
    id: 'pilot',
    name: ['Pilot', '飞行家'],
    title: ['Pilot', '飞行家'],
    coat: '#446e84',
    hair: 'short',
    prop: 'satchel',
    action: 'plane',
    silver: 2047,
  },
  {
    ...base(),
    id: 'runner',
    name: ['Runner', '追风者'],
    title: ['Runner', '追风者'],
    coat: '#edac38',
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
    ...base(),
    id: 'dreamer',
    name: ['Dreamer', '寻梦人'],
    title: ['Dreamer', '寻梦人'],
    coat: '#ca5541',
    hair: 'long',
    prop: 'ribbon',
    height: 0.925,
    action: 'bloom',
    silver: 2051,
  },
  {
    ...base(),
    id: 'star',
    name: ['Star', '小星星'],
    title: ['Star', '小星星'],
    coat: '#63a89a',
    hair: 'tuft',
    prop: 'bag',
    action: 'spark',
    carrier: 'dreamer',
    growth: [
      [0, 0],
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
