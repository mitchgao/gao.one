import './party.css'
import './wardrobe.css'
import { fittingRoom } from './wardrobe.js'
import { styledFace } from '../roster/dress.ts'
import { piece } from '../roster/wardrobe.ts'
import { pins, gearItems, gearSlots } from '../roster/kits.ts'

const icon = (item) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${item.icon}"/></svg>`
export function portrait({ person: p, record }) {
  const pin = pins.get(record.equipment.accessory1)
  const coat = piece(record.look, 'top')?.color ?? p.coat
  return `<svg class="face" aria-hidden="true" viewBox="${record.look.hat ? '0 -44 160 160' : '8 -21 144 144'}"  style="--hair:${p.hairColor};background:${coat}" stroke="#49302b" stroke-width="1.4">
    <path fill="#fff2c8" d="M18 140Q80 33 148 140Z"/>
    ${styledFace(p, record.look)}
    ${pin ? `<g fill="#ffe099" stroke="#643b27" transform="translate(70 99) scale(.85)"><path d="${pin.icon}"/></g>` : ''}
  </svg>`
}
export function partyPanel(
  state,
  save,
  select,
  cast,
  location,
  language,
  renamed,
) {
  const hud = document.createElement('div')
  hud.id = 'partyHud'
  document.querySelector('#stage').append(hud)
  const panel = document.createElement('dialog')
  panel.id = 'partyPanel'
  document.body.append(panel)
  const t = (en, zh) => (language() ? zh : en)
  const name = (pair) => pair[Number(language())]
  // Names may contain arbitrary text. Escape before inserting into panel markup.
  const traveler = (m) =>
    state
      .displayName(m.person.id, language())
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
  const current = state.active
  const key = (k) =>
    ({ speed: t('Speed', '速度'), jump: t('Jump', '跳跃') })[k] ||
    k.toUpperCase()
  const room = fittingRoom(panel, t, name)
  let tab = 3,
    last = ''
  function bars(m) {
    return ['hp', 'mp', 'xp']
      .map((k) => {
        const n = k === 'xp' ? m.record.xp : Math.floor(m[k])
        const max = k === 'xp' ? 100 : m.stats[k]
        return `<span class="meter ${k}"><i style="width:${(100 * n) / max}%"></i><b>${k.toUpperCase()} ${n}/${max}</b></span>`
      })
      .join('')
  }
  function update(force = false) {
    const m = current()
    const timers = m.kit.map((s) => Math.ceil(state.remaining(s.id)))
    const signature = [
      m.person.id,
      m.record.level,
      m.hp,
      Math.floor(m.mp),
      m.record.xp,
      ...timers,
    ].join()
    if (!force && signature === last) return
    last = signature
    if (panel.open && !force) {
      const stats = panel.querySelector('.p-stats > div:last-child')
      stats.innerHTML = bars(m)
      panel.querySelectorAll('[data-cast]').forEach((b, i) => {
        b.disabled = timers[i] > 0 || m.mp < m.kit[i].cost
        b.textContent = timers[i] ? timers[i] + 's' : t('Cast', '施放')
      })
    }
    if (force || hud.dataset.member !== m.person.id) {
      hud.dataset.member = m.person.id
      hud.innerHTML = `<button id="partyOpen" aria-haspopup="dialog" aria-label="${t('Travelers', '旅人')} · ${traveler(m)}">${portrait(m)}<span></span></button>
      <div id="quick">${m.kit.map((s, i) => `<button data-quick="${i}" title="${s.key} · ${name(s.name)} · ${s.cost} MP">${icon(s)}<small></small></button>`).join('')}</div>`
    }
    hud.querySelector('#partyOpen span').innerHTML =
      `<strong>${traveler(m)} · Lv ${m.record.level} ▾</strong>${bars(m)}`
    hud.querySelectorAll('[data-quick]').forEach((b, i) => {
      b.disabled = timers[i] > 0 || m.mp < m.kit[i].cost
      b.setAttribute('aria-label', b.title)
      b.querySelector('small').textContent = timers[i] || m.kit[i].key
    })
  }
  function skills(m) {
    return (
      `<div class="p-meta">${t('Skill points', '技能点')} · ${m.record.points}<button data-reset>${t('Reset ranks', '重置等级')}</button></div>` +
      m.kit
        .map((s, i) => {
          const rank = state.rank(s.id)
          const wait = Math.ceil(state.remaining(s.id))
          return `<div class="p-line"><i>${icon(s)}</i><div><strong>${s.key} · ${name(s.name)}  ${rank}/3</strong>
          <small>${name(s.description)} ${s.effect === 'glide' ? '' : '+'}${s.tiers[rank - 1].params.power}${s.effect === 'glide' ? 's' : ''}</small><small>${s.cost} MP · ${s.cooldown}s</small></div>
          <button data-up="${s.id}" aria-label="${t('Upgrade', '升级')} ${name(s.name)}" ${rank >= 3 || !m.record.points ? 'disabled' : ''}>↑</button>
          <button data-cast="${i}" ${wait || m.mp < s.cost ? 'disabled' : ''}>${wait ? wait + 's' : t('Cast', '施放')}</button></div>`
        })
        .join('') +
      `<small>${t('Earn 10 XP per cast. Gain a point every 100 XP.', '每次施放获得 10 经验，每 100 经验获得一点。')}</small>`
    )
  }
  let group = 0
  function gear(m) {
    const groups = [
      ['accessory1'],
      ['hat', 'top', 'bottom', 'shoes'],
      ['bag', 'tool', 'accessory2'],
    ]
    const labels = [
      t('Pins', '徽章'),
      t('Clothing', '服装'),
      t('Tools & more', '随身物品'),
    ]
    const count = Object.keys(m.record.equipment).length
    return (
      `<div class="p-meta">${t('Shared bag', '共享背包')}<span>${t('Equipped', '已装备')} ${count}/8</span></div>
       <div class="gear-groups">${labels.map((l, i) => `<button data-group="${i}" aria-pressed="${i === group}">${l}</button>`).join('')}</div>
       <small>${t('One owner per item. Gear bonuses keep your closet look.', '每件装备限一人使用，属性加成不会改变衣柜造型。')}</small>` +
      [...gearItems.values()]
        .filter(
          (p) =>
            save.data.inventory[p.id] &&
            groups[group].includes(gearSlots.get(p.id)),
        )
        .map((p) => {
          const owner = state.owner(p.id)
          const label = !owner
            ? m.record.equipment[gearSlots.get(p.id)]
              ? t('Swap', '替换')
              : t('Equip', '装备')
            : owner === m
              ? t('Remove', '卸下')
              : traveler(owner)
          return `<div class="p-line"><i>${icon(p)}</i><div><strong>${name(p.name)}</strong><small>${Object.entries(
            p.stats,
          )
            .map(([k, v]) => key(k) + ' +' + v)
            .join(' ')}</small></div>
          <button data-gear="${p.id}" ${owner && owner !== m ? 'disabled' : ''}>${label}</button></div>`
        })
        .join('')
    )
  }
  function journey() {
    const { x, bounds, spirits, found } = location()
    const pct = (n) => (100 * (n - bounds.left)) / (bounds.right - bounds.left)
    return `<h3>${t('River lights', '河畔微光')} · ${found.length}/${spirits.length}</h3>
    <p>${t('Find the glowing spirits along the bank. Tap each one or stand nearby and press F. Each gives 25 XP.', '寻找河岸边发光的精灵。轻点或靠近后按 F，每个可获得 25 经验。')}</p>
    <div class="p-map">${spirits.map((s) => `<span style="left:${pct(s.x)}%">${found.includes(s.id) ? '✓' : '✦'}</span>`).join('')}<b style="left:${pct(x)}%">▲</b></div>
    <div class="p-meta">${t('Pier', '码头')}<span>▲ ${t('You', '你')}</span>${t('Forest', '树林')}</div>
    <p>${t('Very high falls cost 10 HP. At zero HP you recover at home.', '从高处落下消耗 10 生命。生命为零时回家恢复。')}</p>`
  }
  function render() {
    const m = current()
    const tabs = [
      t('Skills', '技能'),
      t('Gear', '装备'),
      t('Journey', '旅程'),
      t('Closet', '衣柜'),
    ]
    const title = t('Travelers', '旅人')
    panel.setAttribute('aria-label', title)
    const focus = [...panel.querySelectorAll('button')].indexOf(
      document.activeElement,
    )
    const scroll = panel.scrollTop
    panel.innerHTML = `<div class="p-title"><h2>${title}</h2><button data-close aria-label="${t('Close', '关闭')}">×</button></div>
    <div class="p-roster">${state.members.map((a) => `<button data-member="${a.person.id}" aria-pressed="${a === m}">${portrait(a)}<span>${traveler(a)}</span></button>`).join('')}</div>
    <div class="character-body"><section class="fitting">${room.stand(m, tab === 3)}
    <div class="p-stats"><div><strong>Lv ${m.record.level} · ${traveler(m)}</strong>
      <small>${key('speed')} ${m.stats.speed} · ${key('jump')} ${m.stats.jump}</small>
      <small>${m.movement?.mode === 'crawl' ? t('Crawl · Hop', '爬行 · 小跳') : m.person.mobility.includes('double-jump') ? t('Double jump', '二段跳') : m.person.mobility.includes('glide') ? t('Hold Jump to glide', '长按跳跃滑翔') : t('Party healer', '全队治疗')}</small></div>
      <div>${bars(m)}</div></div>
    </section><section class="character-tools"><div class="p-name"><span>${name(m.person.title)}</span><button data-rename>${t('Rename', '改名')}</button></div>
    <form class="p-rename" hidden>
      <label for="nickname">${t('Nickname on this device', '本机昵称')}</label>
      <input id="nickname" autocomplete="off" maxlength="16" placeholder="${name(m.person.name)}">
      <button type="submit">${t('Save', '保存')}</button>
      <button type="button" data-default>${t('Use default', '恢复默认')}</button>
      <button type="button" data-cancel>${t('Cancel', '取消')}</button>
    </form>
    <div class="p-tabs">${[3, 1, 0, 2].map((i) => `<button data-tab="${i}" aria-pressed="${i === tab}">${tabs[i]}</button>`).join('')}</div>
    ${[skills, gear, journey, room.catalog][tab](m)}</section></div>`
    room.preview(m, tab === 3)
    if (focus >= 0)
      panel.querySelectorAll('button')[focus]?.focus({ preventScroll: true })
    panel.scrollTop = scroll
  }
  function open() {
    room.reset(current())
    panel.showModal()
    render()
    panel.scrollTop = 0
  }
  hud.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.quick !== undefined) cast(+b.dataset.quick)
    else open()
  }
  function changeName(value) {
    state.rename(value)
    save.write()
    renamed()
    update(true)
    render()
    panel.querySelector('[data-rename]').focus({ preventScroll: true })
  }
  panel.onsubmit = (e) => {
    e.preventDefault()
    changeName(panel.querySelector('#nickname').value)
  }
  panel.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const d = b.dataset
    if ('close' in d) return panel.close()
    if (b.type === 'submit' && b.form) return
    if ('rename' in d) {
      panel.querySelector('.p-name').hidden = true
      panel.querySelector('.p-rename').hidden = false
      const input = panel.querySelector('#nickname')
      input.value = current().record.nickname ?? ''
      input.focus()
      return
    }
    if ('default' in d) return changeName('')
    if ('cancel' in d) {
      render()
      panel.querySelector('[data-rename]').focus()
      return
    }
    if ('member' in d && d.member !== current().person.id) {
      select(d.member)
      room.reset(current())
    }
    if ('slot' in d) tab = 3
    room.handle(d, current(), (draft) => {
      state.wear(draft)
      save.write()
    })
    if ('tab' in d) tab = +d.tab
    if ('cast' in d) {
      panel.close()
      cast(+d.cast)
      return
    }
    if ('group' in d) group = +d.group
    if ('gear' in d) state.equip(d.gear)
    if ('reset' in d || 'up' in d) state.train(d.up)
    if ('gear' in d || 'reset' in d || 'up' in d) save.write()
    update(true)
    render()
  }
  return { panel, open, update, hud }
}
