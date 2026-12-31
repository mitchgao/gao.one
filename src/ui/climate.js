import { formatWeather, simulate, syncWeather } from '../weather.js'
import { seasons, skies } from '../content.js'
const $ = (s) => document.querySelector(s)
export function weatherPanel(
  stage,
  today,
  settings,
  write,
  { t, symbol, label, choices },
  update,
) {
  let season = today.season,
    mode = 'auto',
    weather = simulate(mode),
    current = null,
    status = 'loading'
  let units = settings.units
  const unitButtons = document.querySelectorAll('#units button')
  for (const option of unitButtons) {
    option.onclick = () => {
      units = option.value
      settings.units = units
      write()
      weatherReport()
    }
  }
  function weatherReport() {
    $('#units').setAttribute('aria-label', t('units'))
    for (const option of unitButtons) {
      option.textContent = t(option.value)
      option.setAttribute('aria-pressed', String(option.value === units))
    }
    const live = mode === 'auto'
    const reading = live && current ? formatWeather(current, units) : null
    const summary = reading
      ? `${t(status)} · ${reading.temperature}`
      : t(live ? status : mode)
    $('#weather').innerHTML =
      symbol(weather.kind) + '<span>' + summary + '</span>'
    label(
      $('#weather'),
      t('weather') +
        ' · ' +
        summary +
        ' · ' +
        t(weather.kind) +
        (reading ? ' · ' + reading.wind : ''),
    )
    $('#report').textContent = reading
      ? `${t(status)} · ${current.observed} ET · ${t(current.kind)} · ${reading.temperature} · ${reading.wind}`
      : summary
  }
  function weatherUI() {
    weatherReport()
    choices('#skies', skies, mode, selectWeather)
    $('#season i').innerHTML = symbol(seasons[season])
    $('#season span').textContent = t(seasons[season])
    label($('#season'), t('season') + ' · ' + t(seasons[season]))
    choices('#seasons', seasons, seasons[season], (key) =>
      selectSeason(seasons.indexOf(key)),
    )
  }
  function selectWeather(next) {
    mode = next
    weather = mode === 'auto' && current ? current : simulate(mode)
    weatherUI()
    applyClimate()
  }
  function selectSeason(index) {
    season = index
    weatherUI()
    applyClimate()
  }
  function applyClimate() {
    stage.dataset.season = seasons[season]
    stage.dataset.weather = weather.kind
    update()
  }
  $('#season').onclick = () => selectSeason((season + 1) % 4)
  $('#weather').onclick = () =>
    selectWeather(skies[(skies.indexOf(mode) + 1) % skies.length])
  syncWeather((data, source) => {
    current = data
    status = source
    if (mode === 'auto') selectWeather(mode)
  })

  return {
    render: weatherUI,
    apply: applyClimate,
    local: (index) => {
      selectSeason(index)
      selectWeather('auto')
    },
    get state() {
      return { weather, current, mode, season }
    },
    rollover(before, after) {
      if (before !== after && season === before) season = after
      weatherUI()
      applyClimate()
    },
  }
}
