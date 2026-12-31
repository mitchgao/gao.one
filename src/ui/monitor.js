export function monitor(run, simulateStep, draw, player, data, session) {
  function loop(dt) {
    if (!debug.hidden) {
      for (const [k, v] of [
        ['x', player.x],
        ['y', player.y],
        ['selected', data.selected],
      ])
        if (debug.dataset[k] !== String(v)) debug.dataset[k] = v
    }
    draw(dt)
  }
  const debug = document.querySelector('#debug')
  debug.hidden = new URLSearchParams(location.search).get('debug') !== '1'
  run(
    simulateStep,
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
