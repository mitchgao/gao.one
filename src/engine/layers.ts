import type { MapDefinition } from './schema.ts'
import type { Body } from './physics.ts'
import type { viewport } from './camera.ts'
// Procedural maps paint in world units, with positive Y up and the origin at the floor.
export function layers(
  canvas: HTMLCanvasElement,
  avatar: (c: CanvasRenderingContext2D, b: Body, time: number) => void,
) {
  const c = canvas.getContext('2d')!
  let zone = '',
    clock: Intl.DateTimeFormat,
    minute = -1,
    hour = 0
  return (
    map: MapDefinition,
    view: ReturnType<typeof viewport>,
    player: Body,
    camera: number,
    time: number,
  ) => {
    const { width, height, pixel, baseline } = view
    const w = Math.ceil(width * pixel),
      h = Math.ceil(height * pixel)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    if (zone !== map.region.timezone) {
      zone = map.region.timezone
      minute = -1
      clock = new Intl.DateTimeFormat('en-US', {
        hourCycle: 'h23',
        hour: 'numeric',
        minute: 'numeric',
        timeZone: zone,
      })
    }
    const now = Math.floor(Date.now() / 60000)
    if (minute !== now) {
      minute = now
      const [x, y] = clock.format().split(':').map(Number)
      hour = x + y / 60
    }
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, w, h)
    const y = baseline + Math.max(0, player.y - height * 0.5)
    for (const l of map.layers) {
      if (!('paint' in l)) continue
      c.save()
      c.setTransform(
        pixel,
        0,
        0,
        -pixel,
        pixel * (width / 2 - camera * l.parallax),
        pixel * y,
      )
      l.paint(c, {
        time,
        camera,
        player,
        locale: map.region.locale,
        hour: map.lighting === 'solar' ? hour : 12,
      })
      c.restore()
    }
    c.save()
    c.setTransform(
      pixel,
      0,
      0,
      pixel,
      pixel * (width / 2 - camera + player.x),
      pixel * (y - player.y - 51),
    )
    avatar(c, player, time)
    c.restore()
  }
}
