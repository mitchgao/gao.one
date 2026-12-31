import type { Text } from '../engine/schema.ts'

// The icon paths also identify empty sockets on the dressing stand.
export const sockets = {
  hat: [
    'Headwear',
    '头饰',
    'M2 16Q0 19 12 19T22 16L19 13Q19 4 12 4T5 13ZM5 13Q12 16 19 13',
  ],
  hair: ['Hair', '发型', 'M3 18Q-1 3 13 3T21 19L17 11L13 14L14 9Q10 14 7 12Z'],
  face: [
    'Eyewear',
    '眼镜',
    'M2 10H10V14Q6 20 2 14ZM14 10H22V14Q18 20 14 14ZM10 12H14M2 10L4 7M22 10L20 7',
  ],
  top: [
    'Tops',
    '上衣',
    'M8 4L2 8L5 13L7 12V21H17V12L19 13L22 8L16 4Q12 10 8 4Z',
  ],
  bottom: ['Bottoms', '下装', 'M6 3H18L21 21H14L12 12L10 21H3ZM6 7H18'],
  shoes: ['Shoes', '鞋子', 'M4 5H12L13 12Q23 12 22 19H3ZM3 16H21M11 10H8'],
  back: [
    'Back',
    '背饰',
    'M4 20V10Q4 5 12 5T20 10V20ZM9 5Q9 0 15 5M8 20V13H16V20M8 16H16',
  ],
  hand: [
    'Handheld',
    '手持',
    'M3 21L14 10M16 2L18 6L22 8L18 10L16 14L14 10L10 8L14 6Z',
  ],
  accessory: [
    'Neckwear',
    '颈饰',
    'M3 5Q12 12 21 5V11Q12 17 3 11ZM9 14L6 21H13L15 14',
  ],
  effect: [
    'Effects',
    '特效',
    'M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3ZM19 2V8M16 5H22',
  ],
} as const
export type Socket = keyof typeof sockets
export const slots = Object.keys(sockets) as Socket[]
export type Look = Partial<Record<Socket, string>>
export interface Style {
  id: string
  slot: Socket
  name: Text
  art: string
  color?: string
  trim?: string
}
const pieces: Style[] = []
function add(
  slot: Socket,
  id: string,
  name: Text,
  art: string,
  color?: string,
  trim?: string,
) {
  pieces.push({ slot, id, name, art, color, trim })
}
const star =
  '<path fill="#ffdc65" d="M0 -14L4 -5L14 -4L7 3L9 13L0 8L-9 13L-7 3L-14 -4L-4 -5Z"/>'
// Each item has its own local coordinates. Mounts in dress.ts bind it to the rig.
add(
  'hat',
  'sailor',
  ['Harbor cap', '海港水手帽'],
  `<path fill="#fff9df" d="M-53 8Q-78 -26 -24 -28Q9 -47 53 -24Q78 -15 54 8Z"/><path fill="#307795" d="M-56 1Q-3 -13 55 0L54 17Q6 6 -54 17Z"/><path fill="#173d5c" d="M-8 13Q27 7 54 14L78 21Q61 35 -8 13Z"/><circle cx="12" cy="0" r="16" fill="#fff3c1"/><g transform="translate(12 0) scale(.85)">${star}</g>`,
)
add(
  'hat',
  'berry',
  ['Berry beret', '莓果贝雷帽'],
  `<path fill="#4a9971" d="M-7 -20Q-25 -48 -2 -40L5 -22Q10 -45 33 -39Q24 -21 5 -19Z"/><path fill="#c62f51" d="M-56 15Q-78 -7 -43 -21Q-12 -37 36 -25Q75 -17 55 15Z"/><path fill="#ff6a72" d="M-47 2Q-53 -14 -13 -18Q-30 -8 -28 -1Z" stroke="none"/><path fill="#852542" d="M-54 9Q-6 -2 55 7V20Q4 10 -54 20Z"/><g transform="translate(-32 7) scale(.8)">${star}</g>`,
)
add(
  'hat',
  'royal',
  ['Sun crown', '晨光王冠'],
  `<path fill="#ffbc35" d="M-43 19L-56 -26L-20 -8L0 -38L20 -8L56 -26L43 19Z"/><path fill="#ffeb85" d="M-46 6H46V20H-46Z"/><path fill="#42c7ba" d="M0 -10L12 4L0 18L-12 4Z"/>`,
)
add(
  'hair',
  'chestnut',
  ['Chestnut waves', '栗色卷发'],
  `<path fill="#88442d" d="M-49 45Q-88 7 -47 -8Q-35 -35 -9 -17Q26 -39 47 -9Q77 -2 47 45L33 21Q13 39 3 17Q-2 37 -24 24L-41 51Z"/><path fill="none" stroke="#ef9e61" stroke-width="6" d="M-43 10Q-32 -4 -21 1M-7 2Q3 -8 16 -4"/>`,
)
add(
  'hair',
  'indigo',
  ['Midnight cut', '深蓝短发'],
  `<path fill="#34406f" d="M-48 54L-62 4L-48 6L-55 -13L-22 -5Q-5 -29 28 -22L19 -14Q62 -24 57 21L43 47L34 19L10 32L15 15Q-3 32 -32 34L-35 21Z"/><path fill="#778cca" stroke="none" d="M-39 11L-7 -6L-13 6L24 -5L-6 18L-9 10Z"/>`,
)
add(
  'face',
  'specs',
  ['Round frames', '圆框眼镜'],
  `<g fill="#81e6ed40" stroke-width="4"><circle cx="-22" r="19"/><circle cx="22" r="19"/><path d="M-4 -4Q0 -8 4 -4M-41 -3L-57 -8"/></g><path stroke="white" d="M-34 -6L-29 -11M10 -6L15 -11"/>`,
)
add(
  'face',
  'shades',
  ['Sunset shades', '落日墨镜'],
  `<path fill="#362d58" d="M-43 -10H43Q43 22 9 12L3 -4H-3L-9 12Q-43 22 -43 -10Z"/><path stroke="#ffc1a0" stroke-width="5" d="M-34 -4L-25 6M-25 -4L-20 1M12 -4L21 6"/>`,
)
add(
  'top',
  'tide',
  ['Sailor jacket', '水手外套'],
  `<path fill="#fff6dc" d="M-37 -35L-21 -45L5 -23L27 -45L40 -29L6 0Z"/><path fill="#e74d45" d="M5 -22L16 -9L8 -5L16 22L4 32L-4 21L0 -4L-7 -10Z"/><path stroke="#fff6dc" stroke-width="6" d="M-35 31H-6M17 31H37"/>`,
  '#166993',
  '#fff4d9',
)
add(
  'top',
  'pine',
  ['Forest parka', '松林夹克'],
  `<path fill="#ffc15e" d="M-36 -41L2 -30L35 -44L40 -26L4 -8L-38 -24Z"/><path stroke="#ffe7ae" d="M4 -9V45"/><path fill="#105c55" d="M-37 6H-6L-9 30H-37ZM15 6H36V30H15Z"/>`,
  '#288577',
  '#ffc15e',
)
add(
  'top',
  'peach',
  ['Peach knit', '蜜桃毛衣'],
  `<path fill="#fff1d8" d="M-40 -16H40V5L24 -3L10 7L-4 -3L-20 7L-34 -3L-40 4Z"/><path stroke="#9d364e" stroke-width="7" d="M-38 34H38"/>`,
  '#ed7771',
  '#ffe4b0',
)
for (const [id, en, zh, color, trim] of [
  ['denim', 'Blue denim', '海蓝牛仔裤', '#326695', '#a5dff2'],
  ['ochre', 'Trail pants', '山野工装裤', '#ae642d', '#ffce7d'],
])
  add(
    'bottom',
    id,
    [en, zh],
    `<path fill="${color}" d="M-17 0H17V43H-17Z"/><path fill="${trim}" d="M-16 8H7V30H-16ZM-16 8H7L-3 18Z"/><circle fill="#ffdc77" cx="-4" cy="16" r="2"/>`,
    color,
  )
for (const [id, en, zh, color, trim] of [
  ['sneaker', 'Cherry kicks', '樱桃球鞋', '#dc3b47', '#fff6ce'],
  ['boots', 'Rain boots', '柠檬雨靴', '#ffc337', '#337d81'],
])
  add(
    'shoes',
    id,
    [en, zh],
    `<path fill="${color}" d="M-15 -17H12L16 -1Q33 0 32 16H-15Z"/><path fill="${trim}" d="M-15 8L32 6V17H-15Z"/><path stroke="${trim}" stroke-width="5" d="M-11 -9H9M-4 -1H13"/>`,
    color,
  )
add(
  'back',
  'wings',
  ['Cloud wings', '云朵翅膀'],
  `<path fill="#fffbea" d="M26 14Q-28 11 -54 -55Q-55 -78 -31 -60Q-13 -41 27 -46Q61 -24 26 14Z"/><path fill="#a8e8ed" d="M37 -25Q6 -6 -34 -28Q-22 -6 -6 -2L-18 0Q9 25 33 11Z"/><g transform="translate(10 -24)">${star}</g>`,
)
add(
  'back',
  'pack',
  ['Trail pack', '远足背包'],
  `<rect x="-27" y="-44" width="55" height="80" rx="16" fill="#ba6139"/><rect x="-35" y="-52" width="70" height="23" rx="10" fill="#56b5a7"/><path fill="#ed9847" d="M-31 -8H3V23H-31Z"/><path fill="#ffe28a" d="M-20 -14H-9V2H-20Z"/>`,
)
add(
  'hand',
  'wand',
  ['Wishing wand', '许愿棒'],
  `<path stroke-width="8" d="M4 13L-30 -35"/><path stroke="#ffcc5f" d="M4 13L-30 -35"/><g transform="translate(-31 -37) scale(1.55)">${star}</g><circle fill="#fffbe4" cx="-31" cy="-37" r="6"/>`,
)
add(
  'hand',
  'flower',
  ['Daisy', '小雏菊'],
  `<path stroke="#267554" stroke-width="6" d="M3 8L-27 -37"/><path fill="#7db553" d="M-13 -13Q-42 -7 -42 -26Q-18 -30 -13 -13Z"/><path fill="white" d="M-40 -42Q-52 -63 -30 -52Q-10 -69 -12 -43Q8 -24 -22 -27Q-36 -4 -42 -29Q-67 -38 -40 -42Z"/><circle fill="#ffbb31" cx="-30" cy="-38" r="10"/>`,
)
for (const [id, en, zh, color] of [
  ['lagoon', 'Sea scarf', '海风围巾', '#28c3bb'],
  ['sunset', 'Sun scarf', '晚霞围巾', '#fc744b'],
])
  add(
    'accessory',
    id,
    [en, zh],
    `<path fill="${color}" d="M-40 -7Q0 0 43 -8L42 12L3 21L-42 10Z"/><path stroke="#fff2b3" d="M-35 2Q1 14 37 1"/>`,
    color,
  )
add(
  'effect',
  'twinkle',
  ['Starlight', '星光'],
  `<g stroke-width="2">${star}<g transform="translate(20 -26) scale(.55)">${star}</g></g>`,
)
add(
  'effect',
  'bubbles',
  ['Sea foam', '浪花'],
  `<g fill="#68e8efaa" stroke="#efffff"><circle r="11"/><circle cx="18" cy="-19" r="7"/><circle cx="-7" cy="-28" r="4"/></g>`,
)
export const wardrobe = new Map(pieces.map((item) => [item.id, item]))
export function normalizeLook(raw: unknown): Look {
  const look: Look = {}
  if (raw && typeof raw === 'object') {
    for (const slot of slots) {
      const id = (raw as Record<string, unknown>)[slot]
      if (typeof id === 'string' && wardrobe.get(id)?.slot === slot)
        look[slot] = id
    }
  }
  return look
}
export function piece(look: Look, slot: Socket) {
  const item = wardrobe.get(look[slot] ?? '')
  return item?.slot === slot ? item : undefined
}
