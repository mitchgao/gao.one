import { motionFrames } from '../engine/loop.ts'
export function monitor(run, simulateStep, draw, player, data, session) {
  const frames = motionFrames(player, simulateStep)
  function loop(dt, alpha) {
    const frame = frames.sample(alpha)
    if (!debug.hidden) {
      for (const [k, v] of [
        ['x', frame.x],
        ['y', frame.y],
        ['selected', data.selected],
      ])
        if (debug.dataset[k] !== String(v)) debug.dataset[k] = v
    }
    draw(dt, frame)
  }
  const debug = document.querySelector('#debug')
  debug.hidden = new URLSearchParams(location.search).get('debug') !== '1'
  run(
    frames.update,
    loop,
    debug.hidden
      ? undefined
      : (fps) => {
          debug.dataset.fps = fps
          debug.textContent =
            fps +
            ' FPS · ' +
            session.map.id +
            ' · ' +
            Math.round(player.x) +
            ', ' +
            Math.round(player.y)
        },
  )
}
