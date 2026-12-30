import './style.css'
import './people.css'
import seal from '/seal.svg?raw'
import { stops } from './world/discover.ts'
import { rooms, cottage } from './world/house.ts'
import { sites, skylineZoom } from './world/landmarks.ts'
import { world } from './world/stage.ts'
import { roadTrip } from './drive.js'
import { cars, setupCars } from './cars.js'
import {
  icon,
  words,
  missions,
  seasons,
  skies,
  destinations,
} from './content.js'
import { atmosphere, flyPlane, magic } from './effects.js'
import { newYorkNow, simulate, syncWeather } from './weather.js'
import { travelers } from './travelers.js'

const $ = (s) => document.querySelector(s)
const clamp = (n, l = 0, h = 1) => Math.max(l, Math.min(h, n))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const stage = $('#stage'),
  layer = $('#world'),
  drive = $('#driveway')
const menu = $('dialog'),
  clock = $('time'),
  slider = $('#scrub')
const fromUs = location.hash === '#us'
if (fromUs) {
  history.replaceState(null, '', location.pathname + location.search)
}
const badge = $('#home')
badge.innerHTML = seal
badge.querySelector('svg').setAttribute('aria-hidden', 'true')
const rotor = badge.querySelector('#seal-rotor')
let today = newYorkNow()
let season = today.season,
  mode = 'auto',
  weather = simulate(mode),
  current = null,
  status = 'loading'
let still = matchMedia('(prefers-reduced-motion: reduce)').matches,
  zh = navigator.language.startsWith('zh'),
  playing = false
let maxScroll,
  width,
  height,
  close = 0,
  lightOverride = null
let scene,
  lastFrame = 0,
  hintTimer,
  autopos = 0
const collected = new Set()
try {
  const found = JSON.parse(localStorage.getItem('gao.stars') || '[]')
  for (const item of found)
    if (Object.hasOwn(missions, item)) collected.add(item)
} catch {
  /* Private tabs can disable storage. */
}
const t = (k) => words[k][Number(zh)]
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
function hint(text) {
  clearTimeout(hintTimer)
  $('#hint').textContent = text
  $('#hint').classList.add('on')
  hintTimer = setTimeout(() => $('#hint').classList.remove('on'), 3600)
}
const draw = world($('#sky'), $('#garden'), $('#front'))
const player = { x: -346, y: 0, facing: 1 }
const skylineStops = Object.values(sites)
let skyline = null,
  landmark = sites.empire
let camera = fromUs && !still ? -1950 : 0,
  target = 0,
  carScale = 1,
  clockOffset = 0,
  live = true
let elapsed = 0,
  wind = 0,
  spin = 0,
  boost = 0,
  door = 0,
  velocity = 0,
  walkTo = null,
  dirty = true
let view,
  move = 0
$('#door').onclick = () => {
  const el = $('#door')
  el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true')
  party.notice(1)
  dirty = true
}
// Positions share the world coordinates used by the cottage canvas.
let sighting = -10,
  steam = -10,
  timeJump = null
const switches = new Map()
function resetLights() {
  switches.clear()
  lightOverride = null
}
const houseActions = {
  tower: [
    356,
    -247,
    122,
    () => {
      const { hour, rise, set } = scene
      const moments = [rise + 0.15, 12, set - 0.45, set + 0.7, 23.9]
      const next = moments.find((v) => v > hour + 0.1) ?? moments[0] + 24
      stop()
      resetLights()
      if (still) setHour(next)
      else timeJump = { start: hour, distance: next - hour, progress: 0 }
    },
  ],
  chimney: [
    305,
    -533,
    78,
    () => {
      steam = elapsed
    },
  ],
  scope: [
    566,
    -467,
    98,
    () => {
      sighting = elapsed
    },
  ],
}
rooms.forEach(({ x, y }, i) => {
  houseActions['window' + i] = [
    cottage + x,
    y - 87,
    64,
    () => {
      switches.set(i, Number(scene.rooms[i] < 0.5))
      update()
    },
  ]
})
const mechanisms = Object.entries(houseActions).map(
  ([key, [x, y, size, action]]) => {
    const button = document.createElement('button')
    button.id = key
    button.className = 'secret'
    button.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`
    button.onclick = () => {
      $('#hint').classList.remove('on')
      action()
      if (still && (key === 'scope' || key === 'chimney'))
        setTimeout(() => {
          if (key === 'chimney') steam = -10
          if (key === 'scope') sighting = -10
          dirty = true
        }, 3500)
      party.notice(1)
      dirty = true
    }
    layer.append(button)
    return button
  },
)
const active = new Set()
const secrets = Object.entries(stops).map(([key, { x, y, size }]) => {
  const button = document.createElement('button')
  button.id = key
  button.className = 'secret'
  button.style.cssText =
    'left:' +
    x +
    'px;top:' +
    y +
    'px;width:' +
    size +
    'px;height:' +
    size +
    'px'
  button.setAttribute('aria-pressed', 'false')
  button.onclick = () => {
    if (active.has(key)) active.delete(key)
    else active.add(key)
    button.setAttribute('aria-pressed', active.has(key))
    dirty = true
    find(key)
    magic('spark', button, still)
  }
  layer.append(button)
  return button
})
drive.innerHTML = cars
const modelX = $('.car.x'),
  modelY = $('.car.y')
const trip = roadTrip(
  stage,
  setupCars(drive, () => still),
)
function startRide(car) {
  if (trip.active) return
  move = 0
  walkTo = null
  velocity = 0
  trip.start(car, still)
  dirty = true
}
$('#driveX').onclick = () => startRide(modelX)
$('#driveY').onclick = () => startRide(modelY)
$('#park').onclick = () => go(1340)
modelX.addEventListener('click', () => {
  party.notice(1)
  find('wings')
})
modelY.addEventListener('click', () => {
  party.notice(1)
  find('flash')
})
const air = atmosphere($('#air'))
let party = travelers($('#cast'), today.year, interact)
function interact(action, origin) {
  if (action === 'plane') flyPlane(still, origin)
  else magic(action, origin, still)
  find(action)
}
$('#mill').onclick = () => {
  boost = 6
  magic('spark', $('#mill'), still)
  find('mill')
}
$('#lamp').onclick = () => {
  switches.clear()
  lightOverride = !(lightOverride ?? scene.night > 0.35)
  update()
  magic('spark', $('#lamp'), still)
  find('lamp')
}
function find(key) {
  if (collected.has(key)) return
  collected.add(key)
  try {
    localStorage.setItem('gao.stars', JSON.stringify([...collected]))
  } catch {}
  refreshQuest()
  const full = collected.size === Object.keys(missions).length
  hint(full ? t('finish') : t(key) + '  ✦ ' + $('#quest span').textContent)
  if (full) magic('lantern', stage, still)
}
function refreshQuest() {
  $('#quest span').textContent =
    collected.size + ' / ' + Object.keys(missions).length
  $('#quest i').innerHTML = icon('star')
  $('#release').hidden = collected.size !== Object.keys(missions).length
  $('#quest').classList.toggle('full', !$('#release').hidden)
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
function weatherUI() {
  const live = mode === 'auto'
  const summary = live
    ? t(status) + (current ? ' · ' + Math.round(current.temp) + '°C' : '')
    : t(mode)
  $('#weather').innerHTML =
    symbol(weather.kind) + '<span>' + summary + '</span>'
  label($('#weather'), t('weather') + ' · ' + summary + ' · ' + t(weather.kind))
  $('#report').textContent =
    live && current
      ? `${t(status)} · ${current.observed} ET · ${t(current.kind)} · ${Math.round(current.temp)}°C · ${Math.round(current.speed)} km/h`
      : live
        ? t(status)
        : t(mode)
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
function render() {
  document.documentElement.lang = zh ? 'zh' : 'en'
  document.documentElement.classList.toggle('still', still)
  $('#controls').textContent = t('controls')
  badge.setAttribute('aria-label', '高 · ' + t('home'))
  label(slider, t('scrub'))
  label($('#quest'), t('quest'))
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
    ...Object.keys(houseActions),
    ...Object.keys(stops),
  ])
    label(
      $('#' + key),
      key.startsWith('window')
        ? t('window') + ' ' + (Number(key.slice(-1)) + 1)
        : t(key),
    )
  for (const a of party.actors) label(a.button, t(a.action))
  button(
    'sound',
    'sound',
    $('#sound').getAttribute('aria-pressed') === 'true' ? 'sound' : 'mute',
  )
  button('west', 'west', 'left')
  button('east', 'east', 'right')
  button('menu', 'menu')
  button('close', 'close')
  button('next', 'next', 'right')
  button('play', playing ? 'pause' : 'play')
  $('#play').setAttribute('aria-pressed', playing)
  button(
    'focus',
    close > 0.5 ? 'wide' : 'focus',
    close > 0.5 ? 'return' : 'lens',
  )
  $('#motion').textContent = t(still ? 'animate' : 'motion')
  $('#now').textContent = t('now')
  $('#lang').textContent = t('lang')
  weatherUI()
  refreshQuest()
  selectLandmark(landmark)
  if (menu.open) show(!$('#discover').hidden)
}
function show(discover) {
  if (!discover)
    choices(
      '#places',
      [...Object.keys(destinations), 'skyline'],
      skyline === null ? null : 'skyline',
      (key) => {
        if (key === 'skyline') {
          go(0)
          move = 0
          skyline = sites.empire[0]
          selectLandmark(sites.empire)
          stage.classList.add('skyline')
          $('#hint').classList.remove('on')
          compose()
        } else go(key === 'house' ? cottage : destinations[key])
      },
    )
  $('#settings').hidden = discover
  $('#discover').hidden = !discover
  $('h1').textContent = t(discover ? 'quest' : 'menu')
  if (discover) {
    $('#discover p').textContent = t(
      $('#release').hidden ? 'guide' : 'complete',
    )
    $('#release').textContent = t('release')
    $('#tasks').replaceChildren(
      ...Object.entries(missions).map(([key, position]) => {
        const item = document.createElement('button')
        item.textContent = (collected.has(key) ? '✦  ' : '✧  ') + t(key)
        item.classList.toggle('found', collected.has(key))
        item.onclick = () => {
          go(position)
          const target =
            party.actors.find((a) => a.action === key)?.button ||
            { wings: modelX, flash: modelY }[key] ||
            $('#' + key)
          target.classList.remove('marked')
          void target.offsetWidth
          target.classList.add('marked')
          setTimeout(() => target.classList.remove('marked'), 4600)
        }
        return item
      }),
    )
  }
  if (!menu.open) menu.showModal()
}
function stop() {
  timeJump = null
  if (playing) {
    playing = false
    button('play', 'play')
    $('#play').setAttribute('aria-pressed', 'false')
  }
}
function selectLandmark(site) {
  landmark = site
  $('#landmark span').textContent = site[zh ? 2 : 1]
  $('#landmark').setAttribute(
    'aria-label',
    site[zh ? 2 : 1] + ' · ' + t('home'),
  )
  dirty = true
}
function nearestSite(at) {
  return skylineStops.reduce((best, item) =>
    Math.abs(item[0] - at) < Math.abs(best[0] - at) ? item : best,
  )
}
$('#landmark').onclick = () => go(0)
function go(x) {
  skyline = null
  stage.classList.remove('skyline')
  if (trip.active) {
    trip.park()
    player.y = 0
    player.facing = 1
  }
  stop()
  menu.close()
  target = x === 0 ? home() : x
  walkTo = null
  player.x =
    x === 0 ? homeBird() : x === 1340 ? 1340 - 669 * carScale - 75 : x - 150
  dirty = true
}
function homeBird() {
  return view.width < 845 ? 146 : -346
}
function home() {
  return clamp(440 - view.width * 0.5, 0, 37)
}
function step(direction) {
  if (skyline !== null) {
    const n = skylineStops.length
    const next = (skylineStops.indexOf(landmark) + direction + n) % n
    selectLandmark(skylineStops[next])
    return
  }
  const places = Object.values(destinations)
  if (direction === -1) places.reverse()
  go(places.find((n) => (n - target) * direction > 180) ?? places[0])
}
$('#west').onclick = () => step(-1)
$('#east').onclick = () => step(1)
badge.onclick = () => go(0)
$('#menu').onclick = () => show(false)
$('#quest').onclick = () => show(true)
$('#close').onclick = () => menu.close()
menu.onclick = (e) => {
  if (e.target !== menu) return
  const rect = menu.getBoundingClientRect()
  if (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  )
    menu.close()
}
$('#lang').onclick = () => {
  zh = !zh
  render()
}
$('#motion').onclick = () => {
  if (trip.active) {
    trip.park()
    player.y = 0
    player.facing = 1
    camera = target = 1340
  }
  sighting = steam = -10
  still = !still
  stop()
  render()
  update()
}
const music = $('#music')
function musicState(on) {
  $('#sound').setAttribute('aria-pressed', on)
  button('sound', 'sound', on ? 'sound' : 'mute')
}
function musicFailed() {
  musicState(false)
  hint(t('musicError'))
}
music.onplaying = () => musicState(!music.paused)
music.onpause = () => musicState(false)
music.onerror = musicFailed
$('#sound').onclick = () => {
  if (!music.paused && !music.error) {
    music.pause()
    return
  }
  // Keep play() in the tap handler so mobile browsers see user activation.
  if (music.error) music.load()
  music.play().catch((error) => {
    // A second tap can cancel a pending play before the file is buffered.
    if (error.name !== 'AbortError' && !music.error) musicFailed()
  })
}
$('#now').onclick = () => {
  menu.close()
  stop()
  today = newYorkNow()
  resetLights()
  live = true
  selectSeason(today.season)
  selectWeather('auto')
  window.scrollTo(0, 0)
  update()
}
$('#release').onclick = () => {
  menu.close()
  magic('lantern', stage, still)
}
$('#focus').onclick = () => go(close > 0.5 ? 0 : 1340)
$('#season').onclick = () => selectSeason((season + 1) % 4)
$('#weather').onclick = () =>
  selectWeather(skies[(skies.indexOf(mode) + 1) % skies.length])
$('#next').onclick = () => {
  stop()
  setHour((Math.floor(scene.hour / 3) * 3 + 3) % 24)
}
$('#play').onclick = () => {
  if (playing) {
    stop()
    return
  }
  timeJump = null
  playing = true
  live = false
  autopos = scene.hour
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

function compose() {
  const { scale, width: w, baseline } = view
  layer.style.transform = `translate3d(${width / 2 - camera * scale}px,${baseline * scale}px,0) scale(${scale})`
  const near = Math.abs(camera - 1340) < 320 && Math.abs(target - 1340) < 320
  $('#trips').hidden = !trip.active && !near
  $('#driveY').hidden = $('#driveX').hidden = trip.active
  $('#park').hidden = !trip.active
  layer.inert = trip.active || skyline !== null
  if (near !== Boolean(close)) {
    close = Number(near)
    button('focus', near ? 'wide' : 'focus', near ? 'return' : 'lens')
  }
  for (const el of mechanisms)
    el.inert = Math.abs(houseActions[el.id][0] - camera) > w / 2 + 20
  for (const el of secrets)
    el.inert = Math.abs(stops[el.id].x - camera) > w / 2 + 25
  const away = skyline !== null || camera - w / 2 > 60 || camera + w / 2 < -350
  $('#cast').inert = away
  $('#cast').hidden = away
  for (const [el, x] of [
    [modelX, 1460],
    [modelY, 1180],
    [$('#lamp'), 269],
    [$('#mill'), 206],
    [$('#door'), 356],
  ]) {
    el.inert = Math.abs(camera - x) > w / 2 + 30
  }
  drive.hidden = !trip.active && Math.abs(camera - 1340) > w / 2 + 530
}
function update() {
  if (!view) return
  dirty = true
  const hour = live
    ? today.hour
    : (((clockOffset + (scrollY / maxScroll) * 24) % 24) + 24) % 24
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
  scene = {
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
  compose()
}
function resize() {
  width = stage.clientWidth
  height = stage.clientHeight
  const scale = Math.min(height / 900, width / 675)
  const w = width / scale,
    h = height / scale
  const init = !view || Math.abs(target - home()) < 1
  view = {
    scale,
    width: w,
    height: h,
    baseline: h * 0.81,
    pixel: Math.min(3, scale * devicePixelRatio, Math.sqrt(9000000 / (w * h))),
  }
  if (init) {
    player.x = homeBird()
    target = home()
    if (!fromUs || elapsed > 1) camera = target
  }
  maxScroll = $('main').offsetHeight - height
  air.resize(width, height)
  party.layout(w)
  carScale = Math.min(0.5, (w * 0.74) / 1338)
  for (const [el, dx, lift, depth] of [
    [modelY, -669, 51, 0.87],
    [modelX, -219, 0, 1],
  ]) {
    const box = el.querySelector('svg').viewBox.baseVal
    el.style.width = box.width * carScale * depth + 'px'
    el.style.left = 1340 + dx * carScale + 'px'
    el.style.top = 33 - carScale * (lift + (box.height - 10) * depth) + 'px'
  }
  update()
}
let drag
stage.addEventListener('pointerdown', (e) => {
  if (trip.active || e.target !== stage || e.button !== 0) return
  document.activeElement.blur()
  drag = { x: e.clientX, y: e.clientY, start: skyline ?? camera }
  stage.setPointerCapture(e.pointerId)
})
stage.addEventListener('pointermove', (e) => {
  if (!drag) return
  const dx = e.clientX - drag.x
  if (Math.abs(dx) > 6 || drag.active) {
    drag.active = true
    walkTo = null
    if (skyline !== null) {
      skyline = clamp(
        drag.start - dx / (view.scale * skylineZoom(view.height)),
        skylineStops[0][0],
        skylineStops.at(-1)[0],
      )
      const site = nearestSite(skyline)
      if (site !== landmark) selectLandmark(site)
    } else target = camera = clamp(drag.start - dx / view.scale, -2650, 2690)
    dirty = true
  }
})
stage.addEventListener('pointercancel', () => (drag = null))
stage.addEventListener('pointerup', (e) => {
  if (!drag) return
  if (skyline !== null) {
    if (!drag.active)
      selectLandmark(
        nearestSite(
          skyline +
            (e.clientX - width / 2) / (view.scale * skylineZoom(view.height)),
        ),
      )
    drag = null
    dirty = true
    return
  }
  if (!drag.active && Math.abs(drag.y - e.clientY) < 12) {
    const x = clamp(camera + (e.clientX - width / 2) / view.scale, -2650, 2690)
    if (Math.abs(player.x - camera) > view.width / 2) player.x = camera
    if (e.clientY / view.scale < view.baseline - 140)
      velocity = Math.sqrt(
        2200 *
          clamp(
            view.baseline - e.clientY / view.scale - 50,
            0,
            view.baseline - 126,
          ),
      )
    walkTo = x
  }
  drag = null
})
window.addEventListener('keydown', (e) => {
  if (trip.active) {
    if (e.key === 'Escape' && !menu.open) go(1340)
    return
  }
  if (menu.open || e.target === slider || e.metaKey || e.altKey || e.ctrlKey)
    return
  const key = e.key.toLowerCase()
  if (skyline !== null) {
    if (key === 'escape') go(0)
    if (['a', 'arrowleft', 'd', 'arrowright'].includes(key)) {
      e.preventDefault()
      step(['a', 'arrowleft'].includes(key) ? -1 : 1)
    }
    return
  }
  if (['a', 'd', 'arrowleft', 'arrowright'].includes(key)) {
    e.preventDefault()
    if (!move && Math.abs(player.x - camera) > view.width / 2) player.x = camera
    walkTo = null
    move = ['a', 'arrowleft'].includes(key) ? -1 : 1
  } else if (key === ' ' && (e.target === document.body || move)) {
    e.preventDefault()
    if (!e.repeat) velocity = 510
  } else if (key === 'e' && !e.repeat) {
    const candidates = [
      ...secrets,
      ...mechanisms,
      modelX,
      modelY,
      $('#lamp'),
      $('#mill'),
      $('#door'),
      ...party.actors.map((a) => a.button),
    ]
    const dist = (el) => {
      const rect = el.getBoundingClientRect()
      return Math.abs(
        rect.x + rect.width / 2 - width / 2 - (player.x - camera) * view.scale,
      )
    }
    const nearest = candidates
      .filter((el) => el.offsetWidth && !el.inert)
      .sort((a, b) => dist(a) - dist(b))[0]
    if (nearest && dist(nearest) < 180 * view.scale) nearest.click()
  }
})
window.addEventListener('keyup', (e) => {
  if (['a', 'd', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase()))
    move = 0
})
window.addEventListener('blur', () => {
  move = 0
  drag = null
})
function loop(time) {
  requestAnimationFrame(loop)
  if (document.hidden || time - lastFrame < 15) return
  const dt = clamp((time - lastFrame) / 1000, 0, 0.08)
  lastFrame = time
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
  if (trip.active && !menu.open) {
    camera = target = 1340 + trip.step(dt, carScale)
    const flight = ease(trip.flight)
    player.x = camera - (669 * carScale + 75) * (1 - flight) - 238 * flight
    player.y = 240 * flight
    player.facing = trip.active ? -1 : 1
    dirty = true
  }
  if (move || walkTo !== null) {
    const dx = move
      ? move * 400 * dt
      : clamp(walkTo - player.x, -dt * 450, dt * 450)
    player.x = clamp(player.x + dx, -2650, 2690)
    if (dx) player.facing = Math.sign(dx)
    if (walkTo !== null && Math.abs(player.x - walkTo) < 1) walkTo = null
    if (move || Math.abs(player.x - camera) > view.width * 0.36)
      target = player.x
    dirty = true
  }
  if (!trip.active && (velocity > 0 || player.y > 0)) {
    velocity -= dt * 1100
    player.y = clamp(player.y + velocity * dt, 0, view.baseline - 126)
    dirty = true
  }
  if (Math.abs(target - camera) > 0.05 || dirty) {
    camera =
      still || Math.abs(target - camera) < 0.1
        ? target
        : camera + (target - camera) * (1 - Math.exp(-dt * 6))
    compose()
    dirty = true
  }
  if (skyline !== null && !drag && skyline !== landmark[0]) {
    const gap = landmark[0] - skyline
    skyline =
      still || Math.abs(gap) < 0.1 || Math.abs(gap) > 1800
        ? landmark[0]
        : skyline + gap * (1 - Math.exp(-dt * 7))
    dirty = true
  }
  if (still && !dirty) return
  const delta = still ? 0 : dt
  elapsed += delta
  wind -=
    delta *
    (7 + weather.speed * 0.8) *
    Math.sin((weather.direction * Math.PI) / 180)
  spin += delta * (0.17 + weather.speed * 0.019 + boost)
  // The little pinwheel shares the house windmill's gusts, at twice its speed.
  if (delta)
    rotor.setAttribute('transform', `rotate(${((spin * 360) / Math.PI) % 360})`)
  boost = Math.max(0, boost - dt * 3)
  const open = Number($('#door').getAttribute('aria-pressed') === 'true')
  door = still ? open : door + clamp(open - door, -dt * 2.8, dt * 2.8)
  draw(
    {
      ...view,
      ...scene,
      time: elapsed,
      wind,
      camera: skyline === null ? camera : skyline / 0.48,
      skyline,
      baseline: skyline === null ? view.baseline : view.height * 0.665 + 255,
      spin,
      door,
      watch: elapsed - sighting + (still ? 2 : 0),
      puff: elapsed - steam + (still ? 1.6 : 0),
    },
    player,
    active,
  )
  if (!$('#cast').hidden) party.tick(delta, { ...scene, passing: trip.active })
  air.draw(delta, scene)
  dirty = false
}
window.addEventListener(
  'scroll',
  () => {
    if (live && scrollY === 0) return
    stop()
    if (live) clockOffset = today.hour
    live = false
    update()
  },
  { passive: true },
)
window.addEventListener('resize', resize)
setInterval(() => {
  const now = newYorkNow()
  if (now.year !== today.year) {
    $('#cast').replaceChildren()
    party = travelers($('#cast'), now.year, interact)
    party.layout(view.width)
    render()
  }
  if (now.season !== today.season && season === today.season)
    season = now.season
  today = now
  weatherUI()
  applyClimate()
}, 60000)
render()
applyClimate()
resize()
syncWeather((data, source) => {
  current = data
  status = source
  if (mode === 'auto') selectWeather(mode)
})
requestAnimationFrame(loop)
if (width > 320 && collected.size === 0) hint(t('welcome'))
