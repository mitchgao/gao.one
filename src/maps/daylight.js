import { rooms } from './hudson.ts'
const $ = (s) => document.querySelector(s)
const clamp = (n, l = 0, h = 1) => Math.max(l, Math.min(h, n))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export function daylight({
  hour,
  today,
  season,
  mode,
  current,
  weather,
  still,
  close,
  lightOverride,
  switches,
}) {
  const clock = $('time'),
    slider = $('#scrub'),
    stage = $('#stage'),
    badge = $('#home')
  const mins = Math.floor(hour * 60 + 0.000001) % 1440
  clock.textContent =
    String(Math.floor(mins / 60)).padStart(2, '0') +
    ':' +
    String(mins % 60).padStart(2, '0')
  slider.value = mins
  slider.setAttribute('aria-valuetext', clock.textContent)
  slider.style.setProperty('--progress', (hour / 24) * 100 + '%')
  const local = season === today.season && mode === 'auto' && current
  const rise = local ? current.sunrise : [6.2, 5.5, 6.8, 7.2][season]
  const set = local ? current.sunset : [19.5, 20.4, 18, 16.65][season]
  const light = Math.min(hour - rise, set - hour)
  const night = 1 - ease((light + 1.2) / 2)
  const gold = 1 - ease(Math.abs(light - 0.27) / 1.98)
  const sun =
    light < 0
      ? ((hour - set + 24) % 24) / (24 - set + rise)
      : (hour - rise) / (set - rise)
  stage.style.setProperty('--shadow', (light < 0 ? 0 : 52 - sun * 104) + 'deg')
  stage.style.setProperty(
    '--length',
    light < 0 ? '7%' : 12 + Math.abs(50 - sun * 100) + '%',
  )
  stage.style.setProperty('--exposure', 1 - 0.47 * night - 0.12 * weather.cover)
  stage.style.setProperty('--cool', -night * 12 - gold * 9 + 'deg')
  stage.style.setProperty('--amber', gold * 0.29)
  stage.style.setProperty('--people', 1 - night * 0.18 - weather.cover * 0.05)
  const lights = lightOverride ?? night > 0.35
  $('#lamp').setAttribute('aria-pressed', String(lights))
  badge.dataset.lit = String(lights)
  const evening = hour < 6 ? hour + 24 : hour
  const levels = rooms.map((_, i) => {
    // The four windows warm up and go dark at slightly different times.
    const auto =
      clamp((night - 0.15 - i * 0.12) * 6) *
      clamp((22.5 + i * 0.36 - evening) * 5)
    const level =
      switches.get(i) ?? (lightOverride === null ? auto : Number(lightOverride))
    $('#window' + i).setAttribute('aria-pressed', level >= 0.5)
    return level
  })
  return {
    rooms: levels,
    garland: switches.size > 0 && levels.every((level) => level >= 0.5),
    hall:
      lightOverride === null
        ? clamp((night - 0.52) * 5) * clamp((22 - evening) * 4)
        : Number(lightOverride),
    hour,
    season,
    weather:
      season === today.season ? weather : { ...weather, temp: undefined },
    night,
    still,
    close,
    gold,
    sun,
    lights,
    phase: hour,
    rise,
    set,
  }
}
