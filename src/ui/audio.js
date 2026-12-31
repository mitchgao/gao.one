const $ = (s) => document.querySelector(s)
export function audio(theme, settings, write, button, hint, t) {
  const music = $('#music')
  music.src = theme
  function musicState(on) {
    $('#sound').setAttribute('aria-pressed', on)
    button('sound', 'sound', on ? 'sound' : 'mute')
  }
  function failed() {
    musicState(false)
    hint(t('musicError'))
  }
  music.onplaying = () => {
    settings.sound = true
    write()
    musicState(!music.paused)
  }
  music.onpause = () => musicState(false)
  music.onerror = failed
  function play() {
    if (music.error) music.load()
    music.play().catch((error) => {
      if (error.name !== 'AbortError' && !music.error) failed()
    })
  }
  // Resume a previous opt-in only after a user gesture.
  if (settings.sound)
    window.addEventListener(
      'click',
      (e) => {
        if (!$('#sound').contains(e.target) && settings.sound && music.paused)
          play()
      },
      { once: true, capture: true },
    )
  $('#sound').onclick = () => {
    if (!music.paused && !music.error) {
      settings.sound = false
      write()
      music.pause()
    } else play()
  }
  let context
  return function chime() {
    if (music.paused || !window.AudioContext) return
    context ??= new AudioContext()
    const note = context.createOscillator(),
      level = context.createGain(),
      now = context.currentTime
    note.frequency.setValueAtTime(660, now)
    note.frequency.exponentialRampToValueAtTime(880, now + 0.09)
    level.gain.setValueAtTime(0, now)
    level.gain.linearRampToValueAtTime(0.035, now + 0.025)
    level.gain.exponentialRampToValueAtTime(0.0001, now + 0.34)
    note.connect(level).connect(context.destination)
    note.start()
    note.stop(now + 0.36)
  }
}
