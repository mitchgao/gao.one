import { palette } from './roster/dress.ts'
import { pins } from './roster/kits.ts'
import { cast, growthAt } from './roster/index.ts'
import { outfit, infant, crawling } from './roster/art.ts'
import { motion } from './roster/motion.ts'
export { cast }
export function sizeAt(person, year) {
  return growthAt(person, year).size
}
// Alternate diagonally paired hands and knees, advancing the cycle by distance.
function crawlRig(button) {
  const torso = button.querySelector('.torso')
  const head = button.querySelector('.crawl-head')
  const limbs = [...button.querySelectorAll('.knee,.palm')]
  let phase = 0,
    stride = 0,
    resting = false
  return (actor, f) => {
    const air = f.height > 0
    const moving = !air && Math.abs(f.speed) > 1
    const state = air
      ? f.velocity > 0
        ? 'jump'
        : 'fall'
      : moving
        ? 'crawl'
        : f.crouch
          ? 'crouch'
          : 'idle'
    const rest =
      !moving &&
      !air &&
      !f.crouch &&
      !f.cast &&
      !f.look &&
      f.mood !== 'wave' &&
      stride < 0.001
    if (resting && rest) return
    resting = rest
    if (rest || f.still) stride = 0
    actor.wrap.dataset.state = button.dataset.state = state
    button.style.translate = '0 ' + -f.height + 'px'
    actor.wrap.style.setProperty(
      '--contact',
      String(Math.max(0.25, 1 - f.height / 130)),
    )
    const rate = moving && !f.still ? Math.abs(f.speed) : 0
    phase += f.dt * rate * 0.085
    stride += (Math.min(1, rate / 100) - stride) * (1 - Math.exp(-18 * f.dt))
    const bounce = f.crouch
      ? 10
      : f.mood === 'wave'
        ? -4 * Math.sin(actor.reaction * 12)
        : -4 * stride * Math.sin(phase) ** 2
    torso.setAttribute('transform', `translate(0 ${bounce})`)
    const tilt = air
      ? -f.velocity * 0.025
      : f.cast || f.mood === 'wave'
        ? -10
        : 4 * stride * Math.sin(phase * 2) + 5 * f.look
    head.setAttribute(
      'transform',
      `translate(0 ${bounce}) rotate(${tilt} 128 89)`,
    )
    limbs.forEach((limb, i) => {
      const side = i === 0 || i === 3 ? 1 : -1
      const x = stride * side * Math.sin(phase) * 16
      const y = air ? -10 : -13 * stride * Math.max(0, side * Math.cos(phase))
      limb.setAttribute('transform', `translate(${x + [12, 25, 0, 0][i]} ${y})`)
    })
  }
}

// Bind SVG nodes once. The independent world position stays on the wrapper
// so both the cast marker and the foot shadow remain on the ground.
function rig(button, person, index) {
  const pose = motion(person.id, index * 1.17)
  const part = (selector) => button.querySelector(selector)
  const pair = (selector) => [...button.querySelectorAll(selector)]
  const legs = pair('.thigh'),
    shins = pair('.shin'),
    boots = pair('.boot')
  const arms = pair('.upper'),
    fore = pair('.fore')
  const head = part('.head'),
    torso = part('.torso'),
    stream = part('.stream'),
    hem = part('.hem'),
    hair = part('.tresses')
  const lamp = part('.hand-lamp')
  const set = (el, transform) => {
    if (el && el.getAttribute('transform') !== transform)
      el.setAttribute('transform', transform)
  }
  const round = (n) => Math.round(n * 10) / 10
  return (actor, frame) => {
    const p = pose(frame)
    if (actor.state !== p.state) {
      actor.state = p.state
      actor.wrap.dataset.state = button.dataset.state = p.state
    }
    if (actor.lift !== p.lift) {
      actor.lift = p.lift
      button.style.translate = '0 ' + -p.lift + 'px'
      actor.wrap.style.setProperty(
        '--contact',
        Math.max(0.22, 1 - p.lift / 280),
      )
    }
    button.style.rotate = p.spin * actor.facing + 'deg'
    set(
      torso,
      `translate(${round(p.hipX - 80)} ${round(p.hipY - 184)}) rotate(${round(p.lean)} 80 184)`,
    )
    set(head, `rotate(${round(p.head)} 80 101)`)
    set(stream, `rotate(${round(p.trail)} 65 110)`)
    set(hem, `rotate(${round(p.trail * 0.32)} 80 153)`)
    set(hair, `rotate(${round(p.trail * 0.5)} 52 60)`)
    for (let i = 0; i < 2; i++) {
      const leg = p.legs[i],
        arm = p.arms[i]
      set(
        legs[i],
        `translate(${round(leg.x)} ${round(leg.y)}) rotate(${round(leg.thigh)})`,
      )
      set(shins[i], `translate(0 53) rotate(${round(leg.shin)})`)
      set(boots[i], `translate(0 53) rotate(${round(leg.ankle)})`)
      set(
        arms[i],
        `translate(${i ? 46 : 112} 120) rotate(${round(arm.shoulder)})`,
      )
      set(fore[i], `translate(0 37) rotate(${round(arm.elbow)})`)
      if (i)
        set(lamp, `rotate(${round(-p.lean - arm.shoulder - arm.elbow)} 0 44)`)
    }
    if (actor.passenger) {
      const baby = actor.passenger
      // Stay attached to the carrier through the bend, jump and landing.
      const dy = p.hipY - 184
      baby.style.translate = `${round(actor.facing * (p.hipX - 80 + p.lean * 0.75) * 1.25)}% calc(${round(dy * 0.9)}% - ${p.lift}px)`
      baby.style.rotate = round(actor.facing * p.lean * 0.65) + 'deg'
      baby.style.left = actor.facing > 0 ? '4%' : '46%'
    }
  }
}

export function attachPin(a, pin) {
  a.button.querySelector('.equipped')?.remove()
  const art = pins.get(pin)?.layer
  if (art) {
    const parent = a.button.querySelector(a.size ? '.torso' : 'svg')
    const pos = a.movement
      ? 'translate(80 92) scale(.70)'
      : a.size
        ? 'translate(103 141) scale(.73)'
        : 'translate(50 101) scale(.86)'
    parent.insertAdjacentHTML(
      'beforeend',
      `<g class="equipped" transform="${pos}">${art('idle', 1, a.size)}</g>`,
    )
  }
}
// Bind the same articulated artwork for the scene and fitting room. Only a
// committed change of look replaces the scene nodes.
export function mountFigure(a, look, year) {
  const { button } = a
  const crawler = a.movement?.mode === 'crawl'
  a.clothes = look
  const svg = crawler
    ? crawling(a, look)
    : a.size
      ? outfit(a, a.size < 0.75, look)
      : infant(a, look)
  button.innerHTML =
    a.skin === '#ffdaad' ? svg : svg.replaceAll('#ffdaad', a.skin)
  const figure = button.firstElementChild
  figure.style.cssText = palette(look, a)
  if (year >= a.silver) figure.style.setProperty('--hair', '#888489')
  a.pose = crawler
    ? crawlRig(button)
    : a.size
      ? rig(button, a, a.positionIndex ?? 0)
      : null
}

export function travelers(root, year, interact) {
  const people = cast.map((p) => ({ ...p, ...growthAt(p, year) }))
  const walkers = people.filter((p) => p.size > 0)
  const actors = people.map((p, i) => {
    const button = document.createElement('button')
    const crawler = p.movement?.mode === 'crawl'
    button.className = crawler ? 'walker crawler' : p.size ? 'walker' : 'baby'
    button.dataset.style = p.prop
    button.dataset.traveler = p.id
    button.style.setProperty('--delay', -i * 1.46 + 's')
    const wrap = document.createElement('div')
    wrap.className = 'actor'
    wrap.append(button)
    const index = walkers.indexOf(p)
    if (p.size) root.append(wrap)
    const actor = {
      ...p,
      wrap,
      button,
      index,
      positionIndex: i,
      facing: 1,
      wait: 1 + i * 1.5,
      reaction: 0,
    }
    button.onclick = () => {
      actor.gesture = 'wave'
      actor.reaction = 2.6
      for (const other of actors)
        if (other !== actor) {
          other.look = 2.8
          other.direction = actor.index > other.index ? 1 : -1
        }
      interact(p.action, button)
    }
    return actor
  })
  for (const a of actors.filter((a) => !a.size)) {
    const carrier = actors.find((c) => c.id === a.carrier)
    carrier.wrap.append(a.button)
    carrier.passenger = a.button
  }
  function walker(id) {
    const actor = actors.find((a) => a.id === id)
    return actor.size ? actor : actors.find((a) => a.id === actor.carrier)
  }
  function layout(w, start, roster) {
    const height = Math.min(212, w * 0.3)
    const space = height * 0.56
    for (const a of actors) {
      if (!a.size) continue
      a.slot = space * a.index
      const size = height * a.size * (a.height || 1)
      a.heightPx = size
      a.floor = a.index % 2 ? 27 : 14
      a.scale = size / 305
      a.wrap.style.height = size + 'px'
      a.wrap.style.width =
        (a.movement ? (size * 200) / 150 : (size * 160) / 305) + 'px'
      a.x ??= roster[a.id].hudsonX ?? start + a.slot
      a.wrap.style.top = a.floor + 'px'
      a.wrap.style.zIndex = String(2 + (a.index % 2))
    }
  }
  // A nearby disturbance gets the group looking in the same direction.
  function notice(direction) {
    for (const a of actors) {
      a.look = 1.25 + Math.random() * 1.3
      a.direction = direction
    }
  }
  function tick(
    dt,
    { hour, season, weather, night, passing, still, glide },
    player,
    data,
  ) {
    const lead = walker(data.selected)
    for (const a of actors) {
      const record = data.roster[a.id]
      const pin = record.equipment.accessory1
      if (a.clothes !== record.look || !a.button.firstChild) {
        mountFigure(a, record.look, year)
        a.pin = undefined
      }
      if (pin !== a.pin) {
        a.pin = pin
        attachPin(a, pin)
      }
      if (!a.size) continue
      const active = a === lead
      if (active) {
        a.x = player.x
        a.facing = player.facing
      }
      a.wrap.classList.toggle('leader', active)
      a.wrap.classList.toggle('airborne', active && player.y > 1)
      a.wrap.classList.toggle('duck', active && player.crouched)
      a.button.classList.toggle('chosen', data.selected === a.id)
      const position = a.x + 'px 0px'
      if (a.wrap.style.translate !== position) a.wrap.style.translate = position
      const facing = a.facing < 0 ? '-1 1' : '1'
      if (a.button.style.scale !== facing) a.button.style.scale = facing
    }
    for (const baby of actors)
      if (!baby.size)
        baby.button.classList.toggle('chosen', data.selected === baby.id)
    const rain = weather.kind === 'rain'
    const cold = season === 3 || weather.temp < 7 || weather.kind === 'flurry'
    const rest = hour >= 21 || hour < 6
    root.classList.toggle('cold', cold)
    root.classList.toggle('rain', rain)
    root.classList.toggle('dark', night > 0.47)
    root.classList.toggle('windy', weather.speed > 20)
    root.classList.toggle('rest', rest)
    root.classList.toggle('warm', !cold && !rain && season === 1)
    for (const a of actors) {
      a.wait -= dt
      a.look = Math.max(0, (a.look || 0) - dt)
      a.reaction = Math.max(0, a.reaction - dt)
      if (a.wait <= 0) {
        const active = a.size < 0.75 && !rest && !rain
        a.wait = (active ? 2 : 4) + Math.random() * 4
        a.mood =
          active && Math.random() < 0.48
            ? 'hop'
            : hour < 10
              ? 'stretch'
              : hour < 18
                ? 'wave'
                : 'watch'
      }
      const idle = rest
        ? 'watch'
        : rain
          ? 'shelter'
          : a.wait < 1.7
            ? a.mood
            : 'idle'
      if (!a.size) {
        a.button.classList.toggle('happy', !still && a.reaction > 0)
        continue
      }
      const active = a === lead
      a.cast = still ? 0 : Math.max(0, (a.cast || 0) - dt)
      a.pose(a, {
        dt,
        scale: a.scale,
        still,
        speed: active ? player.vx : 0,
        height: active ? Math.max(0, player.y) : 0,
        velocity: active ? player.vy : 0,
        crouch: active && player.crouched,
        glide: active && glide,
        cast: a.cast,
        mood: still
          ? 'idle'
          : a.reaction > 0 || passing
            ? a.gesture || 'wave'
            : a.look
              ? 'watch'
              : idle || 'idle',
        look: still ? 0 : a.look ? a.direction || 1 : rest ? -0.6 : 0,
      })
    }
  }
  return { layout, tick, actors, notice, walker }
}
