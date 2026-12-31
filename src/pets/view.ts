import { Brush } from '../world/brush.ts'
import { paintPet } from './art.ts'
import { follower, type Species } from './motion.ts'

export function petCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = 336
  canvas.height = 288
  canvas.setAttribute('aria-hidden', 'true')
  const brush = new Brush(canvas.getContext('2d')!)
  return {
    canvas,
    paint: (pose: Parameters<typeof paintPet>[1]) => paintPet(brush, pose),
  }
}
export function companion(layer: HTMLElement, initial: Species) {
  const { canvas, paint } = petCanvas()
  canvas.id = 'companion'
  canvas.style.cssText =
    'width:112px;height:96px;inset:0 auto auto 0;pointer-events:none'
  layer.before(canvas)
  let step = follower(initial)
  return {
    choose(kind: Species) {
      step = follower(kind)
    },
    tick(
      dt: number,
      x: number,
      direction: number,
      still: boolean,
      visible: boolean,
    ) {
      canvas.hidden = !visible
      if (!visible) return
      const pose = step(dt, x, direction, still)
      if (canvas.dataset.pet !== pose.kind) canvas.dataset.pet = pose.kind
      canvas.style.translate =
        pose.x -
        56 +
        'px ' +
        (pose.kind === 'bird' ? -pose.height - 50 : -56) +
        'px'
      paint(pose)
    },
  }
}
