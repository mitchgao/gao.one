import { icon } from '../content.js'

const $ = (s) => document.querySelector(s)
export function labels(t) {
  const symbol = (k) => icon({ clear: 'sun', flurry: 'snow' }[k] || k)
  function label(el, text) {
    el.title = text
    el.setAttribute('aria-label', text)
  }
  function button(id, key, name = key) {
    const el = $('#' + id)
    label(el, t(key))
    el.innerHTML = symbol(name)
  }
  function choices(selector, keys, active, select) {
    $(selector).replaceChildren(
      ...keys.map((key) => {
        const item = document.createElement('button')
        item.textContent = t(key)
        item.onclick = () => select(key)
        item.setAttribute('aria-pressed', String(active === key))
        return item
      }),
    )
  }
  function paintLabels({ party, playing }) {
    const badge = $('#home'),
      slider = $('#scrub'),
      modelX = $('.car.x'),
      modelY = $('.car.y')
    $('#controls').textContent = t('controls')
    badge.setAttribute('aria-label', '高 · ' + t('home'))
    label(slider, t('scrub'))
    for (const id of ['driveY', 'driveX', 'park']) {
      $('#' + id).innerHTML =
        icon(id === 'park' ? 'return' : 'wheel') + '<span>' + t(id) + '</span>'
    }
    label(modelX, t('wings'))
    label(modelY, t('flash'))
    for (const key of [
      'mill',
      'lamp',
      'door',
      ...Array.from(document.querySelectorAll('.secret'), (el) => el.id),
    ])
      label(
        $('#' + key),
        key.startsWith('window')
          ? t('window') + ' ' + (Number(key.slice(-1)) + 1)
          : t(key),
      )
    for (const a of party.actors)
      label(
        a.button,
        a.name[Number(document.documentElement.lang === 'zh')] +
          ' · ' +
          t(a.action),
      )
    button(
      'sound',
      'sound',
      $('#sound').getAttribute('aria-pressed') === 'true' ? 'sound' : 'mute',
    )
    button('west', 'west', 'left')
    button('east', 'east', 'right')
    button('map', 'map')
    button('menu', 'menu')
    button('close', 'close')
    button('next', 'next', 'right')
    button('play', playing ? 'pause' : 'play')
    $('#play').setAttribute('aria-pressed', playing)
    for (const key of [
      'secWeather',
      'secTime',
      'secPlaces',
      'secPrefs',
      'secJourney',
    ])
      $('#' + key).textContent = t(key)
    $('#now').textContent = t('now')
    $('#lang').textContent = t('lang')
  }
  return { symbol, label, choices, button, paintLabels }
}
