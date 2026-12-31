export const step = 1 / 60
export function ticker(update: (dt: number, time: number) => void) {
  let budget = 0,
    time = 0
  return (dt: number) => {
    budget += Math.min(dt, 0.1)
    while (budget + 1e-9 >= step) {
      update(step, time)
      time += step
      budget -= step
    }
    return Math.max(0, budget / step)
  }
}
// Interpolate only the view. Collisions, input and saves use the fixed-step body.
// External changes (switches, travel, drives) must snap to their new position.
export function motionFrames<T extends { x: number; y: number }>(
  body: T,
  simulate: (dt: number, time: number) => void,
) {
  let x = body.x,
    y = body.y,
    dx = 0,
    dy = 0
  function update(dt: number, time: number) {
    const beforeX = body.x,
      beforeY = body.y
    simulate(dt, time)
    x = body.x
    y = body.y
    dx = x - beforeX
    dy = y - beforeY
  }
  function sample(alpha: number) {
    if (
      x !== body.x ||
      y !== body.y ||
      (!dx && !dy) ||
      Math.abs(dx) > 48 ||
      Math.abs(dy) > 48
    )
      return body
    return { ...body, x: x - dx * (1 - alpha), y: y - dy * (1 - alpha) }
  }
  return { update, sample }
}
export function run(
  update: (dt: number, time: number) => void,
  draw: (dt: number, alpha: number) => void,
  debug?: (fps: number) => void,
) {
  const tick = ticker(update)
  let last: number | undefined,
    start = 0,
    frames = 0,
    id = 0
  function frame(now: number) {
    id = requestAnimationFrame(frame)
    const dt = last !== undefined ? Math.min(0.1, (now - last) / 1000) : 0
    last = now
    draw(dt, tick(dt))
    if (debug) {
      if (!start) start = now
      frames++
      if (now - start >= 1000) {
        debug(Math.round((frames * 1000) / (now - start)))
        frames = 0
        start = now
      }
    }
  }
  function resume() {
    cancelAnimationFrame(id)
    last = undefined
    start = frames = 0
    if (!document.hidden) id = requestAnimationFrame(frame)
  }
  document.addEventListener('visibilitychange', resume)
  resume()
}
