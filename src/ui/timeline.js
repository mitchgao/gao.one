const $ = (s) => document.querySelector(s)
const clamp = (n) => Math.min(1, Math.max(n, 0))
const ease = (x) => x * x * (3 - 2 * x)
export function dayClock(button, update, localHour, scene) {
  const menu = $('dialog'),
    slider = $('#scrub')
  let playing = false,
    timeJump = null,
    autopos = 0,
    tourHour = null,
    live = true,
    manualHour = 0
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
    tourHour = null
    manualHour = ((h % 24) + 24) % 24
    update()
  }
  slider.oninput = () => {
    stop()
    setHour(Number(slider.value) / 60)
  }
  for (const type of ['pointerdown', 'keydown']) {
    window.addEventListener(
      type,
      (e) => {
        if (!menu.contains(e.target) && !$('#menu').contains(e.target)) stop()
      },
      { passive: true },
    )
  }

  // A sightseeing gesture temporarily overrides the display clock only.
  function preview(hours) {
    stop()
    tourHour = (((hour() + hours) % 24) + 24) % 24
    update()
  }
  function endPreview() {
    if (tourHour === null) return
    tourHour = null
    update()
  }
  function tower(still) {
    const { hour, rise, set } = scene()
    const moments = [rise + 0.15, 12, set - 0.45, set + 0.7, 23.9]
    const next = moments.find((v) => v > hour + 0.1) ?? moments[0] + 24
    stop()

    if (still) setHour(next)
    else timeJump = { start: hour, distance: next - hour, progress: 0 }
  }
  function hour() {
    return tourHour ?? (live ? localHour() : manualHour)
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
    preview,
    endPreview,
    tower,
    tick,
    hour,
    stop,
    get playing() {
      return playing
    },
    sync() {
      tourHour = null
      live = true
    },
  }
}
