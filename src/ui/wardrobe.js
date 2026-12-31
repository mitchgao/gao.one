import { slots, sockets, piece, wardrobe } from '../roster/wardrobe.ts'
import { mountFigure, attachPin } from '../travelers.js'

const frames = {
  hat: '-84 -51 168 101',
  hair: '-75 -59 150 150',
  face: '-68 -46 136 92',
  top: '-60 -60 120 120',
  bottom: '-32 -11 64 64',
  shoes: '-25 -34 68 68',
  back: '-69 -85 134 136',
  hand: '-70 -69 96 96',
  accessory: '-55 -33 110 78',
  effect: '-29 -48 68 68',
}
const slotIcon = (slot) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${sockets[slot][2]}"/></svg>`
function thumbnail(item) {
  return `<svg viewBox="${frames[item.slot]}" aria-hidden="true" stroke="#392938" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${item.slot === 'top' ? `<path d="M-22 -41L-47 -26L-58 15L-42 22L-32 6L-38 42Q0 51 38 42L32 6L42 22L58 15L47 -26L22 -41Z" fill="${item.color}"/>` : ''}${item.art}</svg>`
}
const harbor = `<svg class="closet-sky" viewBox="0 0 340 270" preserveAspectRatio="none" aria-hidden="true">
<circle cx="247" cy="62" r="31" fill="#fff3b2"/>
<path fill="#fffff3" opacity=".83" d="M0 76Q8 45 29 59Q41 20 74 41Q93 25 104 52Q145 48 150 76ZM208 91Q218 74 247 80Q266 51 288 71Q310 49 340 68V91Z"/>
<path fill="none" stroke="#468699" stroke-width="2.4" d="M70 91q8 -4 13 3q5 -8 12 -5M101 67q6 -3 10 3q3 -6 10 -4"/>
<path fill="#81bac1" d="M0 174V98H36V130H53V113H70V155H83V116H88V95H94L97 68L101 95H106V116H113V174H210V132H227V113H246V140H257V103H273V152H294V119H317V86H340V193H0Z"/>
<path fill="#579ca9" d="M0 183V140H19V151H37V167H62V145H80V176H115V164H135V192H210V154H230V172H251V145H265V135H277V164H288V155H340V194H0Z"/>
<path fill="#72c4cc" d="M0 184H340V251H0Z"/>
<path stroke="#d2f6e8" stroke-width="2" stroke-linecap="round" d="M42 194H83M89 205H112M239 202H293M69 217H80M219 190H248"/>
<path fill="#559e78" d="M0 217Q27 183 51 209Q71 193 92 221L203 248Q228 207 249 219Q274 194 293 209Q315 177 340 210V270H0Z"/>
<path fill="#bcd975" d="M0 226Q58 209 106 229H246Q309 194 340 230V270H0Z"/>
<ellipse cx="170" cy="242" rx="91" ry="18" fill="#82a667"/>
<ellipse cx="170" cy="237" rx="89" ry="16" fill="#ffdfa2" stroke="#fff1c6" stroke-width="4"/>
<ellipse cx="170" cy="237" rx="44" ry="9" fill="#bb8058" opacity=".5"/>
</svg>`

export function fittingRoom(panel, t, name) {
  let draft,
    slot = 'hat',
    facing = 1,
    walking = false,
    frame = 0
  function reset(member) {
    draft = { ...member.record.look }
    facing = 1
    walking = false
  }
  const changed = (m) => slots.some((key) => draft[key] !== m.record.look[key])
  function stand(member, editing) {
    const look = editing ? draft : member.record.look
    function column(keys) {
      return (
        '<div class="sockets">' +
        keys
          .map((key) => {
            const item = piece(look, key)
            const label =
              name(sockets[key]) + (item ? ' · ' + name(item.name) : '')
            return `<button data-slot="${key}" title="${label}" aria-label="${label}" aria-pressed="${editing && slot === key}">${item ? thumbnail(item) : slotIcon(key)}</button>`
          })
          .join('') +
        '</div>'
      )
    }
    return `<div class="closet">${harbor}${column(slots.slice(0, 5))}
     <div class="try-figure" data-model="${member.person.id}" data-crawl="${!!member.movement}" aria-hidden="true"></div>
     ${column(slots.slice(5))}
     <div class="pose-controls"><button data-turn aria-label="${t('Turn around', '转身')}">⇆</button>
     <button data-walk aria-pressed="${walking}">${walking ? t('Stop', '停止') : member.movement ? t('Crawl', '爬行') : t('Walk', '走动')}</button></div>
   </div>`
  }
  function catalog(m) {
    const current = draft[slot],
      dirty = changed(m)
    const items = [...wardrobe.values()].filter((i) => i.slot === slot)
    const original = t('Original', '原样')
    const choice = (item) => {
      const id = item?.id
      return `<button data-try="${id ?? ''}" aria-pressed="${current === id}">${item ? thumbnail(item) : slotIcon(slot)}<span>${item ? name(item.name) : original}</span>${id === m.record.look[slot] ? `<small>${t('Worn', '已穿戴')}</small>` : ''}</button>`
    }
    return `<div class="closet-label"><h3>${name(sockets[slot])}</h3><button data-original>${t('Reset outfit', '恢复初始穿搭')}</button></div>
     <div class="styles">${choice()}${items.map(choice).join('')}</div>
     <div class="look-actions"><button data-revert ${dirty ? '' : 'disabled'}>${t('Undo', '撤销')}</button><button data-apply ${dirty ? '' : 'disabled'}>${dirty ? t('Wear outfit', '穿上这套') : t('Equipped', '已穿戴')}</button></div>
     <small aria-live="polite">${dirty ? t('Preview only. Wear to save this look.', '正在试穿，点击穿上保存搭配。') : t('Shared styles · Gear bonuses stay the same.', '全家共享款式，换装不影响装备属性。')}</small>`
  }
  function preview(m, editing) {
    cancelAnimationFrame(frame)
    const button = panel.querySelector('.try-figure')
    const actor = {
      ...m.person,
      size: m.size,
      movement: m.movement,
      wrap: button.parentElement,
      button,
      facing,
    }
    mountFigure(actor, editing ? draft : m.record.look, m.year)
    attachPin(actor, m.record.equipment.accessory1)
    button.style.scale = facing < 0 ? '-1 1' : '1'
    let last = performance.now()
    function draw(time) {
      const still = document.documentElement.classList.contains('still')
      actor.pose?.(actor, {
        dt: Math.min(0.05, (time - last) / 1000),
        still,
        speed: walking ? (m.movement ? 120 : 240) : 0,
        scale: 0.7,
        height: 0,
        velocity: 0,
        crouch: false,
        glide: false,
        cast: 0,
        mood: 'idle',
        look: 0,
      })
      last = time
      if (!still && panel.open && button.isConnected)
        frame = requestAnimationFrame(draw)
    }
    last -= 16
    draw(performance.now())
  }
  panel.addEventListener('close', () => cancelAnimationFrame(frame))
  function handle(d, m, apply) {
    if ('slot' in d) slot = d.slot
    else if ('try' in d) {
      if (d.try) draft[slot] = d.try
      else delete draft[slot]
    } else if ('original' in d) draft = {}
    else if ('revert' in d) draft = { ...m.record.look }
    else if ('apply' in d) apply(draft)
    else if ('turn' in d) facing *= -1
    else if ('walk' in d) walking = !walking
  }
  return { reset, stand, catalog, preview, handle }
}
