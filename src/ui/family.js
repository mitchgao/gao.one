import './family.css'
import { dialogue, contextEvent } from '../engine/dialogue.ts'
import { lines, welcome } from '../roster/lines.ts'
import { pets, follower } from '../pets/motion.ts'
import { petCanvas } from '../pets/view.ts'
import { portrait } from './party.js'

export function family({
  stage,
  save,
  team,
  actors,
  language,
  displayName,
  choosePet,
  home,
}) {
  const t = (en, zh) => (language() ? zh : en)
  const pick = dialogue(lines)
  const panel = document.createElement('dialog')
  panel.id = 'family'
  panel.setAttribute('aria-labelledby', 'familyTitle')
  document.body.append(panel)
  const bubble = document.createElement('div')
  bubble.id = 'speech'
  bubble.hidden = true
  bubble.innerHTML =
    '<div class="speaker"><strong></strong><span aria-hidden="true"></span><button></button></div><div class="words" aria-hidden="true"><span></span><span></span></div>'
  const live = document.createElement('div')
  live.className = 'speech-live'
  live.setAttribute('role', 'status')
  stage.append(bubble, live)
  const [measure, text] = bubble.querySelectorAll('.words span')
  const skip = bubble.querySelector('button')
  const byId = (id) => actors().find((a) => a.id === id)
  const active = () => save.data.selected
  let current,
    sequence = -1,
    delay = save.data.welcomed ? Infinity : 0.55,
    quiet = 18,
    nearby = false,
    reply = null
  function finish() {
    if (sequence >= 0 && !save.data.welcomed) {
      save.data.welcomed = true
      save.write()
    }
    sequence = -1
    bubble.hidden = true
    current = null
    live.textContent = ''
    bubble.querySelector('.face')?.remove()
  }
  function cancel() {
    if (delay !== Infinity) {
      sequence = 0
      delay = Infinity
    }
    finish()
    quiet = 18
    reply = null
  }
  skip.onclick = cancel
  function say(id, line, duration = 3, icon = '✦') {
    const actor = byId(id)
    if (!actor || !line) return
    current = { actor, line, duration, age: 0 }
    actor.reaction = 1.2
    actor.gesture = id === 'runner' && sequence >= 0 ? 'hop' : 'wave'
    const name = displayName(id)
    bubble.querySelector('strong').textContent = name
    bubble.querySelector('.speaker span').textContent = icon
    bubble.querySelector('.face')?.remove()
    bubble
      .querySelector('.speaker')
      .insertAdjacentHTML(
        'afterbegin',
        portrait(team.members.find((m) => m.person.id === id)),
      )
    skip.hidden = sequence < 0
    skip.textContent = t('Skip', '跳过')
    bubble.dataset.speaker = id
    measure.textContent = line
    text.textContent = ''
    bubble.hidden = false
    live.textContent = name + ' — ' + line
  }
  function next() {
    if (++sequence === welcome.length) {
      finish()
      quiet = 18
      return
    }
    const [id, en, zh] = welcome[sequence]
    say(
      id,
      t(en, zh),
      [2.2, 2.7, 1.8, 1.4][sequence],
      ['✦', '♥', '!', '★'][sequence],
    )
  }
  function speak(id, event = 'talk') {
    cancel()
    const line = pick(id, event)
    if (line)
      say(id, line[Number(language())], 3, event === 'sibling' ? '♥' : '✦')
  }
  function open() {
    cancel()
    panel.innerHTML = `<div class="family-heading"><h2 id="familyTitle">${t('Our Family', '我们一家')}</h2><button class="round" data-close-family aria-label="${t('Close', '关闭')}">×</button></div>
    <p>${t(welcome[1][1], welcome[1][2])}</p>
    <div class="family-faces"></div>
    <button class="replay">▷　${t('Replay welcome', '重播欢迎动画')}</button>
    <h3>${t('Choose a companion', '选择宠物伙伴')}</h3>
    <div class="pets"></div><p class="habit" role="status"></p>
    <button class="return-home">${t('Back to the cottage', '回到小屋')}</button>`
    for (const [id] of welcome) {
      const member = team.members.find((m) => m.person.id === id)
      const card = document.createElement('div')
      card.innerHTML = portrait(member) + '<span></span>'
      card.lastChild.textContent = displayName(id)
      panel.querySelector('.family-faces').append(card)
    }
    const select = (kind) => {
      for (const b of panel.querySelectorAll('[data-pet]'))
        b.setAttribute('aria-pressed', b.dataset.pet === kind)
      panel.querySelector('.habit').textContent = {
        dog: t(
          'Trots close behind and wags its tail.',
          '小狗摇着尾巴，紧跟你的脚步。',
        ),
        cat: t(
          'Pauses to look around, then catches up.',
          '小猫会停下来看看，再轻快地追上来。',
        ),
        bird: t(
          'Flies ahead and glides on the breeze.',
          '小鸟在前方领路，随风上下起伏。',
        ),
      }[kind]
    }
    for (const [kind, names] of Object.entries(pets)) {
      const b = document.createElement('button')
      const { canvas, paint } = petCanvas()
      paint(follower(kind)(0, 0, 1, true))
      b.dataset.pet = kind
      b.append(canvas, t(...names))
      b.onclick = () => {
        choosePet(kind)
        select(kind)
      }
      panel.querySelector('.pets').append(b)
    }
    select(save.data.pet)
    panel.querySelector('[data-close-family]').onclick = () => panel.close()
    panel.querySelector('.return-home').onclick = () => {
      panel.close()
      home()
    }
    panel.querySelector('.replay').onclick = () => {
      panel.close()
      sequence = -1
      next()
    }
    panel.showModal()
  }

  function tick(dt, { still, blocked, moving, scene, garage, camera, view }) {
    if (blocked || moving) {
      if (current || delay !== Infinity || reply) cancel()
      quiet = 18
      return
    }
    // Let the alternate entrance pan finish before the first line.
    if (
      delay !== Infinity &&
      Math.abs(byId('pilot').x - camera) > view.width / 2 &&
      !save.data.current
    )
      return
    delay -= dt
    if (delay <= 0) {
      delay = Infinity
      next()
    }
    const big = byId('runner'),
      little = byId('star')
    const close = big && little && Math.abs(big.x - little.x) < 90
    if (!close) nearby = false
    if (current) {
      current.age += dt
      if (current.age >= current.duration) {
        if (sequence >= 0) next()
        else finish()
      }
    }
    if (!current) {
      quiet -= dt
      const id = active()
      const siblings = id === 'star' || id === 'runner'
      if (reply) {
        const other = reply
        reply = null
        if (close) speak(other, 'sibling')
      } else if (close && !nearby && siblings) {
        nearby = true
        speak('runner', 'sibling')
        reply = 'star'
      } else if (quiet <= 0) {
        const event = contextEvent({
          x: byId(id).x,
          garage,
          weather: scene.weather.kind,
          night: scene.night,
          hour: scene.hour,
        })
        speak(id, event)
        quiet = 32
      }
    }
    if (!current) return
    const { actor, age, line } = current
    const visible = still
      ? line
      : line.slice(0, Math.ceil(age * (language() ? 25 : 54)))
    if (text.textContent !== visible) text.textContent = visible
    // Match the world projection without forcing SVG layout every frame.
    const center = (view.width / 2 + actor.x - camera) * view.scale
    const top = (view.baseline + actor.floor - actor.heightPx) * view.scale
    const off = center < 0 || center > innerWidth
    if (off && sequence < 0) {
      finish()
      return
    }
    if (current.viewport !== innerWidth || current.height !== innerHeight) {
      current.viewport = innerWidth
      current.height = innerHeight
      current.w = bubble.offsetWidth
      current.h = bubble.offsetHeight
    }
    const { w, h } = current
    const x = off
      ? (innerWidth - w) / 2
      : Math.max(6, Math.min(innerWidth - w - 6, center - w * 0.3))
    const y = Math.max(
      5,
      Math.min(top - h - 26, (view.baseline - 225) * view.scale - h - 10),
    )
    bubble.classList.toggle('detached', off || y + h > top)
    bubble.style.setProperty(
      '--tail',
      Math.max(18, Math.min(w - 18, center - x)) + 'px',
    )
    bubble.style.transform =
      'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'
  }
  return { panel, open, cancel, tick, speak }
}
