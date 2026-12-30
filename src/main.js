import { mill, gear } from './castle.js'
import './style.css'
import { icon, words, scenes, moments, currentPortrait } from './content.js'
import { breeze, flyPlane, toggleRiver } from './effects.js'
import { cars, setupCars } from './cars.js'

const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const view = $('#stage'),
  world = $('#landscape'),
  menu = $('dialog')
const wind = breeze($('canvas'))
const today = currentPortrait()
const fromUs = location.hash === '#us'
if (fromUs) history.replaceState(null, '', location.pathname + location.search)
let zh = false,
  still = matchMedia('(prefers-reduced-motion: reduce)').matches
let glowing = false
let width,
  height,
  unit,
  current = -1,
  moment = -1,
  model = 'y'
const t = (key) => words[key][Number(zh)]
const nodes = all('section')
const positions = [0, 1, 2, 3, 4, 6, 10]
const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x))
const ease = (x) => x * x * (3 - 2 * x)
const labels = (el, value) => {
  el.setAttribute('aria-label', value)
  el.title = value
}

const drive = $('#driveway')
drive.innerHTML = mill + gear + cars
const vehicles = setupCars(drive, () => still)
const modelX = $('.car.x'),
  modelY = $('.car.y'),
  yard = $('#courtyard')
const props = [$('.gear'), $('.mill')]
all('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
const pictures = [
  'together',
  'home',
  'wander',
  'explore',
  'someday',
  'dusk',
].map((name, i) => {
  if (i === 1) return $('#base')
  const image = new Image()
  image.alt = ''
  image.dataset.src = '/hd/' + name + '-3840.webp'
  image.fetchPriority = 'low'
  if (today === i) image.src = image.dataset.src
  $('#paintings').append(image)
  return image
})
function loadPictures() {
  for (const image of pictures) if (!image.src) image.src = image.dataset.src
}
window.addEventListener('load', loadPictures)
function go(position) {
  menu.close()
  window.scrollTo({
    top: position * unit,
    behavior: still ? 'instant' : 'smooth',
  })
}
function fillNav(id, items, click) {
  return items.map((_, i) => {
    const btn = document.createElement('button')
    btn.onclick = () => click(i)
    $(id).append(btn)
    return btn
  })
}
const dots = fillNav('#dots', scenes, (i) => go(positions[i]))
const chapters = fillNav('#chapters', scenes, (i) => go(positions[i]))
const stops = fillNav('#stops', moments, (i) => go(6 + i * 0.75))
function clock() {
  const date = new Date(),
    timeZone = 'America/New_York'
  $('time').textContent = date.toLocaleTimeString(zh ? 'zh-CN' : 'en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })
  const hour = Number(
    date.toLocaleString('en-GB', {
      timeZone,
      hour: '2-digit',
      hourCycle: 'h23',
    }),
  )
  $('#clock i').innerHTML = icon(hour < 6 || hour >= 19 ? 'moon' : 'sun')
}
setInterval(clock, 15000)

function renderCar() {
  labels(modelX, t('wings'))
  labels(modelY, t('flash'))
  $('#car-title').textContent =
    model === 'y' ? 'Model Y Juniper' : 'Model X Plaid'
  $('#car-info').textContent = t(model)
  $('#other-car').innerHTML =
    '<span>' +
    (model === 'y' ? 'Model X' : 'Model Y') +
    '</span>' +
    iconWrap(model === 'x' ? 'right' : 'left')
  labels($('#lights'), t(model === 'x' ? 'wings' : 'flash'))
  $('#lights i').innerHTML = icon(model === 'x' ? 'wings' : 'bulb')
}
function iconWrap(name) {
  return '<i>' + icon(name) + '</i>'
}
function renderWords() {
  document.documentElement.lang = zh ? 'zh' : 'en'
  $('#lang').textContent = zh ? 'EN' : '中'
  $('h1').innerHTML = zh ? '此心安处是吾乡' : 'All of us. <em>As one.</em>'
  $('#opening p').textContent = zh ? 'All of us. As one.' : '此心安处是吾乡'
  $('#opening p').lang = zh ? 'en' : 'zh'
  all('[data-word]').forEach((el) => (el.textContent = t(el.dataset.word)))
  for (const name of [
    'lang',
    'menu',
    'close',
    'sound',
    'previous',
    'next',
    'shortcut',
    'scroll',
  ])
    labels($('#' + name), t(name === 'shortcut' ? 'time' : name))
  $('#dots').setAttribute('aria-label', t('chapters'))
  menu.setAttribute('aria-label', t('chapters'))
  scenes.forEach((key, i) => {
    dots[i].setAttribute('aria-label', t(key))
    chapters[i].textContent = t(key)
  })
  stops.forEach((btn, i) => labels(btn, t(moments[i])))
  $('#moment').textContent = t(moments[Math.max(0, moment)])
  $('#motion span').textContent = t(still ? 'play' : 'pause')
  $('#motion i').innerHTML = icon(still ? 'play' : 'pause')
  $('#motion').setAttribute('aria-pressed', !still)
  $('#magic span').textContent = t(glowing ? 'day' : 'light')
  clock()
  renderCar()
}

// Chapters use viewport distances. Four shorter intervals advance the family album.
function resize() {
  width = view.clientWidth
  height = view.clientHeight
  unit = ($('main').offsetHeight - height) / positions.at(-1)
  wind.resize(width, height)
  update()
}
function update() {
  const p = clamp(scrollY / unit, 0, 10)
  const narrow = width <= height
  const chapter = p < 3.5 ? Math.round(p) : p < 5.5 ? 4 : p < 9.5 ? 5 : 6
  const step = clamp(Math.round((p - 6) / 0.75), 0, 4)
  const dusk = still ? Number(p >= 9.5) : ease(clamp((p - 9.08) / 0.88))
  const windows = still
    ? Number(chapter === 3)
    : ease(clamp((0.96 - Math.abs(p - 3)) / 0.52))
  const night = Math.max(dusk, glowing ? windows : 0)
  const selected = p < 4.5 ? 'x' : 'y'
  if (model !== selected) {
    model = selected
    renderCar()
  }
  const album = chapter === 5
  const pose = album ? step : today
  if (p > 0.1 && !pictures.at(-1).src) loadPictures()
  pictures.forEach((image, i) => {
    if (i !== 1) image.style.opacity = i === 5 ? night : Number(i === pose)
  })
  drive.style.filter = night ? 'brightness(' + (1 - 0.32 * night) + ')' : 'none'
  wind.dusk(night)
  if (chapter !== current) {
    current = chapter
    nodes.forEach((el, i) => {
      el.inert = i !== current
      dots[i].setAttribute('aria-current', i === current)
      chapters[i].setAttribute('aria-current', i === current)
    })
    $('#scroll').hidden = chapter === 6
    $('#scroll').style.display = chapter === 6 ? 'none' : ''
    $('#shortcut').style.visibility = chapter >= 2 ? 'hidden' : ''
  }
  if (moment !== step) {
    moment = step
    stops.forEach((button, i) =>
      button.setAttribute('aria-current', i === step),
    )
    $('#moment').textContent = t(moments[step])
    $('#previous').disabled = step === 0
    $('#next').disabled = step === 4
  }

  // Each camera is [horizontal focus, vertical focus, magnification].
  // Interpolate through a wide shot on long moves so the landscape stays legible.
  const home = [0.465, 0.52, 1]
  const camera = narrow
    ? [
        home,
        [0.155, 0.51, 1.12],
        [0.45, 0.57, 1.04],
        [0.819, 0.34, 1],
        [0.814, 0.56, 1.42],
        [0.89, 0.58, 1.38],
        [0.47, 0.54, 1],
        [0.47, 0.54, 1],
        [0.47, 0.54, 1],
        [0.47, 0.54, 1],
        home,
      ]
    : [
        home,
        [0.215, 0.52, 1.87],
        [0.347, 0.65, 1.76],
        [0.705, 0.345, 1.54],
        [0.755, 0.585, 2.22],
        [0.815, 0.6, 2.36],
        [0.47, 0.53, 1],
        [0.47, 0.53, 1],
        [0.47, 0.53, 1],
        [0.47, 0.53, 1],
        home,
      ]
  const i = still ? Math.round(p) : Math.floor(p)
  const mix = still ? 0 : ease(clamp((p - i - 0.12) / 0.76))
  const [cx, cy, zoom] = camera[i].map(
    (a, j) => a + (camera[Math.min(10, i + 1)][j] - a) * mix,
  )
  const wide = Math.max(
    width,
    height * (narrow ? Math.min(1.65, (width / height) * 3.25) : 1.51),
  )
  const tall = Math.max(height, width / 2.25)
  const z = Math.max(
    1,
    zoom -
      (i === 2 || i === 5
        ? Math.sin(Math.PI * mix) * (narrow ? 0.035 : i === 2 ? 0.48 : 0.85)
        : 0),
  )
  const w = wide * z,
    h = tall * z
  const x = clamp(width / 2 - cx * w, width - w, 0)
  const y = clamp(height / 2 - cy * h, height - h, 0)
  // Render at the camera's final resolution. Scaling a composited layer
  // here would keep the browser's low resolution texture as we approach.
  world.style.width = w + 'px'
  world.style.height = h + 'px'
  world.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
  Object.assign(drive.style, {
    width: w + 'px',
    height: h + 'px',
    transform: 'translate3d(' + x + 'px,' + y + 'px,0)',
  })
  // Match the wide shot to the separately painted courtyard close-up.
  const close = still
    ? Number(chapter === 4)
    : ease(clamp(Math.min(p - 3.35, 5.65 - p) / 0.45))
  world.style.visibility = close === 1 ? 'hidden' : 'visible'
  const pan = still ? Number(model === 'y') : ease(clamp((p - 4.14) / 0.72))
  yard.style.opacity = close
  yard.style.transform =
    'scale(' + (1.12 - 0.09 * close) + ') translateX(' + (0.5 - pan) * 2 + '%)'
  for (const prop of props) prop.style.opacity = 1 - close
  const blend = (a, b) => a + (b - a) * close
  // Keep both cars in frame. The Juniper sits a little nearer the viewer.
  const unitWidth = narrow
    ? Math.min(width * 0.72, height * 0.395)
    : Math.min(width * 0.38, height * 0.76)
  const xWidth = unitWidth * (1 - 0.15 * pan)
  const yWidth = unitWidth * (0.8 + 0.16 * pan)
  const pairWidth = xWidth + yWidth - unitWidth * (0.08 - 0.028 * pan)
  const offset = Math.min(width * 0.215, unitWidth * 0.39)
  const xLeft = narrow
    ? (width - xWidth - offset) / 2
    : width * 0.65 - pairWidth / 2
  const yLeft = narrow
    ? (width - yWidth + offset) / 2
    : xLeft + pairWidth - yWidth
  const yRoad = height * (narrow ? 0.84 : 0.85)
  const xRoad = yRoad - unitWidth * (narrow ? 0.355 + 0.057 * pan : 0.105)
  function placeCar(button, left, top, fraction, targetLeft, road, large) {
    const box = button.querySelector('svg').viewBox.baseVal
    const ratio = box.height / box.width
    const carWidth = blend(w * fraction, large)
    const px = blend(w * left, targetLeft - x)
    const py = blend(h * top, road - large * ratio - y)
    Object.assign(button.style, {
      left: px + 'px',
      top: py + 'px',
      width: carWidth + 'px',
    })
    const visibleWidth =
      Math.min(px + x + carWidth, width) - Math.max(px + x, 0)
    const visibleHeight =
      Math.min(py + y + carWidth * ratio, height) - Math.max(py + y, 0)
    button.inert = visibleWidth < 24 || visibleHeight < 18
  }
  placeCar(modelX, 0.748, 0.61, 0.132, xLeft, xRoad, xWidth)
  placeCar(modelY, 0.872, 0.631, 0.118, yLeft, yRoad, yWidth)
  $('#shade').style.setProperty(
    '--side',
    0.88 * ease(clamp(Math.min(p, 6 - p))),
  )
  nodes.forEach((el, j) => {
    const d =
      j === 5
        ? p - clamp(p, 6, 9)
        : j === 4
          ? p - clamp(p, 4, 5)
          : p - positions[j]
    const alpha = still
      ? Number(j === chapter)
      : 1 - ease(clamp((Math.abs(d) - 0.2) / 0.4))
    el.style.opacity = alpha
    el.style.transform = still
      ? 'none'
      : 'translateY(' + clamp(-d * 14, -12, 12) + 'vh)'
  })
}
function motion() {
  document.documentElement.classList.toggle('still', still)
  wind.enable(!still)
  renderWords()
  update()
}
$('#lang').onclick = () => {
  zh = !zh
  renderWords()
}
$('#sound').onclick = async () => {
  const on = await toggleRiver()
  $('#sound i').innerHTML = icon(on ? 'sound' : 'mute')
  $('#sound').setAttribute('aria-pressed', on)
}
$('#fly').onclick = () => flyPlane(still)
$('#motion').onclick = () => {
  still = !still
  motion()
}
$('#magic').onclick = () => {
  glowing = !glowing
  $('#magic').setAttribute('aria-pressed', glowing)
  $('#magic span').textContent = t(glowing ? 'day' : 'light')
  $('#magic i').innerHTML = icon(glowing ? 'sun' : 'moon')
  const night = pictures.at(-1)
  night.getAnimations().forEach((a) => a.cancel())
  if (!still) {
    night.animate(
      [{ opacity: Number(!glowing) }, { opacity: Number(glowing) }],
      { duration: 900, easing: 'ease-in-out' },
    )
  }
  update()
}
$('#lights').onclick = () => {
  if (model === 'x') vehicles.toggle()
  else vehicles.flash()
}
$('#other-car').onclick = () => go(model === 'x' ? 5 : 4)
$('#previous').onclick = () => go(6 + (moment - 1) * 0.75)
$('#next').onclick = () => go(6 + (moment + 1) * 0.75)
$('#today').onclick = () => go(6 + today * 0.75)
$('#scroll').onclick = () =>
  go(
    current === 5
      ? moment === 4
        ? 10
        : 6 + (moment + 1) * 0.75
      : current === 4 && model === 'x'
        ? 5
        : positions[current + 1],
  )
$('#shortcut').onclick = $('#jump').onclick = () => go(6)
$('#menu').onclick = () => menu.showModal()
$('#close').onclick = () => menu.close()
menu.onclick = (e) => {
  if (
    e.target === menu &&
    (e.offsetX < 0 ||
      e.offsetX > menu.clientWidth ||
      e.offsetY < 0 ||
      e.offsetY > menu.clientHeight)
  )
    menu.close()
}
$('.brand').onclick = (e) => {
  e.preventDefault()
  go(0)
}
$('#back').onclick = () => go(0)
window.addEventListener('resize', resize)
window.addEventListener('scroll', update, { passive: true })
resize()
motion()
if (!still && scrollY === 0) {
  const duration = fromUs ? 2450 : 1500
  const target = world.style.transform
  const near =
    'translate(' +
    width * 0.5 +
    'px,' +
    height * 0.53 +
    'px) scale(1.68) translate(-46%,-65%)'
  for (const layer of [world, drive]) {
    const animation = layer.animate(
      [
        { transform: fromUs ? near : target + ' scale(1.06)' },
        { transform: target },
      ],
      { duration, easing: 'cubic-bezier(.22,.7,.24,1)' },
    )
    window.addEventListener('scroll', () => animation.cancel(), { once: true })
  }
  const welcome = $('#opening').animate(
    [
      { opacity: 0, transform: 'translateY(16px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { delay: fromUs ? 600 : 100, duration: 1000, fill: 'backwards' },
  )
  window.addEventListener('scroll', () => welcome.cancel(), { once: true })
}
