export type Frame = {
  width: number
  height: number
  scale: number
  baseline: number
  camera: number
  parallax: number
  skyline: number | null
  pixel: number
  time: number
  hour: number
  night: number
  gold: number
  season: number
  wind: number
  phase: number
  sun: number
  weather: {
    kind: string
    cover: number
    temp?: number
    speed: number
    direction: number
  }
  lights: boolean
  rooms: number[]
  hall: number
  garland: boolean
  watch: number
  puff: number
  spin: number
  door: number
}
export function random(seed: number) {
  let n = seed | 0
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}
export const clamp = (n: number, l = 0, h = 1) => Math.max(l, Math.min(h, n))
export const mod = (x: number, n: number) => ((x % n) + n) % n
export const tau = Math.PI * 2
export function surface(w: number, h: number, scale: number) {
  const el = document.createElement('canvas')
  el.width = Math.ceil(w * scale)
  el.height = Math.ceil(h * scale)
  const ctx = el.getContext('2d')!
  ctx.scale(scale, scale)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  return ctx
}
type Paint = string | CanvasGradient
export class Brush {
  constructor(public c: CanvasRenderingContext2D) {}
  grad(x: number, y: number, w: number, h: number, ...colors: string[]) {
    const g = this.c.createLinearGradient(x, y, x + w, y + h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  glow(x: number, y: number, r: number, color: string) {
    const g = this.c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    this.oval(x, y, r, r, g)
  }
  path(s: string, fill?: Paint, stroke?: Paint, size = 2) {
    const p = new Path2D(s),
      c = this.c
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = size
      c.stroke(p)
    }
  }
  line(x: number, y: number, u: number, v: number, color: Paint, size = 2) {
    const c = this.c
    c.strokeStyle = color
    c.lineWidth = size
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  rect(
    x: number,
    y: number,
    w: number,
    h: number,
    fill: Paint,
    stroke?: Paint,
    size = 2,
  ) {
    const c = this.c
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = size
      c.strokeRect(x, y, w, h)
    }
  }
  oval(
    x: number,
    y: number,
    w: number,
    h: number,
    fill: Paint,
    stroke?: Paint,
    size = 2,
    angle = 0,
  ) {
    const c = this.c
    c.beginPath()
    c.ellipse(x, y, w, h, angle, 0, tau)
    c.fillStyle = fill
    c.fill()
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = size
      c.stroke()
    }
  }
  at(x: number, y: number, fn: () => void, scale = 1, angle = 0) {
    const c = this.c
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(scale, scale)
    fn()
    c.restore()
  }
}
