import { sockets } from './wardrobe.ts'
import { items, skills } from '../engine/registry.ts'
import type {
  ItemDefinition,
  Slot,
  SkillDefinition,
  Stats,
  Text,
} from '../engine/schema.ts'

function skill(
  id: string,
  name: Text,
  key: string,
  effect: string,
  power: number,
  cost: number,
  cooldown: number,
  icon: string,
): SkillDefinition {
  return {
    id,
    name,
    key,
    effect,
    cost,
    cooldown,
    icon,
    castTime: 0.35,
    description: effects[effect],
    params: { power },
    tiers: [1, 2, 3].map((level) => ({
      level,
      params: { power: Math.round(power * (1 + (level - 1) / 4)) },
    })),
  }
}
const effects: Record<string, Text> = {
  speed: ['Speed for 6s', '加速 6 秒'],
  launch: ['Launch power', '向上跃起'],
  heal: ['Party HP', '全队生命'],
  focus: ['Allies’ MP', '队友魔力'],
  jump: ['Jump power for 8s', '跳跃力 8 秒'],
  glide: ['Slow fall', '缓降'],
}
const wind = 'M3 9h14a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M6 17h4'
const leap = 'M5 12l7-8 7 8M12 4v16M5 18l3-3m11 3-3-3'
const heart = 'M12 21L4 13C-2 5 7 1 12 7C17 1 26 5 20 13Z'
const star = 'M12 2L15 9 22 10 16 15 18 22 12 18 6 22 8 15 2 10 9 9Z'
const plane = 'M2 10L22 3 15 21 10 14 22 3 8 12Z'
const kite = 'M12 2L20 8 12 17 4 8ZM12 2v15Q17 20 11 22M4 8h16'
const flower =
  'M9 8C2 0 22 0 15 8C24 2 24 20 15 15C22 23 2 23 9 15C0 20 0 2 9 8ZM10 12h4'
export const abilities = skills([
  skill('plane', ['Paper plane', '纸飞机'], 'Z', 'speed', 100, 8, 6, plane),
  skill('gust', ['Updraft', '上升气流'], 'X', 'launch', 700, 16, 5, leap),
  skill('lift', ['Tailwind', '顺风'], 'C', 'glide', 8, 20, 12, wind),
  skill('kite', ['Sky kite', '风筝'], 'Z', 'glide', 6, 8, 7, kite),
  skill('sprint', ['Quickstep', '疾行'], 'X', 'speed', 175, 14, 9, wind),
  skill('vault', ['High vault', '飞跃'], 'C', 'jump', 180, 18, 10, leap),
  skill('bloom', ['Bloom', '绽放'], 'Z', 'heal', 25, 12, 7, flower),
  skill('breeze', ['Spring breeze', '春风'], 'X', 'speed', 125, 14, 7, wind),
  skill('pollen', ['Golden pollen', '金花粉'], 'C', 'focus', 35, 22, 12, star),
  skill('spark', ['Wish', '许愿'], 'Z', 'jump', 145, 8, 8, star),
  skill('comet', ['Comet', '彗星'], 'X', 'launch', 780, 18, 6, leap),
  skill('orbit', ['Moonlight', '月光'], 'C', 'heal', 40, 24, 12, heart),
])
function pin(
  id: string,
  name: Text,
  icon: string,
  color: string,
  stats: Partial<Stats>,
): ItemDefinition {
  return {
    id,
    name,
    icon,
    stats,
    category: 'accessory',
    rarity: 'common',
    description: name,
    source: 'starter',
    flags: [],
    price: 0,
    stackable: false,
    layer: () => `<g stroke-width="2">
      <circle r="17" fill="${color}" stroke="#ffe99a"/>
      <path d="${icon}" transform="translate(-12 -12)" stroke="white" fill="none"/></g>`,
  }
}
export const pins = items([
  pin('compass', ['Sky pin', '飞行徽章'], plane, '#307095', { mp: 15 }),
  pin('wing', ['Wind pin', '疾风徽章'], kite, '#c56b24', { speed: 40 }),
  pin('rose', ['Rose pin', '玫瑰徽章'], flower, '#b24258', { hp: 25 }),
  pin('moon', ['Wish pin', '星愿徽章'], star, '#307669', { jump: 45 }),
])

// Functional gear has one owner per item. Cosmetic choices live in the closet.
type FieldSlot = Exclude<Slot, 'accessory1'>
function fieldItem(
  id: string,
  slot: FieldSlot,
  name: Text,
  stats: Partial<Stats>,
): ItemDefinition & { slot: Slot } {
  const socket =
    slot === 'bag'
      ? 'back'
      : slot === 'tool'
        ? 'hand'
        : slot === 'accessory2'
          ? 'accessory'
          : slot
  return {
    id,
    slot,
    name,
    stats,
    description: name,
    icon: sockets[socket][2],
    category: slot === 'accessory2' ? 'accessory' : slot,
    source: 'starter',
    rarity: 'common',
    flags: [],
    price: 0,
    stackable: false,
  }
}
export const supplies = [
  fieldItem('trailHat', 'hat', ['Trail hat', '远足帽'], { hp: 5 }),
  fieldItem('windbreaker', 'top', ['Windbreaker', '轻便风衣'], { hp: 10 }),
  fieldItem('hikers', 'bottom', ['Hiking pants', '登山裤'], { speed: 8 }),
  fieldItem('runners', 'shoes', ['Track shoes', '疾跑鞋'], { speed: 24 }),
  fieldItem('springs', 'shoes', ['Spring boots', '弹跳靴'], { jump: 32 }),
  fieldItem('flask', 'bag', ['Water pack', '水袋背包'], { mp: 10 }),
  fieldItem('staff', 'tool', ['Hiking pole', '登山杖'], { jump: 12 }),
  fieldItem('charm', 'accessory2', ['River charm', '河畔护符'], {
    hp: 5,
    mp: 5,
  }),
]
export const gearItems = items([...pins.values(), ...supplies])
export const gearSlots = new Map<string, Slot>([
  ...Array.from(pins.keys(), (id) => [id, 'accessory1'] as const),
  ...supplies.map((i) => [i.id, i.slot] as const),
])
