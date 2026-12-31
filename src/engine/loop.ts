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
  }
}
export function run(
  update: (dt: number, time: number) => void,
  draw: (dt: number) => void,
  debug?: (fps: number) => void,
) {
  const tick = ticker(update)
  let last = 0,
    start = 0,
    frames = 0,
    id = 0
  function frame(now: number) {
    id = requestAnimationFrame(frame)
    if (now - last < 1000 / 60 - 0.8) return
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
    last = now
    tick(dt)
    draw(dt)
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
    last = start = frames = 0
    if (!document.hidden) id = requestAnimationFrame(frame)
  }
  document.addEventListener('visibilitychange', resume)
  resume()
}
