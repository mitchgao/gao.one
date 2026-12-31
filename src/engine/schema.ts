export type Text = readonly [english: string, chinese: string]
export type Point = { x: number; y: number }
export type Named = { id: string; name: Text }
export type PointOfInterest = Point & { id: string; label: Text }
export type Gate = {
  quest?: string
  level?: number
  visited?: string
  item?: string
}
export type Platform = {
  id: string
  kind: 'solid' | 'one-way' | 'slope'
  x: number
  end: number
  y: number
  endY?: number
  // Vertical lift with a complete up/down period in seconds.
  lift?: { rise: number; period: number }
  conveyor?: number
}
export type Paint = (
  ctx: CanvasRenderingContext2D,
  frame: {
    time: number
    camera: number
    player: Point
    locale: string
    hour: number
  },
) => void
export type Layer = { parallax: number } & (
  | { paint: Paint }
  | { shader: string }
)
export type MapNode = Named & {
  description: Text
  node: Point
  future?: boolean
}
export type MapDefinition = MapNode & {
  bounds: { left: number; right: number; bottom: number; top: number }
  physics: Partial<{
    gravity: number
    speed: number
    jump: number
    acceleration: number
    friction: number
  }>
  indoor: boolean
  lighting: 'solar' | 'artificial'
  weather: boolean
  region: {
    timezone: string
    locale: string
    calendar: string[]
    coordinates?: Point
  }
  layers: Layer[]
  platforms: Platform[]
  climbs: (Point & { top: number; kind: 'ladder' | 'rope' })[]
  water: (Point & { width: number; height: number })[]
  spawns: Record<string, Point>
  zones: Record<string, number>
  portals: (PointOfInterest & { target: string; spawn: string })[]
  npcs: (PointOfInterest & { dialogue: Text[] })[]
  interactables: (PointOfInterest & { action: string })[]
  anchors: Record<string, Point>
  emitters: (Point & { effect: string })[]
  music: string
  sound: string
  minimap: { accent: string; markers: PointOfInterest[] }
}
export type MapConnection = Named & {
  from: string
  departure: string
  to: string
  spawn: string
  mode: string
  icon?: string
  direction: 'one-way' | 'bidirectional'
  reverse?: string
  durationMs: number
  fare?: number
  unlock?: Gate
  fastTravel?: boolean
  schedule?: { hours: [number, number]; weekdays?: number[] }
  transition: { style: string; paint?: Paint; sound?: string; art?: Paint }
}
export type Stats = { hp: number; mp: number; speed: number; jump: number }
export type Slot =
  | 'hat'
  | 'top'
  | 'bottom'
  | 'shoes'
  | 'bag'
  | 'tool'
  | 'accessory1'
  | 'accessory2'
export type Equipment = Partial<Record<Slot, string>>
export type CharacterDefinition = Named & {
  title: Text
  skin: string
  hair: string
  hairColor: string
  coat: string
  prop: string
  action: string
  height?: number
  silver?: number
  growth?: [
    year: number,
    scale: number,
    movement?: { mode: 'crawl'; speed: number; jump: number },
  ][]
  carrier?: string
  stats: Stats
  mobility: ('double-jump' | 'swim' | 'glide')[]
  skills: string[]
  equipment: Equipment
  portrait: (hair: string) => string
  poses: string[]
  sounds: Record<string, string>
  unlock?: Gate
}
type Collectible = Named & { description: Text; icon: string }
export type SkillDefinition = Collectible & {
  key: string
  cooldown: number
  cost: number
  castTime: number
  effect: string
  params: Record<string, number>
  particle?: string
  sound?: string
  tiers: { level: number; params: Record<string, number> }[]
}
export type ItemDefinition = Collectible & {
  category:
    | Exclude<Slot, 'accessory1' | 'accessory2'>
    | 'accessory'
    | 'consumable'
    | 'quest'
    | 'material'
    | 'furniture'
  rarity: string
  stackable: boolean
  stats: Partial<Stats>
  skill?: string
  modifiers?: Record<string, number>
  layer?: (pose: string, facing: number, scale: number) => string
  flags: string[]
  source: string
  price: number
}
export type QuestDefinition = Named & {
  giver: string
  requires?: string
  objectives: { map: string; action: string; count: number }[]
  rewards: { stars: number; items: Record<string, number> }
}
export type CalendarRule =
  | { type: 'fixed' | 'lunar'; month: number; day: number }
  | { type: 'weekday'; month: number; weekday: number; nth: number }
  | { type: 'dates'; dates: Record<number, string> }
export type HolidayDefinition = Named & {
  rule: CalendarRule
  window: [number, number]
  priority: number
  theme: string
  decorations: Record<string, string>
  outfits: Record<string, Equipment>
  interactions: string[]
  quests: string[]
  items: string[]
  music?: string
  sound?: string
  greetings: Text[]
  particles?: string
  weather?: string
}
