import { destination } from '../ui/destination.js'
import { family } from '../ui/family.js'
import { companion } from '../pets/view.ts'
import { partyState } from '../engine/party.ts'
import { partyPanel } from '../ui/party.js'
import { riverLights, spirits } from './spirits.js'
import { dayClock } from '../ui/timeline.js'
import { layout } from './layout.js'
import { pan } from '../engine/pan.ts'
import { monitor } from '../ui/monitor.js'
import { labels } from '../ui/labels.js'
import { weatherPanel } from '../ui/climate.js'
import seal from '/seal.svg?raw'
import { sites, skylineZoom } from '../world/landmarks.ts'
import { world } from '../world/stage.ts'
import { roadTrip } from '../drive.js'
import { cars, setupCars } from '../cars.js'
import { words } from '../content.js'
import { atmosphere, flyPlane, magic } from '../effects.js'
import { newYorkNow } from '../weather.js'
import { travelers } from '../travelers.js'
import { cottage } from './hudson.ts'
import { spawn, advance } from '../engine/physics.ts'
import { viewport, follow } from '../engine/camera.ts'
import { run } from '../engine/loop.ts'
import { controls } from '../engine/input.ts'
import { audio } from '../ui/audio.js'
import { discoveries } from '../ui/journal.js'
import { gamepad } from '../ui/gamepad.ts'
import { points, nearestInteraction } from './points.js'
import { daylight } from './daylight.js'
import { navigation } from './navigation.js'
export async function start(maps, homeMap, save, version) {
  const { data } = save,
    { settings } = data
  const $ = (s) => document.querySelector(s)
  const clamp = (n, l = 0, h = 1) => Math.max(l, Math.min(h, n))
  const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
  const stage = $('#stage'),
    layer = $('#world'),
    drive = $('#driveway')
  const menu = $('dialog')
  const fromUs = location.hash === '#us'

  const badge = $('#home')
  badge.innerHTML = seal
  badge.querySelector('svg').setAttribute('aria-hidden', 'true')
  const rotor = badge.querySelector('#seal-rotor')
  let today = newYorkNow()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let still = motion.matches,
    zh = settings.zh ?? navigator.language.startsWith('zh')
  let width,
    height,
    lightOverride = null
  let scene, hintTimer

  const t = (k) => words[k][Number(zh)]
  const { choices, button, symbol, label, paintLabels } = labels(t)
  function hint(text) {
    clearTimeout(hintTimer)
    $('#hint').textContent = text
    $('#hint').classList.add('on')
    hintTimer = setTimeout(() => $('#hint').classList.remove('on'), 3600)
  }
  window.addEventListener('storage', (e) => {
    if (e.key === 'gao.save' && !save.cleared)
      hint(
        zh
          ? '存档已更改，请刷新后继续'
          : 'Save changed in another tab. Reload to continue.',
      )
  })
  const timeline = dayClock(
    button,
    update,
    () => today.hour,
    () => scene,
  )
  const draw = world($('#sky'), $('#garden'), $('#front'))

  const destinations = homeMap.zones
  const team = partyState(data, today.year)
  const displayName = (id) => team.displayName(id, zh)
  const player = spawn(homeMap.spawns.home)
  const journal = discoveries(save, t, walkToPlace, () => still)
  const pad = gamepad(data, save.write, save.reset, version)
  const marker = destination(stage, layer)
  function stopWalking(arrived = false) {
    walkTo = null
    placeFocus = null
    marker.clear(arrived)
  }
  const nav = await navigation(
    maps,
    homeMap,
    player,
    save,
    (p) => {
      camera = target = p.x
      stopWalking()
      dirty = true
      compose()
    },
    () => hint(t('failed')),
  )
  if (fromUs)
    history.replaceState(null, '', location.pathname + location.search)
  const { session, ui } = nav
  const outside = () => session.map.id === homeMap.id
  const blocked = () =>
    menu.open ||
    familyUI.panel.open ||
    sheet.panel.open ||
    $('#atlas').open ||
    session.busy
  const input = controls($('#pad'), press, blocked)
  const garage = destinations.drive
  const skylineStops = Object.values(sites)
  let skyline = null,
    landmark = sites.empire
  let camera = fromUs && !still ? homeMap.zones.pier + 260 : 0,
    target = 0,
    carScale = 1

  let elapsed = 0,
    wind = 0,
    spin = 0,
    boost = 0,
    door = 0,
    walkTo = null,
    placeFocus = null,
    dirty = true
  let view,
    jumping = false
  $('#door').onclick = () => {
    const el = $('#door')
    el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true')
    party.notice(1)
    dirty = true
  }
  // Positions share the world coordinates used by the cottage canvas.
  let sighting = -10,
    steam = -10

  const switches = new Map()
  function resetLights() {
    switches.clear()
    lightOverride = null
  }
  const { houseActions, mechanisms, active, secrets } = points(
    layer,
    () => still,
    () => {
      party.notice(1)
      dirty = true
    },
    (id) => journal.find(id),
    {
      tower: () => {
        resetLights()
        timeline.tower(still)
      },

      chimney: (reset) => {
        steam = reset ? -10 : elapsed
      },
      scope: (reset) => {
        sighting = reset ? -10 : elapsed
      },
      window: (i) => {
        switches.set(i, Number(scene.rooms[i] < 0.5))
        update()
      },
    },
  )
  drive.innerHTML = cars
  const modelX = $('.car.x'),
    modelY = $('.car.y')
  const trip = roadTrip(
    stage,
    setupCars(drive, () => still),
  )
  function startRide(car) {
    if (trip.active) return
    input.reset()
    stopWalking()
    player.vx = player.vy = 0
    trip.start(car, still)
    dirty = true
  }
  $('#driveX').onclick = () => startRide(modelX)
  $('#driveY').onclick = () => startRide(modelY)
  $('#park').onclick = () => go(garage)
  const air = atmosphere($('#air'))
  let party = travelers($('#cast'), today.year, interact)
  const pet = companion($('#cast'), data.pet)
  const familyUI = family({
    stage,
    save,
    team,
    actors: () => party.actors,
    language: () => zh,
    displayName,
    choosePet(kind) {
      data.pet = kind
      pet.choose(kind)
      dirty = true
      save.write()
    },
    home: () => walkToPlace(0),
  })
  const lights = riverLights(layer, save, team, hint, () => zh)
  const sheet = partyPanel(
    team,
    save,
    (id) =>
      selectActor(
        party.actors.find((a) => a.id === id),
        false,
      ),
    castSkill,
    () => ({
      x: player.x,
      bounds: homeMap.bounds,
      spirits,
      found: lights.found,
    }),
    () => zh,
    () => paintLabels({ party, playing: timeline.playing, displayName }),
  )
  sheet.panel.onclose = () => {
    dirty = true
    sheet.update(true)
  }
  for (const car of [modelX, modelY])
    car.addEventListener('click', () => {
      party.notice(1)
      journal.find(car === modelX ? 'wings' : 'flash')
    })
  function interact(action, origin, talk = true) {
    const actor = party.actors.find((a) => a.action === action)
    if (actor) {
      const greeting = actor.id !== data.selected
      selectActor(actor, false)
      if (talk) familyUI.speak(actor.id, greeting ? 'greet' : 'talk')
    }
    if (!origin.getClientRects().length) origin = badge
    journal.find(action)
    chime()
    if (action === 'plane') flyPlane(still, origin)
    else magic(action, origin, still)
  }
  $('#mill').onclick = () => {
    journal.find('mill')
    boost = 6
    magic('spark', $('#mill'), still)
  }
  $('#lamp').onclick = () => {
    journal.find('lamp')
    switches.clear()
    lightOverride = !(lightOverride ?? scene.night > 0.35)
    update()
    magic('spark', $('#lamp'), still)
  }
  const climate = weatherPanel(
    stage,
    today,
    settings,
    save.write,
    { t, symbol, label, choices },
    update,
  )
  function render() {
    pad.render(zh)
    sheet.update(true)
    lights.render()
    document.documentElement.lang = zh ? 'zh' : 'en'
    document.documentElement.classList.toggle('still', still)
    journal.render()
    paintLabels({ party, playing: timeline.playing, displayName })
    climate.render()
    selectLandmark(landmark)
    if (menu.open) show()
  }
  function show() {
    input.reset()
    jumping = false
    $('h1').textContent = t('menu')
    choices(
      '#places',
      [...Object.keys(destinations), 'skyline'],
      skyline === null ? null : 'skyline',
      (key) => {
        if (key === 'skyline') {
          go(0)
          input.reset()
          skyline = sites.empire[0]
          selectLandmark(sites.empire)
          stage.classList.add('skyline')
          hint(t('tourTime'))
          compose()
        } else walkToPlace(key === 'house' ? cottage : destinations[key])
      },
    )
    if (!menu.open) menu.showModal()
  }
  const stop = timeline.stop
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
  function walkToPlace(x) {
    if (!outside()) return
    familyUI.cancel()
    menu.close()
    stopWalking()
    placeFocus = x === 0 ? home() : x
    walkTo = approachPoint(x)
  }
  function approachPoint(x) {
    if (x === 0) return homePosition()
    return x === garage ? garage - 669 * carScale - 75 : x - 150
  }
  function go(x) {
    familyUI.cancel()
    if (!outside()) return
    Object.assign(player, spawn(homeMap.spawns.home))
    jumping = false
    skyline = null
    stage.classList.remove('skyline')
    timeline.endPreview()
    if (trip.active) {
      trip.park()
      player.y = 0
      player.facing = 1
    }
    stop()
    menu.close()
    target = x === 0 ? home() : x
    stopWalking()
    player.x = approachPoint(x)
    dirty = true
  }
  function homeStart() {
    const start =
      view.width < 845 ? homeMap.spawns.portrait : homeMap.spawns.home
    return start.x
  }
  function homePosition() {
    return homeStart() + party.walker(data.selected).slot
  }
  function rememberWalker() {
    const walker = party.walker(data.selected)
    walker.x = player.x
    walker.facing = player.facing
    data.roster[walker.id].hudsonX = player.x
  }
  function home() {
    return clamp(440 - view.width * 0.5, 0, 37)
  }
  function stepLandmark(direction) {
    const n = skylineStops.length
    const next = (skylineStops.indexOf(landmark) + direction + n) % n
    selectLandmark(skylineStops[next])
    if (still) skyline = landmark[0]
  }
  badge.onclick = () => {
    if (!outside()) return ui.show(zh)
    if (trip.active || skyline !== null) return go(0)
    input.reset()
    jumping = false
    stopWalking()
    player.vx = 0
    familyUI.open()
  }
  $('#menu').onclick = show
  const openMap = () => {
    menu.close()
    ui.show(zh)
  }
  $('#map').onclick = openMap
  $('#mapLabel').onclick = openMap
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
    settings.zh = zh
    save.write()
    render()
  }
  const chime = audio(homeMap.music, settings, save.write, button, hint, t)
  $('#now').onclick = () => {
    menu.close()
    stop()
    today = newYorkNow()
    resetLights()
    timeline.sync()
    climate.local(today.season)
    update()
  }
  const position = layout({
    button,
    layer,
    trip,
    drive,
    garage,
    modelX,
    modelY,
    houseActions,
    mechanisms,
    secrets,
  })
  function compose() {
    position(camera, target, view, skyline)
  }
  function update() {
    if (!view) return
    dirty = true
    const hour = timeline.hour()
    scene = daylight({
      hour,
      today,
      ...climate.state,
      still,
      lightOverride,
      switches,
    })
    compose()
  }
  function resize() {
    width = stage.clientWidth
    height = stage.clientHeight
    const init = !view
    const atHome =
      !init &&
      outside() &&
      Math.abs(target - home()) < 1 &&
      Math.abs(player.x - homePosition()) < 1
    view = viewport(
      width,
      height,
      matchMedia('(pointer: coarse)').matches
        ? Math.min(2, devicePixelRatio)
        : devicePixelRatio,
    )
    const w = view.width
    party.layout(w, homeStart(), data.roster)
    if ((init || atHome) && outside()) {
      player.x = homePosition()
      target = home()
      if (!fromUs || elapsed > 1) camera = target
    }
    if (init && !fromUs && data.current?.map === session.map.id) {
      const p = data.current,
        b = session.map.bounds
      if (
        p.x >= b.left &&
        p.x <= b.right &&
        p.y >= b.bottom &&
        p.y <= b.top &&
        Number.isFinite(p.camera)
      ) {
        // A former carried traveler shared the carrier's coordinates.
        const member = team.active()
        if (
          outside() &&
          member.movement &&
          member.record.hudsonX === undefined
        ) {
          player.x = p.x + 110 <= b.right ? p.x + 110 : p.x - 110
          player.y = 0
        } else Object.assign(player, spawn(p))
        // Older saves may have panned completely away from the active traveler.
        const savedCamera = clamp(p.camera, b.left, b.right)
        camera = target =
          Math.abs(savedCamera - player.x) > view.width * 0.48
            ? player.x
            : savedCamera
      }
    }
    air.resize(width, height)
    carScale = Math.min(0.5, (w * 0.74) / 1338)
    for (const [el, dx, lift, depth] of [
      [modelY, -669, 51, 0.87],
      [modelX, -219, 0, 1],
    ]) {
      const box = el.querySelector('svg').viewBox.baseVal
      el.style.width = box.width * carScale * depth + 'px'
      el.style.left = garage + dx * carScale + 'px'
      el.style.top = 33 - carScale * (lift + (box.height - 10) * depth) + 'px'
    }
    update()
  }
  const gestures = pan(
    stage,
    () => blocked() || trip.active,
    () => skyline ?? camera,
    (start, dx) => {
      if (skyline === null) return
      skyline = clamp(
        start - dx / (view.scale * skylineZoom(view.height)),
        skylineStops[0][0],
        skylineStops.at(-1)[0],
      )
      const site = nearestSite(skyline)
      if (site !== landmark) selectLandmark(site)
      dirty = true
    },
    (x, y) => {
      const dx = (x - width / 2) / view.scale
      if (skyline !== null) {
        selectLandmark(nearestSite(skyline + dx / skylineZoom(view.height)))
        return
      }
      // Keep a visible destination under the pointer even during camera easing.
      target = Math.abs(player.x - camera) > view.width / 2 ? player.x : camera
      placeFocus = null
      walkTo = clamp(
        camera + dx,
        session.map.bounds.left,
        session.map.bounds.right,
      )
      if (outside())
        marker.mark(x, y, walkTo, party.walker(data.selected).floor, still)
    },
    (dy) => {
      if (skyline !== null && dy) timeline.preview((dy / height) * 6)
    },
  )
  function use() {
    if (ui.interact(zh)) return
    if (!outside()) {
      const npc = session.map.npcs.find(
        (n) => Math.hypot(n.x - player.x, n.y - player.y) < 120,
      )
      if (npc) hint(npc.dialogue.map((line) => line[Number(zh)]).join(' '))
      return
    }
    nearestInteraction(
      [
        ...secrets,
        ...mechanisms,
        modelX,
        modelY,
        $('#lamp'),
        $('#mill'),
        $('#door'),
        ...lights.buttons,
      ],
      width / 2 + (player.x - camera) * view.scale,
      view.scale,
    )
  }
  function selectActor(actor, notify = true) {
    if (!actor || actor.id === data.selected) return
    const leader = party.walker(actor.id)
    if (outside() && leader !== party.walker(data.selected)) {
      rememberWalker()
      const x = clamp(leader.x, homeMap.bounds.left, homeMap.bounds.right)
      Object.assign(player, spawn({ x, y: 0 }), { facing: leader.facing })
      jumping = false
      stopWalking()
      if (Math.abs(target - x) > view.width * 0.39) target = x
    }
    data.selected = actor.id
    dirty = true
    sheet.update(true)
    persist()
    if (notify && outside()) familyUI.speak(actor.id, 'greet')
  }
  function castSkill(index) {
    if (!outside() || trip.active || skyline !== null || blocked()) return
    if (Math.abs(camera - player.x) > view.width * 0.4) target = player.x
    const before = team.active().record.level
    const result = team.castSkill(index)
    if (!result) return hint(zh ? '技能尚未就绪' : 'Skill not ready')
    const { skill, power } = result
    const actor = party.actors.find((a) => a.id === data.selected)
    if (skill.effect === 'launch') {
      player.vy = power
      player.ground = ''
    }
    actor.gesture = 'wave'
    actor.reaction = 1
    party.walker(actor.id).cast = 0.65
    if (!still) {
      const ring = document.createElement('span')
      ring.className = 'cast-ring'
      ring.style.color = actor.coat
      party.walker(actor.id).wrap.append(ring)
      ring.addEventListener('animationend', () => ring.remove(), { once: true })
      setTimeout(() => ring.remove(), 1200)
    }
    interact(actor.action, actor.button, false)
    const level = team.active().record.level
    hint(
      skill.name[Number(zh)] +
        (level > before ? ' · Lv ' + level + ' ↑' : ' · +10 XP'),
    )
    dirty = true
    sheet.update()
    save.write()
  }
  function press(a) {
    if (a === 'menu') {
      if (trip.active) return go(garage)
      if (skyline !== null) return go(0)
      return show()
    }
    if (a === 'map') {
      input.reset()
      ui.show(zh)
      return
    }
    if (trip.active) return
    if (skyline !== null) {
      if (a === 'left' || a === 'right') stepLandmark(a === 'left' ? -1 : 1)
      return
    }
    const actors = party.actors
    const selected = Math.max(
      0,
      actors.findIndex((member) => member.id === data.selected),
    )
    if (a === 'switch')
      return selectActor(actors[(selected + 1) % actors.length])
    if (a.startsWith('party')) return selectActor(actors[Number(a.slice(5))])
    if (a === 'roster' && outside()) return sheet.open()
    if (a.startsWith('skill')) return castSkill(Number(a.slice(5)))
    if (a === 'talk' && outside()) return familyUI.speak(data.selected)
    if (a === 'jump') {
      if (Math.abs(player.x - camera) > view.width / 2) target = player.x
      jumping = true
      return
    }
    if (a === 'use' || a === 'up') return use()
    if (a === 'left' || a === 'right') {
      if (Math.abs(player.x - camera) > view.width / 2) target = player.x
      stopWalking()
    }
  }
  window.addEventListener('blur', () => {
    jumping = false
  })
  stage.addEventListener('contextmenu', (e) => e.preventDefault())
  function simulateStep(dt, time) {
    if (trip.active || skyline !== null) return
    if (sheet.panel.open || !blocked()) team.tick(dt)
    if (blocked()) return
    const member = team.active()
    const { stats, boosts, person } = member
    const oldVelocity = player.vy
    const move = input.axis()
    const oldX = player.x,
      oldY = player.y,
      crouched = player.crouched
    if (move && walkTo !== null) stopWalking()
    const distance = walkTo === null ? 0 : walkTo - player.x
    // Limit automatic approach speed to what the actor can brake before the target.
    const speed = stats.speed + (boosts.get('speed')?.power ?? 0)
    const braking = session.map.physics.acceleration ?? 3000
    const approach = outside()
      ? Math.min(1, Math.sqrt(2 * braking * Math.abs(distance)) / speed)
      : 1
    advance(
      player,
      outside()
        ? {
            ...session.map,
            physics: {
              ...session.map.physics,
              speed,
              jump: stats.jump + (boosts.get('jump')?.power ?? 0),
            },
          }
        : session.map,
      {
        double: person.mobility.includes('double-jump'),
        glide:
          boosts.has('glide') ||
          (person.mobility.includes('glide') && input.active('jump')),
        axis: move || Math.sign(distance) * approach,
        vertical: input.vertical(),
        jump: jumping,
      },
      time,
      dt,
    )
    jumping = false
    if (outside() && player.ground && oldVelocity < -670) {
      const impact = team.land(-oldVelocity)
      if (impact > 0) go(0)
      if (impact) {
        hint(impact > 0 ? (zh ? '回家恢复' : 'Recovered at home') : '−10 HP')
        save.write()
      }
    }
    const destination = placeFocus
    if (
      walkTo !== null &&
      (Math.abs(distance) < 1 || distance * (walkTo - player.x) <= 0)
    ) {
      player.x = walkTo
      player.vx = 0
      stopWalking(true)
    }
    if (crouched !== player.crouched) dirty = true
    if (player.x !== oldX || player.y !== oldY || destination !== null) {
      // Don't pan back toward a traveler already walking away from the edge.
      const offset = player.x - camera
      const nearEdge = Math.abs(offset) > view.width * 0.36
      if (destination !== null)
        target = walkTo === null ? destination : player.x
      else if (move || (nearEdge && (walkTo === null || offset * distance > 0)))
        target = player.x
      nav.check()
      dirty = true
    }
  }
  function loop(dt, frame) {
    sheet.update()
    timeline.tick(dt)
    if (trip.active && !blocked()) {
      camera = target = garage + trip.step(dt, carScale)
      const flight = ease(trip.flight)
      player.x = camera - (669 * carScale + 75) * (1 - flight) - 238 * flight
      player.y = 240 * flight
      player.facing = trip.active ? -1 : 1
      dirty = true
    }
    if (still) frame = player
    const cameraGoal = target === player.x && !trip.active ? frame.x : target
    if (Math.abs(cameraGoal - camera) > 0.05 || dirty) {
      camera = follow(camera, cameraGoal, dt, still)
      compose()
      dirty = true
    }
    if (skyline !== null && !gestures.dragging && skyline !== landmark[0]) {
      const gap = landmark[0] - skyline
      skyline =
        still || Math.abs(gap) < 0.1 || Math.abs(gap) > 1800
          ? landmark[0]
          : skyline + gap * (1 - Math.exp(-dt * 7))
      dirty = true
    }
    familyUI.tick(dt, {
      still,
      scene,
      garage,
      camera,
      view,
      blocked:
        blocked() ||
        !outside() ||
        trip.active ||
        skyline !== null ||
        gestures.dragging,
      moving:
        Math.abs(frame.vx) > 1 ||
        frame.y > 0 ||
        jumping ||
        input.axis() !== 0 ||
        walkTo !== null,
    })
    if (still && !dirty) return
    pet.tick(
      dt,
      frame.x,
      frame.facing,
      still,
      outside() && !trip.active && skyline === null,
    )
    const delta = still ? 0 : dt
    elapsed += delta
    const { weather } = scene
    wind -=
      delta *
      (7 + weather.speed * 0.8) *
      Math.sin((weather.direction * Math.PI) / 180)
    spin += delta * (0.17 + weather.speed * 0.019 + boost)
    // The logo shares the house windmill's gusts, at twice its speed.
    if (delta)
      rotor.setAttribute(
        'transform',
        `rotate(${((spin * 360) / Math.PI) % 360})`,
      )
    boost = Math.max(0, boost - dt * 3)
    const open = Number($('#door').getAttribute('aria-pressed') === 'true')
    door = still ? open : door + clamp(open - door, -dt * 2.8, dt * 2.8)
    if (!outside()) {
      nav.paint(session.map, view, frame, camera, elapsed)
      dirty = false
      return
    }
    draw(
      {
        parallax: homeMap.layers[0].parallax,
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
      trip.active ? player : null,
      active,
    )
    if (!$('#cast').hidden)
      party.tick(
        delta,
        {
          ...scene,
          passing: trip.active,
          glide:
            team.active().boosts.has('glide') ||
            (team.active().person.mobility.includes('glide') &&
              input.active('jump')),
        },
        frame,
        data,
      )
    air.draw(delta, scene)
    dirty = false
  }
  motion.addEventListener('change', (e) => {
    still = e.matches
    if (still && trip.active) go(garage)
    timeline.stop()
    render()
    update()
  })
  window.addEventListener('resize', resize)
  setInterval(() => {
    const now = newYorkNow()
    if (now.year !== today.year) {
      if (outside() && !trip.active) rememberWalker()
      team.updateYear(now.year)
      $('#cast').replaceChildren()
      party = travelers($('#cast'), now.year, interact)
      party.layout(view.width, homeStart(), data.roster)
      render()
    }
    const before = today.season
    today = now
    climate.rollover(before, now.season)
  }, 60000)
  render()
  climate.apply()
  resize()
  function persist() {
    if (save.cleared || trip.active || skyline !== null) return
    if (outside()) rememberWalker()
    const p = { map: session.map.id, x: player.x, y: player.y, camera: target }
    if (
      !data.current &&
      outside() &&
      player.x === homePosition() &&
      target === home() &&
      !player.y
    )
      return save.write()
    data.current = p
    save.write()
  }
  setInterval(persist, 4000)
  window.addEventListener('pagehide', persist)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persist()
  })
  monitor(run, simulateStep, loop, player, data, session)
  if (width > 320) hint(t($('#pad').hidden ? 'welcome' : 'startTouch'))
}
