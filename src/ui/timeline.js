const $ = (s) => document.querySelector(s)
const clamp = (n) => Math.min(1, Math.max(n, 0))
const ease = (x) => x * x * (3 - 2 * x)
export function dayClock(button, update, localHour, scene) {
  const menu = $('dialog'),
    slider = $('#scrub')
  let playing = false,
    timeJump = null,
    autopos = 0,
    maxScroll = 1,
    live = true,
    clockOffset = 0
  function stop() {
    timeJump = null
    if (playing) {
      playing = false
      button('play', 'play')
      $('#play').setAttribute('aria-pressed', 'false')
    }
  }
  $('#next').onclick = () => {
    stop()
    setHour((Math.floor(scene().hour / 3) * 3 + 3) % 24)
  }
  $('#play').onclick = () => {
    if (playing) {
      stop()
      return
    }
    timeJump = null
    playing = true
    live = false
    autopos = scene().hour
    menu.close()
    button('play', 'pause')
    $('#play').setAttribute('aria-pressed', 'true')
  }
  function setHour(h) {
    live = false
    clockOffset = h - (24 * scrollY) / maxScroll
    update()
  }
  slider.oninput = () => {
    stop()
    setHour(Number(slider.value) / 60)
  }
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(
      type,
      (e) => {
        if (!menu.contains(e.target) && !$('#menu').contains(e.target)) stop()
      },
      { passive: true },
    )
  }

  window.addEventListener(
    'scroll',
    () => {
      if (live && scrollY === 0) return
      stop()
      if (live) clockOffset = localHour()
      live = false
      update()
    },
    { passive: true },
  )
  function tower(still) {
    const { hour, rise, set } = scene()
    const moments = [rise + 0.15, 12, set - 0.45, set + 0.7, 23.9]
    const next = moments.find((v) => v > hour + 0.1) ?? moments[0] + 24
    stop()

    if (still) setHour(next)
    else timeJump = { start: hour, distance: next - hour, progress: 0 }
  }
  function hour() {
    return live
      ? localHour()
      : (((clockOffset + (scrollY / maxScroll) * 24) % 24) + 24) % 24
  }
  function tick(dt) {
    if (timeJump) {
      const jump = timeJump
      jump.progress = clamp(jump.progress + dt / 1.65)
      setHour(jump.start + jump.distance * ease(jump.progress))
      if (jump.progress === 1) timeJump = null
    }
    if (playing) {
      autopos = (autopos + dt * 0.25) % 24
      setHour(autopos)
    }
  }
  return {
    tower,
    tick,
    hour,
    stop,
    get playing() {
      return playing
    },
    sync() {
      live = true
    },
    resize(height) {
      maxScroll = Math.max(1, $('main').offsetHeight - height)
    },
  }
}
