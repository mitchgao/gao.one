import type { CharacterDefinition } from '../engine/schema.ts'
import { piece, type Look, type Socket } from './wardrobe.ts'

export function layer(look: Look, slot: Socket, transform: string) {
  const item = piece(look, slot)
  return item
    ? `<g data-wear="${item.id}" transform="${transform}" stroke="#392938" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${item.art}</g>`
    : ''
}
export function styledFace(p: CharacterDefinition, look: Look) {
  const hair = layer(look, 'hair', 'translate(80 7)')
  const hat = layer(look, 'hat', 'translate(80 4)')
  const fringe =
    '<path fill="var(--hair)" stroke="#392938" stroke-width="3" d="M28 55Q-1 -3 76 0Q147 -6 126 52L110 27L83 40L86 28Q65 43 48 32Z"/>'
  return `<g class="${hair || hat ? 'restyled' : ''}">${p.portrait(p.hair)}${hair || (hat ? fringe : '')}${hat}${layer(look, 'face', 'translate(88 61)')}</g>`
}

export function palette(look: Look, p: CharacterDefinition) {
  const top = piece(look, 'top')
  const colors = {
    coat: top?.color ?? p.coat,
    hair: p.hairColor,
    pants: piece(look, 'bottom')?.color,
    boot: piece(look, 'shoes')?.color,
    trim: piece(look, 'accessory')?.color ?? top?.trim,
  }
  return Object.entries(colors)
    .filter(([, v]) => v)
    .map(([k, v]) => '--' + k + ':' + v)
    .join(';')
}
export function aura(look: Look, crawl: boolean) {
  if (!piece(look, 'effect')) return ''
  return `<g class="outfit-fx">${layer(look, 'effect', crawl ? 'translate(20 68) scale(.68)' : 'translate(-6 79)')}${layer(look, 'effect', crawl ? 'translate(184 111) scale(.56)' : 'translate(157 180) scale(.8)')}</g>`
}
